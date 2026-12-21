# LAB-042 · Support case record

This is a working template for an independent simulation. Replace each prompt with your own findings. Remove sections you did not perform. Use UTC and label estimates clearly.

## Ticket received

> Our terminals still show online. When we press Start on some of them, nothing opens. Can you tell us who is affected and when you’ll update us?

## First response in client chat

Write at most 60 words. Acknowledge the symptom, give the confirmed scope and state the time of your next update. Mention what users can still do. Avoid promising a fix time before you have one.

## Incident timeline

| UTC | Observation or action | Reference | What changed? |
| --- | --- | --- | --- |
| | Baseline | | |
| | Rollout and first failed check | | |
| | Impact assessment | | |
| | Reproduction on LAB-01 | | |
| | Mitigation | | |
| | Two recovery checks | | |

## Jira bug draft

**Summary** — State the action, symptom and triggering conditions in one sentence.

**Scope and priority** — List affected and total terminals, sites, build versions and the user impact. Propose a priority and justify it. No formal customer SLA applies to this lab.

**Environment** — Identify your VM, browser, simulated build and one affected trace ID. State which data comes from the simulation.

**Steps to reproduce** — Give numbered steps a developer can repeat from a clean lab. Include the exact input needed. Keep one variable fixed between runs.

**Expected and actual result** — Describe one expected behavior and the observed failure code. Add the positive control that narrows the cause.

| Settings copied from | Client build | Session result | Evidence ID |
| --- | --- | --- | --- |
| | 2.4.0 | | |
| | 2.4.1 | | |
| | 2.4.0 | | |
| | 2.4.1 | | |

**Evidence and confidence** — Attach the two relevant traces, the input comparison and the PowerShell output if collected. Separate observations from the proposed explanation.

**Workaround and acceptance criteria** — State what was rolled back, what remains deployed and how a developer can verify a candidate fix on both inputs.

## Request from the shift lead

Produce one table with one row per venue. Show inventory, terminals on the new build, failures before mitigation and failures after mitigation. Include UTC timestamps, a brief statement of remaining risk and a link to each supporting export.

## Customer email after mitigation

Write a short subject and up to 100 words of plain English. Give the observed result, any remaining limitation and the next step. Avoid developer-only error codes.

## On-call handoff

Write four lines covering current state, remaining risk, next owner and the trigger for reopening. Keep the software defect open if only a workaround has been applied.
