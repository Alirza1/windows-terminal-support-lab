# Windows terminal support lab

**Case 042 · Session launch failures after a staged release**

A venue reports that some terminals show online but cannot start sessions. You are the support engineer on duty. Determine the scope, reproduce the problem on an isolated client, propose a workaround and give the developer a repeatable test. Then brief the next shift.

This is an independent support simulation. It uses 12 fictional terminal profiles at three sites and a separate test client, LAB-01. The builds are versions of a small settings loader written for this exercise. All activity runs locally. No payment, betting, live game, customer system or vendor software is involved.

## Start here

1. Extract the ZIP and open [Terminal-Support-Lab.html](Terminal-Support-Lab.html) in Edge or Chrome. Open the downloaded file locally if your preview disables JavaScript. No server, extensions, admin access or cloud account are needed for this part.
2. Check the baseline. Verify heartbeat and launch results separately. Click **Save evidence** and take a screenshot.
3. Click **Deploy 2.4.1** once. Only six simulated terminals receive the update. Read the venue message, then click **Save evidence** and **Export CSV**. Save the incident screenshot before moving on.
4. Keep this page open. A reload starts over. Save exports in a new folder for each attempt so your browser does not rename duplicate files.
5. For the first checkpoint, report affected IDs, the fraction of all terminals affected, the fraction of updated terminals affected, the sites involved, and one working terminal on the same release. Give the customer a next update time in UTC.

Stop at this checkpoint if you want to practice live triage with a reviewer. The next steps are available below.

## Investigation plan

| Stage | Your decision | Evidence to retain |
| --- | --- | --- |
| 1. Scope | Are heartbeat and user experience telling the same story? | Baseline and rollout screenshots, CSV and JSON |
| 2. Compare | Which factors distinguish a failed terminal from a working one? | Two trace IDs and a PowerShell comparison |
| 3. Reproduce | Can you make the failure appear and disappear by changing only one variable? | A four-run matrix from LAB-01 and the corresponding native test results |
| 4. Escalate | What should the developer reproduce? What can the client do now? | A Jira-style issue and an English chat update |
| 5. Mitigate | Which terminals need a rollback? How will you prove recovery? | Two successful checks and a comparison of unchanged terminals |
| 6. Handover | What remains at risk, and can a candidate build pass both controls? | Patch checks, venue report, customer email and on-call handoff |

## Operator instructions

**Scope and compare.** Click **Inspect** on a failed terminal. Save the trace ID and stage of failure. Repeat with a working terminal from the same site and release where possible. Use [Windows investigation](docs/windows-investigation.md) to review the exported data in PowerShell.

**Reproduce on LAB-01.** Copy the affected terminal’s settings to the bench. Run the prior and current builds on the same input. Repeat for the working control. Record the four results before testing candidate 2.4.2. The bench reads a copy of the input and leaves fleet assignments unchanged. Each bench run adds a row to the next JSON export.

**Escalate.** Fill in [the case record](docs/practice-template.md). Describe only what you can demonstrate. The analyst template includes a Jira-style bug report, customer correspondence, a shift handoff and a request for a venue-level report. It does not create tickets or send messages.

**Restore.** Save the incident evidence before applying the simulated rollback. The rollback button targets only affected clients and runs one check automatically. Run a second check independently. Compare the builds before and after to confirm that working clients were left alone. Save the recovery JSON and CSV. Treat the candidate as unapproved for deployment.

**Report.** The recovery JSON includes every fleet check, trace and bench run since the page opened. The CSV describes the latest check only. Use the reporting commands in the Windows guide. Preserve the distinction between an observed recovery, a proposed fix and an approved release.

## What this lab measures

A heartbeat and the delivery of settings are simulated signals. A session check actually decodes bytes, checks the document and parses a training profile. The browser and PowerShell implementations exercise the same input in separate runtimes. They do not execute an installed vendor application. The optional Windows exercise writes clearly marked local test events. The twelve profiles are not separate physical Windows machines.

## Portfolio checklist

Keep the original exercise separate from your work. Publish your own completed case record, relevant screenshots, comparison output and recovery timeline. Identify the lab as simulated. Add screenshots of Windows Event Viewer only if you ran the optional native logging step. Remove personal usernames, paths and unrelated events before posting.

The [tests](tests/lab.test.cjs) contain the expected outcomes. Leave them until you have a diagnosis. Maintainers with Node.js 18 or later can run `node tests/lab.test.cjs` from the repository root. No package installation is required.
