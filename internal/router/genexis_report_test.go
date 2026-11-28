package router

import (
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
)

// The login page of a Genexis Earth-4224 (firmware E4224-1.1AL), shaped
// as the report in issue #26 recorded it: the router redirects / to
// /admin/login.asp, the form posts to /boaform/admin/formLogin with a
// captcha field, and the brand name appears nowhere in the page or its
// scripts.
const genexisLoginPage = `<!DOCTYPE html><html><head><title></title>
<script src="/admin/rollups/md5.js"></script>
<script src="/admin/php-crypt-md5.js"></script>
<script src="/common.js"></script>
<script src="/base64_code.js"></script>
</head><body>
<form action="/boaform/admin/formLogin" method="POST">
<input type="hidden" name="challenge" value="0123456789">
<input type="text" name="username">
<input type="password" name="password">
<input type="text" name="captchaTextBox">
<input type="submit" name="save" value="Login">
<input type="hidden" name="encodePassword">
<input type="button" name="refreshcap">
<input type="hidden" name="submit-url" value="/admin/login.asp">
<input type="hidden" name="postSecurityFlag" value="0">
</form>
<form action="/boaform/admin/formLoginMultilang" method="POST">
<input type="hidden" name="postSecurityFlag" value="0">
</form>
</body></html>`

type genexisHits struct {
	mu    sync.Mutex
	posts int
	login int
}

func (h *genexisHits) record(r *http.Request) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if r.Method == http.MethodPost {
		h.posts++
	}
	if r.URL.Path == boaLoginAction {
		h.login++
	}
}

func (h *genexisHits) counts() (posts, login int) {
	h.mu.Lock()
	defer h.mu.Unlock()
	return h.posts, h.login
}

func fakeGenexis(t *testing.T) (*httptest.Server, *genexisHits) {
	t.Helper()
	hits := &genexisHits{}
	mux := http.NewServeMux()
	mux.HandleFunc("/admin/login.asp", func(w http.ResponseWriter, r *http.Request) {
		hits.record(r)
		io.WriteString(w, genexisLoginPage)
	})
	script := func(w http.ResponseWriter, r *http.Request) {
		hits.record(r)
		io.WriteString(w, "function login() { return true; }\n")
	}
	for _, p := range []string{"/admin/rollups/md5.js", "/admin/php-crypt-md5.js", "/common.js", "/base64_code.js"} {
		mux.HandleFunc(p, script)
	}
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		hits.record(r)
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		http.Redirect(w, r, "/admin/login.asp", http.StatusFound)
	})
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)
	return srv, hits
}

func genexisOptions(srv *httptest.Server) ReportOptions {
	return ReportOptions{
		Version:   "v9.9.9",
		Host:      "127.0.0.1",
		Discover:  func(context.Context) (string, error) { return "", errors.New("no ssdp answer") },
		WebBases:  []string{srv.URL},
		TR064Base: srv.URL,
	}
}

func TestGenexisReportNamesTheRouter(t *testing.T) {
	srv, _ := fakeGenexis(t)
	rep, err := CollectReport(context.Background(), genexisOptions(srv))
	if err != nil {
		t.Fatal(err)
	}
	if len(rep.Web) != 1 || !rep.Web[0].Answered {
		t.Fatalf("web %+v", rep.Web)
	}
	fp := rep.Web[0]
	if fp.RedirectedTo != "/admin/login.asp" {
		t.Errorf("redirected to %q", fp.RedirectedTo)
	}
	if !contains(fp.Markers, "Genexis") {
		t.Errorf("markers %v: the Boa login form must name the router", fp.Markers)
	}
	if len(fp.Forms) == 0 || fp.Forms[0].Action != "/boaform/admin/formLogin" ||
		!contains(fp.Forms[0].Inputs, "captchaTextBox (text)") ||
		!contains(fp.Forms[0].Inputs, "postSecurityFlag (hidden)") {
		t.Errorf("forms %+v", fp.Forms)
	}
	res := BuildResult(rep)
	if !strings.Contains(res.Summary, "Router: Genexis") {
		t.Errorf("summary:\n%s", res.Summary)
	}
	if res.Filename != "router-report-genexis.json" {
		t.Errorf("filename %q", res.Filename)
	}
	if rep.Deep.Outcome != outcomeNotRequested {
		t.Errorf("deep %+v", rep.Deep)
	}
}

