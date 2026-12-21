#requires -Version 5.1
<#
Runs a local model of the client loader on settings bytes from a LAB-042 export.
Default mode prints results only. -WriteLabEvents is optional on a lab VM.
It registers the TerminalLab042 source if missing and writes marked lab
events to Application. It does not import the downloaded data as code.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$CaseFile,
    [Parameter(Mandatory)][ValidatePattern('^(HAR|RID|GRO)-0[1-4]$')][string]$Affected,
    [Parameter(Mandatory)][ValidatePattern('^(HAR|RID|GRO)-0[1-4]$')][string]$Control,
    [switch]$WriteLabEvents
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if ($Affected -eq $Control) { throw 'Choose two different terminals.' }
$file = Get-Item -LiteralPath $CaseFile
if ($file.Length -gt 5242880) { throw 'Expected a lab export under 5 MB.' }
$caseData = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
if ($caseData.caseId -ne 'LAB-042' -or $caseData.simulation -ne $true) {
    throw 'Select the JSON file from the terminal lab.'
}
$rollouts = @($caseData.history | Where-Object action -eq 'Rollout')
if ($rollouts.Count -ne 1) { throw 'Export a case after deploying 2.4.1.' }
$rollout = $rollouts[0]
$failed = @($rollout.rows | Where-Object { $_.id -eq $Affected -and $_.launch -eq 'Failed' })
$working = @($rollout.rows | Where-Object { $_.id -eq $Control -and $_.launch -eq 'Started' })
if ($failed.Count -ne 1 -or $working.Count -ne 1 -or $failed[0].build -ne $working[0].build) {
    throw 'Use one failed and one working terminal on the same release from the rollout check.'
}
function Invoke-LabParser {
    param([string]$Build, [byte[]]$Bytes)
    $decoder = [Text.UTF8Encoding]::new($false,$true)
    try {
        $offset = 0
        if ($Build -eq '2.4.0' -and $Bytes.Length -ge 3 -and $Bytes[0] -eq 239 -and
            $Bytes[1] -eq 187 -and $Bytes[2] -eq 191) { $offset = 3 }
        $text = $decoder.GetString($Bytes, $offset, ($Bytes.Length - $offset))
        if ($Build -eq '2.4.2' -and $text.Length -gt 0 -and $text[0] -eq [char]0xFEFF) {
            $text = $text.Substring(1)
        }
        if (!$text.StartsWith('{')) { return 'CFG-17' }
        $profile = ConvertFrom-Json -InputObject $text
        if ($profile.mode -ne 'training' -or $profile.launch -ne $true) { return 'CFG-23' }
        return 'OK'
    } catch { return 'CFG-19' }
}
$runId = [guid]::NewGuid().ToString('N').Substring(0,8)
$results = foreach ($terminal in @($Affected, $Control)) {
    $entry = @($caseData.profiles | Where-Object id -eq $terminal)
    if ($entry.Count -ne 1) { throw 'Expected one settings document per selected terminal.' }
    [byte[]]$data = $entry[0].bytes
    if ($data.Length -lt 4 -or $data.Length -gt 4096) { throw 'Unexpected settings size.' }
    foreach ($version in '2.4.0','2.4.1','2.4.2') {
        $code = Invoke-LabParser -Build $version -Bytes $data
        [pscustomobject]@{
            Run = $runId
            Terminal = $terminal
            Build = $version
            FirstBytes = [BitConverter]::ToString($data,0,4)
            Result = if ($code -eq 'OK') { 'Started' } else { 'Failed' }
            Code = $code
        }
    }
}
if ($WriteLabEvents) {
    if ($PSVersionTable.PSEdition -ne 'Desktop') {
        throw 'Use Windows PowerShell 5.1 for the optional event exercise.'
    }
    $principal = [Security.Principal.WindowsPrincipal]::new([Security.Principal.WindowsIdentity]::GetCurrent())
    if (!$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw 'Optional logging requires an elevated PowerShell window on a disposable lab VM.'
    }
    $source = 'TerminalLab042'
    if (![Diagnostics.EventLog]::SourceExists($source)) {
        New-EventLog -LogName Application -Source $source
    } elseif ([Diagnostics.EventLog]::LogNameFromSourceName($source,'.') -ne 'Application') {
        throw 'The event source is already used by another log.'
    }
    foreach ($item in $results) {
        $level = 'Information'
        $eventId = 4200
        if ($item.Result -eq 'Failed') { $level = 'Error'; $eventId = 4217 }
        $message = 'LAB SIMULATION 042 / run={0} terminal={1} build={2} result={3} code={4}' -f
            $item.Run,$item.Terminal,$item.Build,$item.Result,$item.Code
        Write-EventLog -LogName Application -Source $source -EntryType $level -EventId $eventId -Message $message
    }
}
$results
