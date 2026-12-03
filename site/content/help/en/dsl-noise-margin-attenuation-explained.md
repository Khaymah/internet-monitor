---
order: 6
title: Noise Margin (SNR) and Attenuation: Read Your DSL Line
h1: Noise Margin (SNR) and Attenuation: How to Read Your DSL Line
description: What do noise margin (SNR) and attenuation mean on a DSL router? Which values are bad, and why they are strong evidence in a complaint.
keywords: DSL noise margin, SNR margin, line attenuation, what is a good SNR for ADSL, router DSL stats explained, SNR margin too low, DSL keeps disconnecting, dB noise margin meaning
summary: How to read noise margin and attenuation on your router page and use them as evidence.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** Noise margin (SNR) shows how far your line's signal sits above the background noise. If it is below 6 decibels (dB), the line drops easily. Attenuation shows how much the signal weakens along the wire. These numbers are measured by your router, not by Wi-Fi, so they are strong evidence when the fault is on the provider's line.

## Who this is for

You have **DSL**, meaning your internet comes over the copper phone line. With fibre, these numbers will not show. If you are not sure, look at the router: a "DSL" light or a phone socket usually means DSL.

## What is noise margin (SNR)?

Imagine talking to someone in a loud market. If your voice is well above the noise, they hear you. If the noise is close to your voice, they mishear and say "what?".

**Noise margin** is that gap, in decibels (dB). The bigger it is, the calmer and steadier the line. The smaller it is, the closer the noise gets to the signal, so the router makes mistakes and retries, and the internet slows or drops.

## What is attenuation?

The signal gets weaker as it travels down the wire. The longer or older the wire, the weaker it gets. This weakening is called **attenuation**, also measured in dB.

In simple terms: high attenuation usually means your home is far from the exchange, or the wire is not in its best state. That lowers the speed the line can reach.

## The numbers: what is good, what is bad?

These are rules of thumb, not an official standard:

| Noise margin (SNR) | Meaning |
|---|---|
| **Below 6 dB** | Bad. The line drops easily |
| **7 to 10 dB** | Faults are possible |
| **11 to 20 dB** | Good |
| **21 to 28 dB** | Very good |

These figures come from router makers' guides (for example Keenetic). 6 dB is the floor that nearly all sources agree on. The app itself treats anything below 6 dB as a line that drops easily. Some guides prefer 10 dB or more for stability.

**Attenuation:** sources disagree here. Lower is generally better, and some guides say around 45 dB or more means the line is not suitable for ADSL. Ask your provider which limits it accepts for your line type. Because attenuation depends on distance, it tells you more about how far the line runs than about its health. For proof, noise margin matters most.

## Where to find the numbers

Open your router's page (the address is usually printed on the back of the router), sign in, and find the DSL status page. Names and places differ between routers, so look for DSL, Status or Line in the menus, or check your router's manual. You will see one number for download (downstream) and one for upload (upstream).

The numbers change with time, weather and the state of the line, so look more than once.

## The app reads them for you

If you save your router password in **Settings → App**, Internet Monitor reads the noise margin (SNR), the line attenuation and the line speed from the router every few minutes, when the router is supported. Today that covers Huawei home gateways (HG630, HG633, HG658, HG659, DG8045), routers that offer TR-064, and, as a trial, newer ZTE routers. The password stays on your computer and is only sent to your router. If your router is not on the list, you can ask for it from the same settings.

If the margin is low, the Overview screen shows a clear warning: a margin below 6 dB means the line drops easily, which is a fault on the provider's line and a strong point for your complaint.

## Why this is strong evidence in a complaint

- **It is measured by the router,** not by Wi-Fi or your computer. The provider cannot say "that's your Wi-Fi".
- **It describes the wire itself,** the part between the provider and your home.
- **It is recorded with the outages.** If the router reports the line was down at the same time as an outage, the number is tied to the problem.

What to do: put the number and the date in your complaint and clearly ask them to test the line. See [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/). To tell the router from the provider, read [internet keeps dropping: router or provider?](/en/help/internet-keeps-dropping-router-or-provider/).

A bad number does not guarantee compensation or an instant repair. It is evidence that makes your request harder to ignore.

## Quick questions

### My margin is 8 dB. Is that bad?
Not terrible, but not comfortable. If the internet drops with it, record the numbers at different times and contact your provider.

### My attenuation is high. What do I do?
It usually means a long line. Ask the provider what is normal for your distance and compare.

### I have fibre and these numbers do not show. Why?
SNR and attenuation belong to copper (DSL) lines. Fibre has other measurements.

### Can I improve the margin myself?
Try plugging the router into the socket closest to where the line enters, and remove extra joints and old splitters. If that does not help, the fault is probably on the outside line and the provider needs to check it.

## Try it yourself

Download Internet Monitor for free from the [download page](/en/download/). The [guide](/en/guide/) and the [FAQ](/en/faq/) explain how to add your router password.

**Sources:** Keenetic, ADSL line parameters: [https://docs.keenetic.com/eaeu/dsl/kn-2010/en/19559-adsl-line-parameters.html](https://docs.keenetic.com/eaeu/dsl/kn-2010/en/19559-adsl-line-parameters.html) · Keenetic, VDSL line parameters: [https://support.keenetic.com/hopper-dsl/kn-3610/en/19724-vdsl-line-parameters.html](https://support.keenetic.com/hopper-dsl/kn-3610/en/19724-vdsl-line-parameters.html) · SpeedGuide: [https://www.speedguide.net/faq/what-is-considered-good-dsl-noise-margin-snr-355](https://www.speedguide.net/faq/what-is-considered-good-dsl-noise-margin-snr-355)
