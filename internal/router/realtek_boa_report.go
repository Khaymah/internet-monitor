package router

import (
	"context"
	"strings"
)

// Realtek Boa form login (issue #26): detection only, its captcha is enforced.
const (
	realtekBoaFamily = "realtek-boa"
	boaLoginAction   = "/boaform/admin/formLogin"
	boaLoginPath     = "/admin/login.asp"
	boaFlagInput     = "postSecurityFlag"
	boaCaptchaInput  = "captchaTextBox"
)

// boaLoginPage recognises the Boa form-login page and whether it asks for a captcha.
func boaLoginPage(forms []FormInfo, redirectedTo string) (detected, captcha bool) {
	for _, f := range forms {
		if !strings.HasSuffix(f.Action, boaLoginAction) {
			continue
		}
		if redirectedTo != boaLoginPath && !formHasInput(f, boaFlagInput) {
			continue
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

// webLoginNeedsCaptcha reports whether any fingerprint form asks for a captcha.
func webLoginNeedsCaptcha(web []WebFingerprint) bool {
	for _, fp := range web {
		for _, f := range fp.Forms {
			if formHasInput(f, boaCaptchaInput) {
				return true
			}
		}
	}
	return false
}

func init() { RegisterDeepProber(realtekBoaProber{}) }

type realtekBoaProber struct{}

func (realtekBoaProber) Family() string { return realtekBoaFamily }

func (realtekBoaProber) Matches(web []WebFingerprint) bool {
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

// Probe never signs in: the form demands a captcha.
func (realtekBoaProber) Probe(context.Context, DeepTarget) ([]EndpointShape, error) {
	return nil, ErrCaptchaRequired
}
