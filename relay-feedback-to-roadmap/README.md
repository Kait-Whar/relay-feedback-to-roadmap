# Relay — from customer feedback to shipped outcome

**An interactive product prototype I designed and built to show how a product manager can collect feedback from the CRM, sales calls, support, surveys and product usage, turn it into insights, and use those insights to drive roadmap decisions and prove whether they worked.**

### ▶️ [Try the live demo →](https://YOUR-USERNAME.github.io/relay-feedback-to-roadmap/)

*No install or login. A guided tour starts automatically. Follow the* Credit limit checks *signal from Trends & insights into the Feedback pipeline, then close the loop with a customer.*

[![Relay Trends & insights screen](docs/preview.png)](https://YOUR-USERNAME.github.io/relay-feedback-to-roadmap/)

---

## The problem

On a B2B trading platform, what customers say is spread across **five systems**: CRM notes and lost-deal reasons, Gong calls, support tickets, NPS surveys and user interviews. What they do sits in a **sixth**, product analytics. PMs stitch these together by hand, so problems surface late, roadmap calls follow the loudest customer, and **shipped fixes are rarely checked against the problem they were meant to solve**.

**The bet Relay makes:** if one place joins what customers *say* with what they *do*, and ties both to accounts and revenue, a PM can decide faster on better evidence, tell customers when their issue is fixed, and show whether the work moved the metric.

## What the prototype demonstrates

| Product feature | The PM decision behind it |
|---|---|
| Signals combine feedback and usage | Mentions alone are noisy, and usage alone has no "why". Together they're evidence. |
| Every signal shows accounts affected and ARR at risk | Prioritize by business impact, not by who complains loudest. |
| Dismissed signals resurface when they grow | A "not now" is made on the data at the time. *Credit limit checks* was dismissed at 9 mentions a month and came back at 29. |
| The AI drafts, the PM decides | The AI summarizes, tags and drafts. A person approves every pipeline move and every customer email. |
| Pipeline stages sync from Jira; RICE only before commitment | Relay isn't a second source of truth for delivery. RICE decides *whether*; after that the questions are *when* and *did it work*. |
| Each item gets an outcome goal, measured 30 days after release | Shipping isn't the result. Trades, support tickets and daily users are, and the one miss is shown too. |
| PM follow-ups, not account management | Tell customers what shipped, or ask detractors what would change things for them. |
| The AI's tags are checked against a PM's | 87% agreement on hand-labelled records vs. 63% for keywords alone, with a review queue for low-confidence tags. |

## How I scoped it (what's in, what's deliberately out)

**In v1:** signal detection across six sources, evidence by source, triage (pipeline, watchlist, dismiss), a Jira-synced pipeline with hypotheses and epics, outcome tracking, PM follow-up drafts, and a check on the AI's accuracy. **Cut on purpose:** auto-sending customer emails, because a wrong email costs more trust than the time saved; a roadmap tool of its own, because Jira stays the system of record; real-time alerts, because a weekly triage fits how PMs work (alerts are next); public idea voting, because it favors vocal customers; and customer success workflows such as renewals and references, which belong in the CS platform. A plain-English "ask your feedback" box was prototyped and cut because it was unclear what to ask or what it would return. It's first on the list for v2.

More detail: **[Product brief](docs/product-brief.md)** · **[Decision log](docs/decisions.md)**

## Screens

<details>
<summary><b>Dashboard</b>: feedback health, the PM's queue, top pipeline items and biggest signal changes</summary>

![Dashboard](docs/dashboard.png)
</details>

<details>
<summary><b>Trends & insights</b>: signals with AI summary, evidence by source and suggested actions</summary>

![Trends & insights](docs/trends.png)
</details>

<details>
<summary><b>Feedback pipeline</b>: Jira-synced stages, hypothesis and epic, and shipped outcomes</summary>

![Feedback pipeline](docs/pipeline.png)
</details>

<details>
<summary><b>Feedback loops</b>: closing the loop and learning from detractors</summary>

![Feedback loops](docs/feedback-loops.png)
</details>

<details>
<summary><b>Data sources</b>: connected sources, account matching and the AI accuracy check</summary>

![Data sources](docs/data-sources.png)
</details>

## Run it locally

It's a static site with no build step.

```bash
git clone https://github.com/YOUR-USERNAME/relay-feedback-to-roadmap.git
cd relay-feedback-to-roadmap
python3 -m http.server 8000
# open http://localhost:8000
```

Or just use the [live demo](https://YOUR-USERNAME.github.io/relay-feedback-to-roadmap/).

## How it's built

Plain HTML, CSS and JavaScript with no framework or backend, designed and built with Claude. Every action updates the screens in the browser: adding a signal to the pipeline, starting discovery, sending a follow-up.

- [`index.html`](index.html): the five screens and the guided tour
- [`data.js`](data.js): fictional customer evidence, pipeline items and follow-ups
- [`app.js`](app.js): navigation, interactions and the tour
- [`styles.css`](styles.css): styling

---

*Relay is a fictional portfolio piece by Kaitlyn Wharfield ([LinkedIn](YOUR-LINKEDIN-URL)). All companies, people and figures are illustrative.*
