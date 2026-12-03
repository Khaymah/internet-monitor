---
order: 11
title: Connected but No Internet: Fix Wi-Fi and Router Light
h1: Connected but No Internet: What to Check, Including the Router Light
description: Wi-Fi or cable says connected but nothing loads, or the router's internet light is red or blinking? Check these steps in order to find the cause.
keywords: connected but no internet, wifi connected but no internet, router internet light red, router internet light blinking, router red light, internet not working but wifi works, no internet access, how to tell if my provider is down
summary: Connected but nothing loads: check one device or all, restart in order, read the internet light, test DNS, then the provider.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** First find out if it is one device or all of them. If all, restart the equipment in order (the provider's box first, then the router), look at the router's internet light, and try changing DNS. If the light is red or off, or neighbours on the same provider are down too, call the provider. Internet Monitor checks the router, DNS and the internet servers separately, so it can tell you which one failed, and it saves the cause of each outage.

## What "connected but no internet" means

Your device is joined to the router, by Wi-Fi or cable. That part works. What fails is the road from the router to the internet. It can break in three places: **the router** is stuck, **the line from the provider** is down, or **DNS** is failing. DNS is the internet's address book, which turns a website's name into an address. The line works, but names cannot be found.

## 1. One device or all?

Try another phone or a laptop. If only one device fails, the fault is on that device: turn Wi-Fi off and on, or restart it. If every device fails, keep going.

## 2. Restart in the right order

If the router starts before the provider's box is ready, it may find no connection. So with two boxes:

1. Unplug the router and the provider's box (a modem, or a fiber box called an ONT).
2. Wait about 30 seconds.
3. Plug in the **provider's box first** and wait one to two minutes until its lights settle. This is the order a TP-Link support answer gives.
4. Then plug in the router.

With one box only, unplug it for 30 seconds. Do this **once**. If the problem keeps coming back, write it down instead of restarting again and again.

## 3. Read the router's internet light

Most routers have an internet light, shown as a globe or labelled "Internet" or "WAN". Colours differ between brands, so check your manual. Generally, green or white is good, and red, amber or off is bad. A red or blinking internet light usually means the router is not getting a working connection from the line or the provider, so the problem is not your Wi-Fi.

- **DSL line:** if the DSL light keeps blinking and never settles, the router cannot lock on to the line. See [noise margin and attenuation](/en/help/dsl-noise-margin-attenuation-explained/).
- **Fiber:** look at the PON and LOS lights on the fiber box. See [fiber internet dropping: read the ONT lights](/en/help/fiber-internet-keeps-dropping-ont-lights/).
- **Light normal but still nothing:** open the router's status page (the address is usually printed under the router). If it shows the internet as disconnected, that also points to the provider.

Check that the cable between the provider's box and the router is pushed in at both ends.

## 4. Try DNS

If the light is normal and the router says it is connected, DNS may be the problem. The sign is that websites do not open and the browser says it cannot find the server. In the router's settings, or in your computer's network settings, set DNS to 1.1.1.1 or 8.8.8.8. If the light was red, changing DNS will not help, because there is no line to ask on.

## 5. Is it the provider?

If the light is red or off, or the router cannot get a connection:

- Look at the provider's app or official social media page for an outage notice.
- Ask a neighbour on the same provider. If they are down too, it is in your area.
- Call customer service and ask for a **complaint number**. Write it down with the time.

| What you see | Usually means |
|---|---|
| One device fails, others work | That device |
| All fail, internet light red or off | The line or the provider |
| All fail, light normal, websites do not open | DNS |

This is a reasonable guess, not a final verdict.

## How Internet Monitor tells them apart

The app checks your connection every few seconds in three ways: it contacts well-known internet servers, opens a small web page, and looks up a website's name (DNS). It also checks your router. The connection counts as down when 3 checks in a row fail, about 15 seconds with the default settings.

- If **the router answers but the internet does not**, the diagnosis says the router is fine and the fault is with the provider.
- If **the router does not answer**, it points to your home: Wi-Fi, cable or the router.
- If **DNS fails while the line works**, it says websites cannot be found because name lookup is failing.

Every outage is saved with its start time, its length and which check failed. If your router can report its line, the report also says whether the line itself was down. Use that in a complaint: see [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/) and [internet keeps dropping: router or provider?](/en/help/internet-keeps-dropping-router-or-provider/).

## Quick questions

### Wi-Fi shows a warning sign but says connected. Is the router broken?
Not necessarily. The sign only says the device can't reach the internet. Use the steps above to find where the road stops.

### I restarted and it works, but it comes back. What now?
Do not keep restarting. Let the app record the times for a few days, then show the provider the list.

### Should I change the router?
Not before you see the light and the app's diagnosis. If the router answers and the line is down, a new router will not help.

### What if the app itself has no internet?
It runs on your computer and records the outage while the internet is down, then shows it when the connection is back. Nothing is sent anywhere.

## Try it yourself

Download Internet Monitor for free from the [download page](/en/download/) and leave it running. If you need help, see the [guide](/en/guide/) or the [FAQ](/en/faq/).

**Sources:** TP-Link community, router red light and restart order: [https://community.tp-link.com/en/home/threads/topic/202218](https://community.tp-link.com/en/home/threads/topic/202218) · Which?, how to fix your router (lights, cables, contacting the provider): [https://www.which.co.uk/reviews/broadband-deals/article/fix-bad-broadband/how-to-fix-your-router](https://www.which.co.uk/reviews/broadband-deals/article/fix-bad-broadband/how-to-fix-your-router)
