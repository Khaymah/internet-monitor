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

// The Earth-4224 login page as recorded in issue #26, with no brand word in it.
const boaLoginPageHTML = `<!DOCTYPE html><html><head><title></title>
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

type boaHits struct {
	mu    sync.Mutex
	posts int
	login int
}

func (h *boaHits) record(r *http.Request) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if r.Method == http.MethodPost {
		h.posts++
	}
	if r.URL.Path == boaLoginAction {
		h.login++
	}
}

func (h *boaHits) counts() (posts, login int) {
	h.mu.Lock()
	defer h.mu.Unlock()
	return h.posts, h.login
}

func fakeBoa(t *testing.T, page string) (*httptest.Server, *boaHits) {
	t.Helper()
	hits := &boaHits{}
	mux := http.NewServeMux()
	mux.HandleFunc("/admin/login.asp", func(w http.ResponseWriter, r *http.Request) {
		hits.record(r)
		io.WriteString(w, page)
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

func boaOptions(srv *httptest.Server) ReportOptions {
	return ReportOptions{
		Version:   "v9.9.9",
		Host:      "127.0.0.1",
		Discover:  func(context.Context) (string, error) { return "", errors.New("no ssdp answer") },
		WebBases:  []string{srv.URL},
		TR064Base: srv.URL,
	}
}

func TestRealtekBoaReportNamesTheFamily(t *testing.T) {
	srv, _ := fakeBoa(t, boaLoginPageHTML)
	rep, err := CollectReport(context.Background(), boaOptions(srv))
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
	if !contains(fp.Markers, "Realtek") {
		t.Errorf("markers %v: the Boa login form must name the firmware family", fp.Markers)
	}
	if contains(fp.Markers, "Genexis") {
		t.Errorf("markers %v: the page says no brand, so Genexis must not be added", fp.Markers)
	}
	if len(fp.Forms) == 0 || fp.Forms[0].Action != "/boaform/admin/formLogin" ||
		!contains(fp.Forms[0].Inputs, "captchaTextBox (text)") ||
		!contains(fp.Forms[0].Inputs, "postSecurityFlag (hidden)") {
		t.Errorf("forms %+v", fp.Forms)
	}
	res := BuildResult(rep)
	if !strings.Contains(res.Summary, "Router: Realtek") {
		t.Errorf("summary:\n%s", res.Summary)
	}
	if res.Filename != "router-report-realtek.json" {
		t.Errorf("filename %q", res.Filename)
	}
	if rep.Deep.Outcome != outcomeNotRequested {
		t.Errorf("deep %+v", rep.Deep)
	}
	if !strings.Contains(res.Summary, "Login: captcha required\n") {
		t.Errorf("summary must name the captcha even without the signed-in probe:\n%s", res.Summary)
	}
}

func TestBoaPageWithTheGenexisWordIsNamedByTheWordScan(t *testing.T) {
	page := strings.Replace(boaLoginPageHTML, "<title></title>", "<title>Genexis</title>", 1)
	srv, _ := fakeBoa(t, page)
	rep, err := CollectReport(context.Background(), boaOptions(srv))
	if err != nil {
		t.Fatal(err)
	}
	fp := rep.Web[0]
	if len(fp.Markers) == 0 || fp.Markers[0] != "Genexis" || !contains(fp.Markers, "Realtek") {
		t.Fatalf("markers %v: want the word-scan Genexis first, then structural Realtek", fp.Markers)
	}
	res := BuildResult(rep)
	if !strings.Contains(res.Summary, "Router: Genexis") {
		t.Errorf("summary:\n%s", res.Summary)
	}
	if res.Filename != "router-report-genexis.json" {
		t.Errorf("filename %q", res.Filename)
	}
}

func TestRealtekBoaDeepProbeStopsAtTheCaptcha(t *testing.T) {
	srv, hits := fakeBoa(t, boaLoginPageHTML)
	opts := boaOptions(srv)
	opts.Deep = true
	opts.User = "admin"
	opts.Password = leakPassword
	rep, err := CollectReport(context.Background(), opts)
	if err != nil {
		t.Fatal(err)
	}
	if rep.Deep.Outcome != outcomeCaptcha || rep.Deep.Family != realtekBoaFamily {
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

func TestUnrelatedLoginPageIsNotRealtekBoa(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		io.WriteString(w, plainLoginPage)
	}))
	defer srv.Close()
	opts := boaOptions(srv)
	opts.Deep = true
	opts.Password = leakPassword
	rep, err := CollectReport(context.Background(), opts)
	if err != nil {
		t.Fatal(err)
	}
	if len(rep.Web) != 1 {
		t.Fatalf("web %+v", rep.Web)
	}
	if contains(rep.Web[0].Markers, "Realtek") || contains(rep.Web[0].Markers, "Genexis") {
		t.Errorf("markers %v: a plain form login is not a Boa page", rep.Web[0].Markers)
	}
	if (realtekBoaProber{}).Matches(rep.Web) {
		t.Error("the realtek-boa prober matched an unrelated page")
	}
	if rep.Deep.Outcome != outcomeNoDriver {
		t.Errorf("deep %+v", rep.Deep)
	}
	res := BuildResult(rep)
	if res.Filename != "router-report-unknown.json" {
		t.Errorf("filename %q", res.Filename)
	}
	if strings.Contains(res.Summary, "Login: captcha required") {
		t.Errorf("summary must not claim a captcha this page never asked for:\n%s", res.Summary)
	}
}

func TestRealtekBoaProberNeedsTheCaptchaAndNeverSignsIn(t *testing.T) {
	fp := WebFingerprint{
		Answered:     true,
		RedirectedTo: "/admin/login.asp",
		Forms: []FormInfo{{
			Action: "/boaform/admin/formLogin",
			Method: "POST",
			Inputs: []string{"challenge (hidden)", "username (text)", "password (password)", "captchaTextBox (text)", "postSecurityFlag (hidden)"},
		}},
	}
	p := realtekBoaProber{}
	if p.Family() != "realtek-boa" {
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

func TestBoaLoginPageChecksRemainingForms(t *testing.T) {
	forms := []FormInfo{
		{
			Action: "/boaform/admin/formLogin",
			Method: "POST",
			Inputs: []string{"username (text)", "password (password)", "captchaTextBox (text)"},
		},
		{
			Action: "/boaform/admin/formLogin",
			Method: "POST",
			Inputs: []string{"username (text)", "password (password)", "captchaTextBox (text)", "postSecurityFlag (hidden)"},
		},
	}
	detected, captcha := boaLoginPage(forms, "")
	if !detected || !captcha {
		t.Errorf("boaLoginPage = %v, %v: the second form passes the flag check and must be used", detected, captcha)
	}
	if detected, _ := boaLoginPage(forms[:1], ""); detected {
		t.Error("a lone form with no flag and no login redirect must not be detected")
	}
}

func TestSummaryCaptchaLineNeedsACaptchaForm(t *testing.T) {
	boa := Report{Web: []WebFingerprint{{
		Answered: true,
		Forms: []FormInfo{{
			Action: "/boaform/admin/formLogin",
			Inputs: []string{"username (text)", "password (password)"},
		}},
	}}}
	if strings.Contains(Summary(boa), "Login: captcha required") {
		t.Error("a captcha-less Boa form must not add the captcha line")
	}
	boa.Web[0].Forms[0].Inputs = append(boa.Web[0].Forms[0].Inputs, "captchaTextBox (text)")
	if !strings.Contains(Summary(boa), "Login: captcha required\n") {
		t.Error("a form with captchaTextBox must add the captcha line, probe or not")
	}
}
