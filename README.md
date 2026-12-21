# Windows terminal support lab

**All 12 terminals were online. Only nine could start a session.** I investigated the gap between connectivity and service availability after a staged software update. I restored all 12 session launches by rolling back three terminals and tested a candidate fix on an isolated client.

[Read the illustrated report](docs/Terminal_Support_Case_042.pdf) · [Editable report](docs/Terminal_Support_Case_042.docx) · [Developer ticket](docs/jira-escalation.md) · [Shift report](docs/case-notes.md)

![Check 3 shows twelve online terminals and three failed sessions](evidence/03-incident.png)

## What I investigated

I compared two terminals at Harbor on build 2.4.1. Both received settings. HAR-01 failed with CFG-17 and HAR-02 started. In [Windows PowerShell](evidence/06-powershell.png), I found three extra bytes at the start of the failing profile. The updated loader retained the UTF-8 byte order mark and rejected the first character before parsing JSON.

| Check | Result | Support decision |
| --- | --- | --- |
| Baseline | 12/12 started on 2.4.0 | Record a working reference |
| Staged update | 3/6 updated terminals failed across two venues | Prioritize Harbor during peak demand |
| Targeted rollback | 12/12 started, three still on 2.4.1 | Monitor session starts alongside heartbeats |
| Candidate 2.4.2 | 6/6 profiles passed on LAB-01 | Recommend a limited pilot pending approval |

## Reproduce the case

Open [Terminal-Support-Lab.html](Terminal-Support-Lab.html) locally in Edge or Chrome after extracting the archive. Follow the [exercise](EXERCISE.md) for a fresh investigation or the [developer ticket](docs/jira-escalation.md) for a quick reproduction. Export evidence before refreshing the page.

The [Windows guide](docs/windows-investigation.md) covers PowerShell analysis and an optional [native comparison script](windows/Compare-Builds.ps1). The captured Windows evidence covers the byte comparison. The optional native replay and Event Viewer exercise were not used as evidence.

To check the simulator and replay the recorded case, run these commands from the repository root with Node.js 18 or later. No package installation is required.

```sh
node tests/lab.test.cjs
node tests/replay-case.cjs
```

## Evidence and scope

The [12 screenshots](evidence/README.md) support the [15 bench runs](data/bench-runs.csv), [terminal comparison](data/fleet-comparison.csv) and [venue summary](data/venue-summary.csv). The tables were transcribed from the captures. The replay checks outcomes against the simulator. The original JSON export is excluded.

This independent simulation uses fictional terminals, venues and support correspondence. The offline client executes the settings loader locally. No vendor infrastructure, live transactions or production deployment were involved.
