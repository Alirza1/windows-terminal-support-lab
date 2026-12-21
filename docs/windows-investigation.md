# Windows investigation

Run these commands in **Windows PowerShell 5.1** from the extracted project root. Put one run’s JSON exports in a subfolder named `evidence`. Use the original filenames shown below. This guide assumes a local training VM and the simulated case in this repository. For now, keep the simulator tab open.

## 1. Establish scope from the incident export

```powershell
$path = '.\evidence\LAB-042-incident.json'
$case = Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json
$rollout = $case.history | Where-Object action -eq 'Rollout' | Select-Object -First 1
if (!$rollout) { throw 'Save evidence after the rollout first.' }
$rows = @($rollout.rows)
$rows | Group-Object site, build, launch | Select-Object Count, Name
$rows | Where-Object launch -eq 'Failed' |
    Format-Table id, site, build, heartbeat, code, trace -AutoSize
$rows | Where-Object build -eq '2.4.1' |
    Format-Table id, site, launch, trace -AutoSize
```

Write your hypothesis before inspecting the parser source. Name one observation that could disprove it. Are all terminals on the same release affected?

## 2. Inspect the input files

Choose one failed terminal and a working terminal on the same build from the output above. Where possible, choose terminals at the same site.

```powershell
$affected = Read-Host 'Failed terminal ID'
$control = Read-Host 'Working terminal ID'
foreach ($terminal in @($affected,$control)) {
    $profile = @($case.profiles | Where-Object id -eq $terminal)
    if ($profile.Count -ne 1) { throw 'Check the terminal ID.' }
    [byte[]]$bytes = $profile[0].bytes
    [pscustomobject]@{
        Terminal = $terminal
        Length = $bytes.Length
        FirstEightBytes = [BitConverter]::ToString($bytes,0,8)
        Text = [Text.Encoding]::UTF8.GetString($bytes)
    } | Format-List
}
```

Compare the byte counts and the first eight bytes, then compare the visible JSON. Decide whether the same visible content guarantees an identical input.

## 3. Reproduce independently

On the browser bench, test both inputs on 2.4.0 and 2.4.1. Save a screenshot. Then test candidate 2.4.2 on both inputs. In PowerShell, review the script before running it under your normal script policy.

```powershell
$arguments = @{
    CaseFile = $path
    Affected = $affected
    Control = $control
}
$results = .\windows\Compare-Builds.ps1 @arguments
$results | Format-Table -AutoSize
$results | Export-Csv .\evidence\bench.csv -NoTypeInformation -Encoding UTF8
```

The local script independently processes the two byte arrays on all three modeled client builds. It reads no credentials and starts no services. By default it only returns result objects. The final command saves your test matrix. Compare the Windows outcome with the browser bench.

## 4. Optional Windows Application log exercise

Use only a disposable lab VM if you want real Windows event records from the native test harness. The optional switch registers a local Application source named `TerminalLab042` if needed and writes six marked simulation events. The source and events remain on that VM. A VM snapshot taken beforehand provides a way to revert the lab environment. Leave the switch off to avoid these changes.

For this step only, open an elevated **Windows PowerShell 5.1** window in the project folder. Use the same terminal IDs at the prompts.

```powershell
$params = @{
    CaseFile = '.\evidence\LAB-042-incident.json'
    Affected = Read-Host 'Failed terminal ID'
    Control = Read-Host 'Working terminal ID'
}
$start = Get-Date
$run = @(.\windows\Compare-Builds.ps1 @params -WriteLabEvents)
$run | Format-Table -AutoSize
$runId = $run[0].Run
Get-WinEvent -FilterHashtable @{
    LogName = 'Application'
    ProviderName = 'TerminalLab042'
    Id = 4200,4217
    StartTime = $start
} | Where-Object { $_.Message -like "*run=$runId *" } |
    Select-Object TimeCreated, Id, ProviderName, Message | Format-List
```

Open Event Viewer, select **Windows Logs → Application** and filter by source **TerminalLab042**. Compare one failed and one successful entry from the same run. Lab IDs 4200 and 4217 mean a successful and a failed replay respectively. These are custom events generated during your Windows replay. They are separate from the timestamps of the simulated incident. Convert local times to UTC for the handoff.

Microsoft references include [New-EventLog](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/new-eventlog?view=powershell-5.1), [Write-EventLog](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/write-eventlog?view=powershell-5.1) and [Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1).

## 5. Answer the shift lead’s reporting request

After the rollback, click **Run checks** again. Save the recovery JSON and copy it to the same evidence folder. Return to your ordinary PowerShell session.

```powershell
$final = Get-Content .\evidence\LAB-042-recovery.json -Raw -Encoding UTF8 | ConvertFrom-Json
$before = $final.history | Where-Object action -eq 'Rollout' | Select-Object -First 1
$rollback = $final.history | Where-Object action -eq 'Rollback' | Select-Object -First 1
$last = $final.history | Select-Object -Last 1
if (!$before -or !$rollback -or $last.run -le $rollback.run) {
    throw 'Export again after the second recovery check.'
}
$summary = foreach ($group in ($before.rows | Group-Object site)) {
    $past = @($group.Group)
    $current = @($last.rows | Where-Object site -eq $group.Name)
    $initial = @($rollback.rows | Where-Object site -eq $group.Name)
    [pscustomobject]@{
        Site = $group.Name
        Total = $past.Count
        Updated = @($past | Where-Object build -eq '2.4.1').Count
        FailedBefore = @($past | Where-Object launch -eq 'Failed').Count
        FailedAfter = @($initial | Where-Object launch -eq 'Failed').Count
        FailedRecheck = @($current | Where-Object launch -eq 'Failed').Count
        StillUpdated = @($current | Where-Object build -eq '2.4.1').Count
        RolloutUTC = $before.at
        RollbackUTC = $rollback.at
        RecheckUTC = $last.at
    }
}
$summary | Format-Table Site,Total,Updated,FailedBefore,FailedAfter,FailedRecheck,StillUpdated
$summary | Export-Csv .\evidence\venue-summary.csv -NoTypeInformation -Encoding UTF8
```

In your handoff, separate the count that remains on the new build from the count still failing. Identify which test you would require before resuming the rollout.
