---
order: 12
title: High Ping and Lag in Online Games: Find the Cause
h1: High Ping and Lag in Online Games: How to Find the Cause and Prove It
description: High ping, jitter or lag in games? What they mean in plain words, the usual causes, and how to measure and prove it with the app.
keywords: high ping, lag in online games, how to lower ping, jitter in games, packet loss in games, ping spikes, game lag only at night, high ping fast internet
summary: What ping and jitter mean, the usual causes of game lag, and how to measure and prove it.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** Lag in a game is usually about delay, not speed. Switch to a cable, stop other downloads, pick the nearest server region in the game, and compare your results at quiet and busy hours. If the problem comes back at the same hours on a cable, with nothing else using the line, the cause may be on the provider's side. Internet Monitor records response time, fluctuation and data loss, so you can show it.

## Ping and jitter in plain words

- **Ping** is how long a message takes to go from your device to a server and back, measured in milliseconds (ms). Lower is better. In your game, high ping feels like a delay between pressing a button and seeing it happen.
- **Jitter** (the app calls it **fluctuation**) is how much that delay changes from one message to the next. A connection with a steady 40 ms can feel better than one that jumps between 20 and 150.
- **Data loss** is the share of messages that never arrive. In a game, the character can jump back, or actions are ignored.

Speed matters when you download a game. When you play, delay, fluctuation and data loss matter more. Cloudflare says the same: for activities like gaming, latency, jitter and packet loss matter more than peak speed. So a faster plan does not always fix lag.

## Check the causes in this order

### 1. Wi-Fi or cable?
Wi-Fi adds delay and fluctuation, especially through walls or when other devices share the signal. Plug a cable between your console or computer and the router, and play again. If the lag goes away, the problem is your Wi-Fi. See [weak Wi-Fi in some rooms](/en/help/weak-wifi-in-some-rooms-fix/).

### 2. Is something else using the line?
A download, an update or a cloud backup at home can fill the line and make the game wait in the router's queue. This is called bufferbloat. Read [calls and games lag when someone downloads](/en/help/lag-when-downloading-bufferbloat-fix/) and check your **Lag under load** grade on the speed screen.

### 3. The game server's region
The farther the server, the longer the round trip, because data takes time to travel. If the game lets you choose a region or server, pick the closest one. Playing on a server in another country can give high ping even on a perfect line. Nothing at home or at your provider can fix distance.

### 4. Busy hours
If the lag appears every evening and the game is fine in the morning, the network may be crowded at those hours: your provider's, your area's, or the game's own servers. Your own results can show which one: if other things also slow down at those hours, it points to your line.

### 5. The line itself
If you have a cable, nothing else is using the line, the server is near, and it still lags, the line or the provider's route may be the cause. This is the case worth measuring.

## How to measure it with Internet Monitor

The app checks your connection every few seconds and keeps the numbers. An important limit: it measures to well-known public servers, not to your game's servers. It shows the condition of **your line**. It cannot tell you if the game's server itself is overloaded.

- **Overview:** shows **response time**, **fluctuation** and **data loss** live.
- **Unstable periods:** the app marks the connection "Unstable" when more than 20% of data is lost or replies take longer than half a second (500 ms). You can change both limits in Settings. These periods are saved in History with their times.
- **Speed test:** it measures response time too, and gives a **Lag under load** grade from A+ to F, comparing response time when the line is idle and when it is busy.
- **Report:** shows typical speed between 7pm and midnight against other hours, and which hours of the day most of the downtime falls in.

For a good test, use a cable to the router, close other downloads, run a speed test at a quiet hour and again at the hour the game lags, and write down the server region you played on. The report also says if measurements were over Wi-Fi or cable, and cable is stronger evidence.

## When it is the provider

If the numbers are bad at the same hours on a cable, with nothing else running, take them to the provider. Show the response time, fluctuation and data loss for those hours, and the speed test results. See [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/). If your speed itself is low, read [internet slower than your plan](/en/help/internet-slower-than-plan-how-to-prove/). The provider may not accept that a game is the problem, so keep to the numbers of your line.

## Quick questions

### What is a good ping?
There is no single number for every game. Games differ in how much delay they tolerate. Compare your own numbers at quiet hours with the busy hours, and watch the game's own ping display if it has one.

### I have fast internet but high ping. Why?
Speed and ping are different things. Speed is how much you can carry. Ping is how long a trip takes. Wi-Fi, a busy line, a far server or a crowded evening raise ping whatever your speed is.

### Does the app lower my ping?
No. It measures and records. The fixes are at home (cable, stopping downloads, SQM or QoS in the router) or with the provider.

## Measure your line

Download Internet Monitor for free from the [download page](/en/download/) and play as usual. The [guide](/en/guide/) and the [FAQ](/en/faq/) have more steps.

**Sources:** Cloudflare, how its speed test works (latency, jitter, packet loss and why they matter for gaming): [https://blog.cloudflare.com/how-does-cloudflares-speed-test-really-work/](https://blog.cloudflare.com/how-does-cloudflares-speed-test-really-work/)
