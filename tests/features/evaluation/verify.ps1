# TCT-024 preliminary synthetic replay, Windows PowerShell 5.1.
# Execute from an isolated worktree in a child PowerShell process.
$ErrorActionPreference = 'Stop'
$Baseline = '82e3914b25cfe9ba5ceacffa1d5ae14d2dcb67ae'
$Branch = 'tct/TCT-024-evaluation'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
Set-Location $Root
$Evidence = Join-Path $env:TEMP ('TCT-024-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $Evidence | Out-Null
$Results = New-Object System.Collections.ArrayList
$Saved = @{}
foreach ($Name in @('HOME','USERPROFILE','VSPH_LEADS_DB','VSPH_PROVIDER_METADATA_AUTHORIZED','PLAYWRIGHT_BROWSERS_PATH','OPENAI_API_KEY','VSPH_OPENAI_API_KEY')) {
    $Saved[$Name] = [Environment]::GetEnvironmentVariable($Name, 'Process')
}
function Check {
    param([string]$Name, [string]$Program, [string[]]$Arguments, [switch]$Required)
    Write-Host ""
    Write-Host "=== $Name ===" -ForegroundColor Cyan
    Write-Host "$Program $($Arguments -join ' ')"
    $Timer = [Diagnostics.Stopwatch]::StartNew()
    $Code = -1
    try {
        & $Program @Arguments
        $Code = $LASTEXITCODE
    } catch {
        Write-Host $_ -ForegroundColor Red
    } finally {
        $Timer.Stop()
    }
    $Status = if ($Code -eq 0) { 'PASS' } else { 'FAIL' }
    [void]$Results.Add([pscustomobject]@{Check=$Name; Status=$Status; ExitCode=$Code; Seconds=[math]::Round($Timer.Elapsed.TotalSeconds,2)})
    if ($Required -and $Code -ne 0) { throw "Required prerequisite failed: $Name" }
}
$Transcript = Join-Path $Evidence 'verification.log'
Start-Transcript -Path $Transcript
try {
    if ((git branch --show-current) -ne $Branch) { throw 'Wrong evaluation branch' }
    Check 'Pinned baseline ancestry' git @('merge-base','--is-ancestor',$Baseline,'HEAD') -Required
    $Changed = @(git diff --name-only $Baseline)
    if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect scope' }
    if (@($Changed | Where-Object { $_ -notlike 'tests/features/evaluation/*' }).Count -gt 0) {
        throw 'Changes outside evaluation scope'
    }
    $Dirty = @(git status --porcelain)
    if ($LASTEXITCODE -ne 0 -or $Dirty.Count -gt 0) { throw 'Worktree is not clean; inspect before testing' }
    git rev-parse HEAD
    git status --short
    git diff --stat $Baseline
    Get-CimInstance Win32_OperatingSystem | Select-Object Caption,Version,TotalVisibleMemorySize,FreePhysicalMemory | Format-List
    Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors | Format-List
    git --version
    uv --version
    node --version
    npm.cmd --version
    if (-not $env:PLAYWRIGHT_BROWSERS_PATH) {
        $env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $env:LOCALAPPDATA 'ms-playwright'
    }
    Check 'Locked Python dependencies' uv @('sync','--locked','--extra','test') -Required
    Check 'Locked frontend dependencies' npm.cmd @('--prefix','frontend','ci') -Required
    Check 'Chromium install' uv @('run','--locked','--extra','test','playwright','install','chromium')
    Check 'Python version' uv @('run','--locked','--extra','test','python','--version')
    Check 'Playwright version' uv @('run','--locked','--extra','test','playwright','--version')
    Check 'Chromium version' uv @('run','--locked','--extra','test','python','-c','from playwright.sync_api import sync_playwright; p=sync_playwright().start(); b=p.chromium.launch(); print(b.version); b.close(); p.stop()')
    $SyntheticHome = Join-Path $Evidence 'synthetic-home'
    New-Item -ItemType Directory -Path $SyntheticHome | Out-Null
    $env:HOME = $SyntheticHome
    $env:USERPROFILE = $SyntheticHome
    $env:VSPH_LEADS_DB = Join-Path $Evidence 'isolated.sqlite3'
    $env:VSPH_PROVIDER_METADATA_AUTHORIZED = '0'
    Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue
    Remove-Item Env:VSPH_OPENAI_API_KEY -ErrorAction SilentlyContinue
    Check 'TypeScript typecheck' npm.cmd @('--prefix','frontend','run','typecheck')
    Check 'Frontend build' npm.cmd @('--prefix','frontend','run','build')
    Check 'Evaluation syntax' uv @('run','--locked','--extra','test','python','-m','compileall','-q','tests/features/evaluation')
    Check 'Evaluation arithmetic tests' uv @('run','--locked','--extra','test','pytest','-v','-rs','tests/features/evaluation/test_tct024_metrics.py')
    # The full suite covers individual feature suites; avoid duplicate execution on Windows.
    Check 'Complete regression' uv @('run','--locked','--extra','test','pytest','-q','-rs','--durations=20',"--junitxml=$Evidence\full-regression.xml")
    Check 'B0/A1 replay and defect probes' uv @('run','--locked','--extra','test','python','tests/features/evaluation/run_tct024_replay.py','--output',"$Evidence\evaluation.json")
    Check 'Chromium operator workflow' uv @('run','--locked','--extra','test','pytest','-v','-rs','-s','tests/features/campaign-journey/test_campaign_ui.py')
    Check 'M0 discovery' uv @('run','--locked','--extra','test','pytest','-v','-rs','spikes/m0/discovery/tests')
    foreach ($Probe in @('runtime','website','contacts')) {
        $Path = Join-Path $Root "spikes/m0/$Probe"
        if (-not (Test-Path $Path)) {
            [void]$Results.Add([pscustomobject]@{Check="M0 $Probe";Status='NOT RUN';ExitCode=$null;Seconds=0})
            continue
        }
        Push-Location $Path
        try { Check "M0 $Probe" uv @('run','python','-m','unittest','discover','-s','tests','-v') }
        finally { Pop-Location }
    }
    Check 'Committed diff check' git @('diff','--check',"$Baseline...HEAD")
    Check 'Working-tree diff check' git @('diff','--check')
    Check 'Staged diff check' git @('diff','--cached','--check')
    git status --short
    git rev-parse HEAD
} catch {
    Write-Host "VERIFICATION BLOCKED: $_" -ForegroundColor Red
    [void]$Results.Add([pscustomobject]@{Check='Verification execution';Status='BLOCKED';ExitCode=$null;Seconds=0})
} finally {
    foreach ($Name in $Saved.Keys) {
        [Environment]::SetEnvironmentVariable($Name,$Saved[$Name],'Process')
    }
    $Results | Format-Table -AutoSize
    $Results | Export-Csv (Join-Path $Evidence 'verification-summary.csv') -NoTypeInformation
    ConvertTo-Json -InputObject @($Results.ToArray()) -Depth 10 | Set-Content (Join-Path $Evidence 'verification-summary.json') -Encoding UTF8
    Stop-Transcript
    $Files = @(Get-ChildItem $Evidence -File | Where-Object { $_.Name -in @('verification.log','verification-summary.csv','verification-summary.json','evaluation.json','full-regression.xml') } | Select-Object -ExpandProperty FullName)
    $Zip = "$Evidence.zip"
    Compress-Archive -Path $Files -DestinationPath $Zip
    Write-Host "Evidence ZIP (upload for review): $Zip" -ForegroundColor Cyan
    Write-Host 'Command success is not acceptance; inspect pytest skips and evaluation JSON. No release or PR created.'
}
if (@($Results | Where-Object { $_.Status -ne 'PASS' }).Count -gt 0) { exit 1 }
