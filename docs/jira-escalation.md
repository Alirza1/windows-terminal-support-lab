# LAB-042 | Build 2.4.1 rejects UTF-8 settings with a leading byte order mark

**Draft bug for the client development team** · Proposed P2 · Service restored · Pilot pending

Three of six updated terminals failed to launch sessions. Harbor lost half its capacity at peak demand and reported customers leaving. Ridge retained enough capacity. The proposed priority reflects partial service loss in the exercise. No contractual SLA was provided.

## Reproduce on LAB-01

1. Open the [offline simulator](../Terminal-Support-Lab.html) in Edge on Windows. Verify the baseline, deploy 2.4.1 and inspect HAR-01 and HAR-02.
2. On the reproduction bench, select HAR-01, choose 2.4.1 and click **Test launch**. Expect a training session. Observe CFG-17 and “Expected an object at offset 0 in the settings document.”
3. Keep HAR-01 selected and change only the build to 2.4.0. The session starts.
4. Repeat on HAR-02 with each build. Both start. Use 2.4.2 for the same two profiles to verify the candidate.

| Input | Leading bytes | 2.4.0 | 2.4.1 | 2.4.2 |
| --- | --- | --- | --- | --- |
| HAR-01 | EF BB BF 7B | Pass, run 7 | CFG-17, runs 1, 2, 5, 6 | Pass, run 10 |
| HAR-02 | 7B | Pass, run 8 | Pass, run 4 | Pass, run 14 |

## Root cause and supporting evidence

[042-3-HAR-01](../evidence/04-failed-trace.png) and [042-3-HAR-02](../evidence/05-control-trace.png) both show settings delivery. The [PowerShell comparison](../evidence/06-powershell.png) shows 57 bytes versus 54. The common UTF-8 payload is `{"profile":"standard","mode":"training","launch":true}`. Prefix it with EF BB BF to reproduce the affected input.

In the simulator's `launch` function, 2.4.1 preserves the marker as U+FEFF. The opening-brace check then fails before JSON parsing. The older decoder consumes the marker. The candidate removes it before the check. This cause is confirmed for the simulated loader only.

## Workaround and release criteria

Rolling HAR-01, HAR-04 and RID-02 back to 2.4.0 restored launches. Keep the issue open until pilot review. All six [candidate checks](../data/bench-runs.csv) passed, including three previously failing profiles and three working controls. Before wider release, test malformed settings separately to ensure invalid input still fails safely. Include a previously affected profile and a working control in the pilot. Stop expansion on any new failure, preserve the trace and restore affected clients to the known working build.
