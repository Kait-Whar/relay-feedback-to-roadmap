# Decision log

The product calls behind Relay, and what each one costs.

### 1. Jira owns delivery stages
**Decision:** pipeline stages (Backlog, Discovery, In progress, Released) sync from Jira. There are no "move to" buttons in Relay.
**Why:** two places to update status means one of them is always wrong.
**Trade-off:** Relay can't show work that isn't tracked in Jira.

### 2. RICE only before commitment
**Decision:** RICE scores show on Backlog and Discovery items only. In-progress items show a target month; released items show a date.
**Why:** RICE helps decide *whether* to do something. Once committed, the questions are when it ships and whether it worked.
**Trade-off:** you can't compare in-flight work on the same scale.

### 3. A PRD starts at Discovery
**Decision:** a Backlog item is a ranked problem. "Start discovery" drafts the PRD and opens the Jira epic.
**Why:** writing a PRD for every backlog idea is wasted effort. The PRD firms up as the hypothesis is tested.
**Trade-off:** Backlog items carry less detail.

### 4. Combine what customers say with what they do
**Decision:** signals join feedback (CRM, Gong, NPS, support, interviews) with product usage, by topic, account and time window.
**Why:** mentions alone are noisy, and usage alone has no "why".
**Trade-off:** it shows that two things moved together, not that one caused the other. That's why signals go through Discovery before anything is built.

### 5. A dismissal isn't permanent
**Decision:** dismissed signals keep their history and resurface if they grow. *Credit limit checks* was dismissed at 9 mentions a month and came back at 29.
**Why:** "not now" decisions are made on the data at the time and should be revisited when it changes.
**Trade-off:** some noise returns to the triage list.

### 6. The AI drafts, the PM decides
**Decision:** the AI summarizes, tags and drafts suggested actions and emails. A person approves every pipeline move and every customer email.
**Why:** a wrong email to a customer costs more trust than the time saved.
**Trade-off:** a PM spends time reviewing drafts.

### 7. Measure outcomes, not outputs
**Decision:** each item gets a goal when it enters the pipeline, measured 30 days after release, in the unit that matters: trades per week, support tickets, daily users. Misses are shown.
**Why:** "we shipped it" isn't the result. *Counterparty onboarding* is measured by trades, not by counterparties added.
**Trade-off:** results arrive 30 days late, and some goals depend on things outside the team's control.

### 8. Follow-ups are for product learning
**Decision:** follow-up types are Close the loop, Discovery call, Test an idea and Tell us more. Thank-you notes, reference asks and renewal calls were cut.
**Why:** those belong to customer success. A PM follows up to tell customers what shipped or to learn what would help.
**Trade-off:** CS teams need their own tool for account work.

### 9. Check the AI against people
**Decision:** a PM hand-tags a sample of records each month. The AI's tags are compared with theirs and with a keyword-only baseline.
**Why:** without a check, nobody can say whether the signals are right. The baseline shows the AI is worth using over simple word matching.
**Trade-off:** about 15 minutes of PM time a week, plus a monthly labelling session.

### 10. Cut the "ask a question" box from v1
**Decision:** a plain-English question box was prototyped and removed.
**Why:** on review it was unclear what to ask or what it would return, and it pulled attention from the signals table.
**Trade-off:** it's a strong AI feature. It's first on the "What's next" list, designed around specific PM questions.
