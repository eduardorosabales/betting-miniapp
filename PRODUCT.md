# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary (confirmed by the owner, 2026-12-16):** the owner alone. Each channel (`?c=1,2,3,5`) has a single owner. They open the Mini App from the channel's Telegram bot, mostly on a phone. The same person can also sign in on the web outside Telegram.
- **Secondary (confirmed):** prospective followers of a channel. They see only the public record page, `record.html`, to decide whether to join, and must not be oversold.

## Product Purpose

A dashboard of the bets a channel publishes, as recorded and settled by the backend bot. The owner uses it to:

1. See how they are doing today: net, last day and pending bets.
2. Record and correct bets, by hand or from a ticket photo.
3. Decide whether a channel has a real edge, using CLV, staking, policy and the simulator.
4. Show results to others with the share card and the public record page.

Success means the owner can answer "how am I doing, and should I keep following this?" in seconds, trusts the numbers, and can fix a wrong record without leaving Telegram.

## Positioning

- The numbers come from a bot that captures the channel's picks and settles them itself, not from a spreadsheet someone fills in by hand.
- The app measures edge against the closing line (CLV), not just wins and losses.
- Corrections are logged. The public page never claims "verified" or "zero manual edits".

## Operating Context

- **Where it runs:** inside Telegram's WebApp on Android, iOS, Desktop and Web. It follows Telegram's theme (light or dark) and uses the native Back and Main buttons. It also runs in a normal browser with Telegram Login.
- **Backend:** one backend per channel, reached through `/api/*`. The Mini App only presents data; every calculation lives in `betting-stats-bot` (INV-MINI-02).
- **Money:** shown in units (`u`), with the money equivalent set by the owner (INV-MINI-43).

## Capabilities and Constraints

- **Stack:** static HTML, vanilla JS and Chart.js from a CDN. No build step and no SPA framework (INV-MINI-01).
- **Hosting:** GitHub Pages from `main`. The repo is public, so it must never contain secrets.
- **Client storage:** `sessionStorage` only. The single exception is the AI-patterns cache in `localStorage` (INV-MINI-04).
- **Security:** strict CSP, with no inline scripts, no `unsafe-eval` and no inline event handlers (INV-MINI-13/20).
- **Terminology (Spanish, Mexico):** «apuesta», «pick», «parlay», «unidades (u)», «neto», «% acierto», «cuota», «cierre / CLV», «pendiente», «nula».
- **Metrics:** no metric is removed without the owner's decision (INV-MINI-44).
- **Edits:** manual edits made in the app are logged by the bot.

## Brand Commitments

- **Name:** «Betting Stats». The visual system is recorded in INV-MINI-44 (`docs/agent-rules/miniapp.md`).
- **Voice:** plain Spanish, direct and sober. Never hype results or promise profit. Warn when the sample is small.

## Evidence on Hand

- Real channel histories live in the bot databases. Channel 1 has more than 3,000 settled picks.
- There are no testimonials, performance claims or press mentions to cite. Do not invent any.

## Product Principles

1. **Truth over flattery.** Show net results honestly, flag small samples, and never imply verification that doesn't exist.
2. **Glance first, depth on demand.** Today's status comes first; analysis tools are one step away.
3. **The bot is the source of truth.** The app formats numbers; it never recalculates business figures.
4. **Fix it where you see it.** Any wrong record can be edited or deleted from the screen that shows it.

## Accessibility & Inclusion

WCAG 2.2 AA in both Telegram themes: 4.5:1 text contrast, 44 px touch targets, visible focus, support for reduced motion, and browser zoom allowed.
