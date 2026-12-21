# LAB-042 | Operations report and shift handover

21 December 2026 · UTC · Independent simulation · All messages below are drafts.

## First response to the venue

> We’ve confirmed that HAR-01, HAR-04 and RID-02 are online but cannot start sessions. The other nine terminals can still be used. We’re prioritizing Harbor because customers are waiting. We’ll update you by 17:45 UTC, even if the investigation is still underway.

## Timeline and capacity

At [15:54:06](../evidence/01-baseline.png) all 12 terminals started sessions. After six received 2.4.1, the [17:16:15 check](../evidence/02-incident-csv.png) showed three failures. On LAB-01, changing only the build restored launch for HAR-01 and RID-02. Support rolled back the three failing clients. The [19:17:13 recheck](../evidence/09-recovery-check.png) showed all 12 sessions starting.

| Venue | Total | Updated | Failed at 17:16:15 | Failed at 19:17:13 | Still on 2.4.1 |
| --- | ---: | ---: | ---: | ---: | --- |
| Harbor | 4 | 3 | 2 | 0 | HAR-02 |
| Ridge | 4 | 2 | 1 | 0 | RID-03 |
| Grove | 4 | 1 | 0 | 0 | GRO-01 |

[Venue data](../data/venue-summary.csv) · [Terminal records](../data/fleet-comparison.csv) · [Recovery inventory](../evidence/10-recovery-inventory.png)

Harbor reported queues and customers leaving during peak demand. Ridge could meet demand with three terminals. Prioritize Harbor and check whether customers can start sessions after recovery. The observation times do not establish exact downtime. Financial impact was not measured.

## Customer email after mitigation

**Subject — Session launches restored at Harbor and Ridge**

We restored the previous software version on the three affected terminals. All 12 terminals started sessions in our latest check at 19:17 UTC. Please confirm that customers can now start sessions at both locations. A proposed fix passed our lab checks and is awaiting pilot review. If the issue returns, please send us the terminal ID and the time you pressed Start.

## On-call handover

**State** — 12/12 sessions started at check 5. Nine clients run 2.4.0.  
**Risk** — HAR-02, RID-03 and GRO-01 remain on 2.4.1 and may fail if their settings change.  
**Owner** — Support monitors launches. Client development reviews the [defect](jira-escalation.md) and pilot results.  
**Reopen** — On any failed launch, record the UTC time, build, terminal ID, trace and settings prefix. Reassess capacity and pause rollout.
