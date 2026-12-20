# Relay: product brief

*One-page brief for a fictional product. All companies, people and figures are illustrative.*

## Problem

On a B2B trading platform, what customers say is spread across the CRM (notes, lost-deal reasons), Gong calls, support tickets, NPS surveys and user interviews. What they do sits in product analytics. A PM who wants to know "what should we fix next, and did the last fix work?" has to stitch these together by hand.

The result:
- Problems surface late, often when a renewal or a deal is already at risk.
- Prioritization leans on the loudest customer, not the broadest evidence.
- Customers who raised an issue rarely hear that it was fixed.
- Shipped work is rarely checked against the problem it was meant to solve.

## Users

| User | Job to be done |
|---|---|
| Product manager (primary) | Spot the problems that matter most, decide what to do, and show the result |
| Product leader | See which feedback-driven work shipped and whether it moved the metric |

## Goals

1. **Find problems earlier:** surface rising topics from feedback and usage before they show up in churn.
2. **Decide on evidence:** every signal comes with its sources, affected accounts and ARR.
3. **Close the loop:** customers who raised an issue hear back when it ships, or are asked to help shape the fix.
4. **Prove outcomes:** every pipeline item carries a goal set at entry and is measured 30 days after release.

## Non-goals

- Replacing Jira: delivery stages stay in Jira and sync into Relay.
- Customer success workflows: renewals, health scores and references stay in the CS platform.
- Public idea voting: it favors vocal customers over representative ones.

## How it works

1. **Collect:** CRM, Gong, NPS, support desk, user interviews and product usage sync on a schedule.
2. **Tag:** the AI tags each record with a topic. Low-confidence tags go to a PM review queue.
3. **Link:** feedback and usage are joined by topic, CRM account and time window.
4. **Surface:** topics that changed most in the last 30 days become signals, with an AI summary, evidence by source and suggested actions.
5. **Decide:** the PM adds a signal to the pipeline, puts it on the watchlist, or dismisses it. Dismissed signals resurface if they grow.
6. **Deliver:** Backlog items are ranked by RICE. Starting discovery drafts a PRD and opens a Jira epic.
7. **Measure and follow up:** released items are measured against their goal, and affected customers get a drafted follow-up.

## Success metrics

- **North star:** % of shipped work that started from a Relay signal *and* hit its goal.
- Median time from a new signal to a triage decision.
- % of customers who raised an issue and were told when it shipped.
- **Guardrail:** AI tag accuracy stays at or above 80% against PM labels.

## Risks and how they're handled

| Risk | Mitigation |
|---|---|
| AI tags are wrong, so signals are wrong | Monthly check against hand-labelled records, keyword baseline, review queue under 70% confidence |
| Correlation read as causation | Signals go through Discovery, with a hypothesis, before anything is built |
| Feedback from big accounts drowns out the rest | Signals show accounts affected as well as ARR |
| PMs stop using it after the novelty wears off | Weekly triage rhythm; follow-up and outcome tracking give it a job beyond reporting |

## What's next

1. Plain-English questions across all sources, with cited answers.
2. Alerts and routing when a signal crosses a threshold.
3. Filters by segment, region and ARR tier.
4. A larger evaluation set (300+ records) with precision and recall per topic.
