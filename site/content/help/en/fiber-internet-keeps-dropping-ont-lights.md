---
order: 7
title: Fiber Internet Dropping? Read the ONT Lights (PON, LOS)
h1: Fiber Internet Keeps Dropping: Read the ONT Lights (PON, LOS, LAN)
description: Fiber keeps dropping? Learn what the PON, LOS and LAN lights on your ONT usually mean, and how to tell a fiber cable problem from a provider problem.
keywords: fiber internet keeps dropping, LOS light red, LOS light blinking, PON light blinking, ONT lights meaning, fiber internet disconnects, WE fiber problem, fiber internet no connection
summary: What PON, LOS and LAN usually mean, and how to separate a cable fault from a provider fault.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** Look at the PON and LOS lights on the fiber box (the ONT). On many models, a steady PON with LOS off means the fiber link is up, while a blinking or red LOS means no light is arriving, which points to the fiber cable or the provider, not your Wi-Fi. The exact patterns differ from model to model, so check your own manual.

## What is the fiber box?

Fiber internet ends in a small box called an **ONT**. It turns the light in the fiber into a normal network signal. Some homes have the ONT and the Wi-Fi router in one device. Others have an ONT plus a separate router. Fiber is reaching more homes in Egypt, so many people are meeting these lights for the first time.

## The three lights that matter

- **PON:** the link between your box and the provider's equipment.
- **LOS:** "loss of signal". It warns that the box is not receiving light.
- **LAN:** the cable ports that connect your router or computer.

## What the patterns usually mean

This table follows a Huawei ONT guide. Other brands and models label things differently, and some use a red light instead of a blink. Treat it as an example, not a rule for your device.

| PON | LOS | Usually means |
|---|---|---|
| Steady on | Off | The link to the provider is up |
| Blinking fast | Off | The box is trying to connect |
| Off | Blinking slowly | No fiber connected, or no light arriving |
| Off | Off | The provider's equipment is blocking the box, or the optical power is abnormal |
| Both blinking | Both blinking | Same guide says a hardware fault; another provider's guide says a break between your home and the exchange |

For **LAN** lights, steady usually means the cable connection is fine and blinking means data is moving. Off means nothing is connected on that port.

Sources disagree on "both blinking", which is a good reason to take a photo and read your own model's guide.

## Fiber cable or provider?

Lights tell you where to look:

- **LOS on or blinking, PON off:** no light reaches the box. Check that the fiber plug is pushed in firmly, the cable is not pinched, crushed or bent in a tight corner, and nobody moved the box. If the cable looks fine and the light stays bad, call the provider. A break outside your home is theirs to fix.
- **PON steady, LOS off, but no internet:** the fiber link is fine. Now look at the router, its cables and its settings, or at the provider's service (the account, or the connection after the box).
- **Drops come and go, lights look normal afterwards:** the fault may be brief. Write down the time of each drop, and take a photo of the lights while it is happening.

Do not look into the end of a fiber connector, and do not force, bend sharply or clean the fiber yourself. If you suspect damage, let the provider's technician handle it.

## Restart once, then record

Switch the box off for a short while and on again. If the problem returns, do not repeat it forever. A restart that never fixes it is itself useful information for the provider.

## What Internet Monitor adds

The app cannot see the lights. It does this instead:

- It logs each outage with its exact start time and length, so you do not have to catch it by hand.
- It checks whether your router still answers. If the router answers but the internet does not, the diagnosis points to the provider. If the router does not answer either, the problem is at home.
- If your device can be read, it can also show the line state. Reading works with Huawei HG6xx and DG8045 gateways, routers that support TR-064, and newer ZTE routers (a trial). You add the router password in **Settings → App**.
- Many fiber boxes with a Realtek Boa web page and a captcha at login cannot be read. The app still logs outages, but without the line state, and the report says the diagnosis is less certain.

Pair the log with your photos of the lights at the time of a drop. Together they make a strong complaint. See [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/), and [Internet keeps dropping: router or provider?](/en/help/internet-keeps-dropping-router-or-provider/) for the general checks. If it still fails, read [how to escalate to the regulator](/en/help/escalate-internet-complaint-to-regulator/).

## Quick questions

### LOS is red. Is my router broken?
Usually not. LOS refers to the fiber side: no light arriving. Check the plug and cable, then contact the provider.

### Do I need the app if I can see the lights?
The lights show only the moment you are looking. The app watches while you are asleep or out, and keeps the times.

### The lights are normal but the internet is slow.
That is a different problem. Read [Internet slower than your plan](/en/help/internet-slower-than-plan-how-to-prove/).

### Does my fiber show noise margin (SNR)?
No. Those numbers belong to copper DSL lines. See the [DSL article](/en/help/dsl-noise-margin-attenuation-explained/) if you are on DSL.

## Try it yourself

Download Internet Monitor for free from the [download page](/en/download/) and leave it running for a few days. The [guide](/en/guide/) explains how to add your router password.

**Sources:** Aussie Broadband, what the lights on a Huawei ONT mean: [https://www.aussiebroadband.com.au/help-centre/internet/what-do-the-lights-on-my-huawei-box-mean/](https://www.aussiebroadband.com.au/help-centre/internet/what-do-the-lights-on-my-huawei-box-mean/) · Openreach modem lights (BT): [https://www.bt.com/help/broadband/manage-service/lights-on-the-openreach-modem](https://www.bt.com/help/broadband/manage-service/lights-on-the-openreach-modem) · Tata Play Fiber, LOS light: [https://www.tataplayfiber.com/blog/los-red-light-routeront-what-it-means-and-how-fix-it](https://www.tataplayfiber.com/blog/los-red-light-routeront-what-it-means-and-how-fix-it) · dig.watch, Telecom Egypt fiber plans: [https://dig.watch/updates/telecom-egypt-and-4ig-group-to-modernise-egypts-digital-infrastructure](https://dig.watch/updates/telecom-egypt-and-4ig-group-to-modernise-egypts-digital-infrastructure)