func TestGenexisDeepProbeStopsAtTheCaptcha(t *testing.T) {
	srv, hits := fakeGenexis(t)
	opts := genexisOptions(srv)
	opts.Deep = true
	opts.User = "admin"
	opts.Password = leakPassword
	rep, err := CollectReport(context.Background(), opts)
	if err != nil {
		t.Fatal(err)
	}
	if rep.Deep.Outcome != outcomeCaptcha || rep.Deep.Family != genexisBoaFamily {
		t.Fatalf("deep %+v: want the captcha outcome, not a sign-in attempt", rep.Deep)
	}
	if len(rep.Deep.Endpoints) != 0 {
		t.Errorf("endpoints %+v: nothing may be read behind a captcha", rep.Deep.Endpoints)
	}
	if posts, login := hits.counts(); posts != 0 || login != 0 {
		t.Errorf("the probe sent %d posts, %d of them to the login form: the password must never be sent", posts, login)
	}
	if text := marshal(t, rep); strings.Contains(text, leakPassword) {
		t.Error("report contains the password")
	}
}

const plainLoginPage = `<!DOCTYPE html><html><head><title>Router Login</title></head><body>
<form action="/login" method="POST">
<input type="text" name="username">
<input type="password" name="password">
<input type="submit" name="go" value="Sign in">
</form>
</body></html>`

func TestUnrelatedLoginPageIsNotGenexis(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		io.WriteString(w, plainLoginPage)
	}))
	defer srv.Close()
	opts := genexisOptions(srv)
	opts.Deep = true
	opts.Password = leakPassword
	rep, err := CollectReport(context.Background(), opts)
	if err != nil {
		t.Fatal(err)
	}
	if len(rep.Web) != 1 {
		t.Fatalf("web %+v", rep.Web)
	}
	if contains(rep.Web[0].Markers, "Genexis") {
		t.Errorf("markers %v: a plain form login is not a Boa page", rep.Web[0].Markers)
	}
	if (genexisBoaProber{}).Matches(rep.Web) {
		t.Error("the genexis prober matched an unrelated page")
	}
	if rep.Deep.Outcome != outcomeNoDriver {
		t.Errorf("deep %+v", rep.Deep)
	}
	if res := BuildResult(rep); res.Filename != "router-report-unknown.json" {
		t.Errorf("filename %q", res.Filename)
	}
}

func TestGenexisProberNeedsTheCaptchaAndNeverSignsIn(t *testing.T) {
	fp := WebFingerprint{
		Answered:     true,
		RedirectedTo: "/admin/login.asp",
		Forms: []FormInfo{{
			Action: "/boaform/admin/formLogin",
			Method: "POST",
			Inputs: []string{"challenge (hidden)", "username (text)", "password (password)", "captchaTextBox (text)", "postSecurityFlag (hidden)"},
		}},
	}
	p := genexisBoaProber{}
	if p.Family() != "genexis-boa" {
		t.Fatalf("family %q", p.Family())
	}
	if !p.Matches([]WebFingerprint{fp}) {
		t.Fatal("the Earth-4224 login page must match")
	}
	eps, err := p.Probe(context.Background(), DeepTarget{Host: "192.168.1.1", User: "admin", Password: leakPassword})
	if !errors.Is(err, ErrCaptchaRequired) || eps != nil {
		t.Fatalf("probe = %v, %v: it must refuse without signing in", eps, err)
	}
	noCaptcha := fp
	noCaptcha.Forms = []FormInfo{{
		Action: "/boaform/admin/formLogin",
		Method: "POST",
		Inputs: []string{"username (text)", "password (password)", "postSecurityFlag (hidden)"},
	}}
	if p.Matches([]WebFingerprint{noCaptcha}) {
		t.Error("a Boa page without a captcha must not be reported as captcha-blocked")
	}
}
