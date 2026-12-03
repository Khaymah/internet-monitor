---
order: 5
title: Calls and Games Lag When Someone Downloads: Fix It
h1: Calls and Games Lag When Someone Downloads: Why and How to Fix It
description: Why do calls and games freeze when someone at home downloads? Learn what bufferbloat is and how SQM and QoS on your router can fix it.
keywords: lag when someone downloads, bufferbloat, bufferbloat fix, video calls freeze when downloading, high ping when downloading, SQM router, QoS settings router, lag under load
summary: Why calls and games lag when someone downloads, and how to fix it.
published: 2026-12-03
updated: 2026-12-03
---

**Quick answer:** When your line is full of a download or upload, your router piles data into a long queue. Your call or game waits in that same queue and lags. The problem is called bufferbloat (a "bloated queue"). The usual fix is to turn on SQM or QoS in your router, a setting that manages that queue. If your router lacks it, ask your provider.

## What bufferbloat means, in plain words

Picture a ticket window with one clerk. If someone arrives with 100 bags and stands in front of you, you wait a long time even if your own form is tiny.

Your router works the same way. Someone downloads a film or uploads photos to the cloud, and the line fills up. The router puts all the data in one queue. Your call or game is in that same queue, so it is delayed. Your speed can be fine, but **replies arrive late**. (That delay is called response time.)

## How to tell if this is your problem

Signs:

- The call stutters or delays **only when someone downloads or uploads**.
- The game freezes when someone starts an update.
- A speed test looks fine, but it feels bad.

The lag happens when the line is busy. So you need to measure **while it is busy**, not while it is idle.

## How the app measures it

On the speed screen, Internet Monitor shows a grade called **Lag under load**, from A+ to F. It measures response time when the line is idle, during download and during upload, and shows the extra delay in milliseconds.

- A good grade means calls, games and video stay smooth even while something is downloading.
- A bad grade means calls may break up and games may freeze when someone downloads.
- With a very bad grade, the app says the cause is most likely bufferbloat and that turning on SQM or QoS usually fixes it.

The Overview screen also shows a tip when the grade is bad.

## The fix, step by step

### 1. Find who is using the line
Start with the easy part. See who is downloading or uploading: photo backups, Windows updates, torrents, video uploads. Upload is often worse than download. If you pause them and the lag goes, you found the cause.

### 2. Use a cable for calls and games
A cable removes Wi-Fi problems from the picture. It does not fix bufferbloat, but it separates it from other problems.

### 3. Turn on SQM or QoS in your router
**SQM** means Smart Queue Management. **QoS** means Quality of Service. In both, the router keeps the queue short and shares turns fairly, so a call does not wait behind a big download.

Look in your router settings for a name like "QoS", "Smart Queue" or "Traffic Control". If you cannot find it, ask your provider or check your router's manual, because not every router has this option.

If you find it, it asks for your download and upload speed. The common advice (from the OpenWrt guide) is to enter a number **a little below** your measured speed, for example around 90%. This makes the queue form in your router and not at the provider.

### 4. If your router has no such option
Ask your provider about a setting or a newer router. If you think of buying a router that supports SQM, ask your provider first whether it can be used on your line. Meanwhile, try to avoid big downloads during calls.

### 5. Test again
After you change the setting, run another test and compare the **Lag under load** grade. If it improved, the fix worked.

## The limits

SQM manages the queue **inside your router** only. If the delay happens somewhere else on the provider's network, it will not fix that. Nobody can promise that one setting makes everything perfect. If the problem is on the provider's side, keep your results and mention them in your complaint. See [how to complain to your provider with proof](/en/help/complain-to-internet-provider-with-proof/).

If your speed itself is low, that is a different topic: [internet slower than your plan](/en/help/internet-slower-than-plan-how-to-prove/).

## Quick questions

### What is bufferbloat?
A bloated queue in the router that delays messages when the line is full. It makes the internet feel slow even when the speed is good.

### Is QoS different from SQM?
They are close. QoS is a general name for managing priorities. SQM is a kind that controls the queue itself. Whichever one your router has, try it.

### Would a faster plan be better?
Not always. If the problem is the queue, more speed reduces it a little but does not solve it.

### Does the app fix it?
No. It measures the problem and tells you if it is there. The fix is in your router's settings.

## Measure your line

Download Internet Monitor for free from the [download page](/en/download/) and run a speed test. The [guide](/en/guide/) and the [FAQ](/en/faq/) have more steps.

**Sources:** OpenWrt, SQM guide: [https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm](https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm) · SQM details: [https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm-details](https://openwrt.org/docs/guide-user/network/traffic-shaping/sqm-details)
