# Case evidence

These are captures from an independent simulation on 21 December 2026. Images have been renamed and converted to PNG. Times refer to the UTC labels inside the dashboard. Each bench run is counted once even where images overlap.

| ID | Screenshot |
| --- | --- |
| E01 | [Baseline of 12 successful launches at 15:54:06 UTC](01-baseline.png) |
| E02 | [CSV view with all 12 check 3 records and trace IDs](02-incident-csv.png) |
| E03 | [Check 3 with three failed launches at 17:16:15 UTC](03-incident.png) |
| E04 | [HAR-01 trace with CFG-17 at offset zero](04-failed-trace.png) |
| E05 | [HAR-02 trace with a successful launch on the same build](05-control-trace.png) |
| E06 | [Windows PowerShell comparison of 57 and 54 bytes](06-powershell.png) |
| E07 | [LAB-01 runs 1–6 on build 2.4.1](07-bench-241.png) |
| E08 | [LAB-01 runs 7–9 on build 2.4.0](08-bench-240.png) |
| E09 | [Check 5 filtered to the three terminals still on 2.4.1](09-recovery-check.png) |
| E10 | [Full post-rollback inventory](10-recovery-inventory.png) |
| E11 | [Candidate runs 10–14 and earlier test rows](11-candidate.png) |
| E12 | [Candidate run 15 for RID-03](12-final-test.png) |

The data tables are transcribed from the captures. The original JSON export and an individual check 4 capture are not part of this package. E09 and E10 show the recovery summary and inventory. No deployment of 2.4.2 is claimed.
