---
order: 13
title: Internet Drops When It Rains: Old Phone Line Problem
h1: Internet Drops When It Rains: Why It Happens and How to Prove It
description: Internet drops or slows in the rain? Learn why old phone lines get wet, what to check at home, and how to prove it for a line inspection.
keywords: internet drops when it rains, internet cuts out in rain, broadband slow in wet weather, DSL drops in rain, phone line water damage, ADSL disconnects when raining, line inspection request, noise margin drops
summary: Why rain can drop old copper lines, what to check at home, and how to prove the pattern.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** If your internet comes over a copper phone line (DSL), rain can get water into old joints, poles or street boxes. Water adds electrical noise, the line's noise margin falls, and the router drops and reconnects. You can check your own socket and cables, but the outside line is only the provider's to fix. To get a visit, show the pattern: drops logged over several days next to the weather, and the router's line resyncs.

## Why rain affects old copper lines

DSL sends internet over the same copper wires as the phone. Those wires run outside through joints, poles and street boxes, some of them old. When water gets into a damaged joint or box, it changes how the signal travels and adds noise on the frequencies broadband uses. The router and the provider's equipment then slow the line down to stay safe, or lose it for a moment and connect again. That reconnect is called a **resync**.

The measure of this is the **noise margin (SNR)**: how far the signal sits above the noise. When it falls too low, the line drops easily. Read [noise margin and attenuation](/en/help/dsl-noise-margin-attenuation-explained/) to see the numbers and where to find them on your router.

Two things make it hard to catch:

- **The line may test normal when it is dry.** A fault that only shows in wet weather can pass a test done on a sunny day.
- **The slowdown can outlast the rain.** Some providers' systems react to repeated drops by making the line steadier but slower, which can last after the rain stops. UK sources describe this, and practice varies.

## What about fiber?

Fiber carries light through glass, not electricity through metal, so water in a joint does not add electrical noise the same way. Openreach, the UK's network operator, says its full fibre is more resistant to bad weather and flooding than copper. That is the operator's own claim, and we found no independent study comparing outage rates. Fiber is **far less affected, not immune**: a damaged cable, a flooded duct or a power cut at your box can still drop it. See [fiber internet dropping: read the ONT lights](/en/help/fiber-internet-keeps-dropping-ont-lights/).

## What you can check at home

Do these first, so the provider cannot say it is your side:

1. **Use the main socket.** Plug the router into the socket closest to where the phone line enters your home.
2. **Remove extras.** Take out old splitters, extra joints and long, thin or damaged phone cables. Use a short cable in good condition.
3. **Check the filters.** If you use microfilters for phones on the same line, make sure each is in place and not damaged.
4. **Look, do not open.** If a socket or cable near an outside wall looks wet or corroded, tell the provider. Do not open the provider's boxes or touch cables on poles.
5. **Keep the router on.** Do not restart it again and again during the rain, so the app can record what happens.

If none of this changes anything, the fault is probably outside your home. Only the provider can reach the outside line, joints and street boxes.

## How to prove the pattern

"It drops when it rains" is easy to dismiss. A record is harder to ignore.

1. **Log the drops for days.** Leave Internet Monitor running on a computer that stays on, wired to the router. It saves each outage with its start time and duration.
2. **Note the weather.** Next to each drop, write whether it was raining. After a week or two, compare wet days with dry days.
3. **Show the router's line resyncs.** If your router is supported and you saved its password in **Settings → App**, the app reads whether **the line itself dropped**, and how long the line has been in sync, and it records the noise margin. Your router's own status page may also show how long the line has been up. A drop where the line itself went down, at the same time as rain, is a strong point.
4. **Keep the noise margin.** If it is low on wet days and normal on dry days, say so in your complaint.

## Asking for a line inspection

Use the report and the complaint text from the app, and ask clearly:

- Say it is an **intermittent fault that follows wet weather**, with dates and times.
- Ask for an engineer to inspect the **outside line**, its joints and the street box, not only a remote test.
- Mention what you checked at home.
- Get a **complaint number** and write it down.

See [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/). If it is not solved, [escalate to the regulator](/en/help/escalate-internet-complaint-to-regulator/). A good record makes it harder to ignore, but nobody can promise a fast repair or a particular result.

## Quick questions

### Will switching provider help?
Often not, if the new provider uses the same copper line. The weak joint stays where it is.

### It only slows down, it does not drop. Is it the same problem?
It can be. A noisy line may run slower to stay stable. Compare speed tests on wet and dry days. See [internet slower than your plan](/en/help/internet-slower-than-plan-how-to-prove/).

### Is it the router or the line?
See [internet keeps dropping: router or provider?](/en/help/internet-keeps-dropping-router-or-provider/).

## Try it yourself

Download Internet Monitor for free from the [download page](/en/download/) and leave it running through the next rain. The [guide](/en/guide/) explains how to add your router password, and the [FAQ](/en/faq/) has more answers.

**Sources:** Selectra, why a copper line slows or drops when it rains (water in joints, junction boxes and street cabinets, noise margin): [https://selectra.co.uk/tv-broadband/news/broadband-copper-line-slows-down-when-it-rains](https://selectra.co.uk/tv-broadband/news/broadband-copper-line-slows-down-when-it-rains) · Openreach, extreme weather (full fibre more resistant than copper): [https://openreach.com/help-and-support/damage-health-and-safety/extreme-weather](https://openreach.com/help-and-support/damage-health-and-safety/extreme-weather)
