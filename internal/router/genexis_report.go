package router

import (
	"context"
	"strings"
)

// The Genexis Earth-4224 (and other ONTs on the Realtek Boa web stack)
// signs in through a classic form page: GET / redirects to
// /admin/login.asp, which posts to /boaform/admin/formLogin. The brand
// name appears nowhere in that page or its scripts, so the fingerprint's
// word scan cannot name the router and reports call it "unknown router".
// The form is distinctive enough to name it structurally instead.
//
// The same form also asks for a captcha (captchaTextBox), and on the
// Earth-4224 firmware E4224-1.1AL the captcha is enforced: sign-in fails
// without a correctly read captcha (issue #26, confirmed by the owner).
// A captcha exists to stop programs signing in, so there is deliberately
// no genexis-boa driver in Drivers(): a Read that can never sign in
// would only make the poller retry a hopeless login, and Detect winning
// would hide the generic TR-064 check behind it. Support is detection
// only: the report names the router, and the sign-in probe below
// reports the captcha instead of spending a login attempt on it.
const (
	genexisBoaFamily = "genexis-boa"
	boaLoginAction   = "/boaform/admin/formLogin"
	boaLoginPath     = "/admin/login.asp"
	boaFlagInput     = "postSecurityFlag"
	boaCaptchaInput  = "captchaTextBox"
)

// boaLoginPage recognises the Boa form-login page from the parts of it a
// fingerprint keeps: the login form's action, its flag input, and the
// path the router redirected to. It also reports whether the form asks
// for a captcha.
func boaLoginPage(forms []FormInfo, redirectedTo string) (detected, captcha bool) {
	for _, f := range forms {
		if !strings.HasSuffix(f.Action, boaLoginAction) {
			continue
		}
		if redirectedTo != boaLoginPath && !formHasInput(f, boaFlagInput) {
			return false, false
		}
		return true, formHasInput(f, boaCaptchaInput)
	}
	return false, false
}

func formHasInput(f FormInfo, name string) bool {
	for _, in := range f.Inputs {
		n, _, _ := strings.Cut(in, " (")
		if n == name {
			return true
		}
	}
	return false
}

func init() { RegisterDeepProber(genexisBoaProber{}) }

type genexisBoaProber struct{}

func (genexisBoaProber) Family() string { return genexisBoaFamily }

func (genexisBoaProber) Matches(web []WebFingerprint) bool {
	for _, fp := range web {
		if !fp.Answered {
			continue
		}
		if detected, captcha := boaLoginPage(fp.Forms, fp.RedirectedTo); detected && captcha {
			return true
		}
	}
	return false
}

// Probe never signs in. Matches has already established that the login
// form demands a captcha, so the honest answer is the sentinel below:
// collectDeep turns it into the captcha_required outcome. No request is
// made and the saved password is never sent.
func (genexisBoaProber) Probe(context.Context, DeepTarget) ([]EndpointShape, error) {
	return nil, ErrCaptchaRequired
}
