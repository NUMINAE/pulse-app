# Pulse · a budgeting app, designed and built

Pulse reads your card and sorts every spend for you. It started as a 10-second ad, and this is the app behind it: fifteen screens in dark and light, built as a prototype you can tap through on a phone.

**[Case study](https://numinae.github.io/pulse-app/)** · **[Open the app](https://numinae.github.io/pulse-app/app/)**

<a href="https://numinae.github.io/pulse-app/"><img src="media/pulse-share.png" alt="Pulse: the dashboard, categories and insights screens"></a>

## What's inside

- **The app** (`app/`): intro, link a card, dashboard, categories, transactions, spend detail, budgets, insights, subscriptions and bills, savings goals, cards and accounts, profile, notifications, Ask Pulse and a month recap. Every screen works in dark and light.
- **Month recap**: six cards on where the month went, each with its own visual, ending in a paper receipt you can share.
- **Notifications**: an inbox of alerts worked out from the data, and a banner that drops in when a spend you add crosses a budget.
- **Ask Pulse**: type a plain question ("how much on coffee this week?") and get the number, a chart and the matching spends. It is worked out on the device from the sample data; no AI service is called.
- **Wide screens**: on a laptop the tab bar becomes a sidebar, the current screen fills the middle and a rail keeps today in view. On a tablet the sidebar shrinks to icons.
- **It remembers you**: spends you add, budgets, goals and switches are saved on your device, with a reset in the profile.
- **Real gestures**: swipe from the left edge to go back, drag panels down to close them, turn the category ring, swipe through cards, add a spend with the keypad.
- **Sample data that adds up**: 96 spends in November, $1,284.60 in total, split across five categories with exact totals.
- **Add to Home Screen**: on a phone, Pulse opens full screen like an installed app.
- **The case study** (`index.html`): the live prototype in a phone frame, all screens, motion notes, the design system, the four style directions and the ad.
- **Style samples** (`style-samples/`): the four directions I drew before building, each live.

Plain HTML, CSS and JavaScript. No frameworks, no build step, no libraries.

## Run it locally

Open the folder with any static server, for example:

```
python -m http.server
```

Then visit `http://localhost:8000/` for the case study or `http://localhost:8000/app/` for the app.

**The sample month never goes stale.** The data was written for November, with today on the 23rd. The app shows the current month once its 23rd has arrived and the month before until then, so month names and weekdays always match a real calendar. The rule is in `app/js/month.js`.

---

Pulse is a concept app. Every name, bank, card and number in it is made up.
Designed and built by [Numinae Studio](https://numinae.github.io/). To start a project, message [@NuminaeStudio](https://t.me/NuminaeStudio) on Telegram.

## Licence

Code is MIT. Names, images, films and sound are all rights reserved. See [LICENSE.md](LICENSE.md).
