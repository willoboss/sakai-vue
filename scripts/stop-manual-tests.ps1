param([switch]$StopDatabase)
$ErrorActionPreference = 'Stop'
$frontRoot = Split-Path $PSScriptRoot -Parent
$runtimeRoot = Join-Path $frontRoot '.integration-runtime\manual'
$config = Get-Content (Join-Path $runtimeRoot 'config.json') -Raw | ConvertFrom-Json
$processes = Get-CimInstance Win32_Process
foreach ($process in $processes) {
    $frontendOwned = $process.ProcessId -eq $config.frontendPid -and $process.CommandLine -like '*node_modules/vite/bin/vite.js*'
    $backendOwned = ($process.ProcessId -eq $config.backendPid -or $process.ParentProcessId -eq $config.backendPid) -and $process.CommandLine -like '*base-backend-0.0.1-SNAPSHOT.jar*'
    if ($frontendOwned -or $backendOwned) { Stop-Process -Id $process.ProcessId -ErrorAction SilentlyContinue }
}
Write-Output 'Les serveurs web de recette sont arrêtés. Les données sont conservées.'
if ($StopDatabase) {
    $pgData = Join-Path $runtimeRoot 'postgres'
    $pidPath = Join-Path $pgData 'postmaster.pid'
    if (!(Test-Path $pidPath)) { Write-Output 'PostgreSQL de recette est déjà arrêté.'; exit }
    $recordedPid = [int](Get-Content $pidPath -First 1)
    if ($recordedPid -ne $config.postgresPid) { throw 'Identité du PostgreSQL différente : aucun arrêt effectué.' }
    $env:PGPASSWORD = $config.dbPassword
    $bin = 'C:\Program Files\PostgreSQL\17\bin'
    $clients = & "$bin\psql.exe" -h 127.0.0.1 -p $config.dbPort -U $config.dbUser -d postgres -At -c "SELECT count(*) FROM pg_stat_activity WHERE backend_type='client backend' AND pid<>pg_backend_pid()"
    if ($LASTEXITCODE -ne 0 -or "$clients".Trim() -ne '0') { throw 'Des connexions existent ou leur contrôle a échoué : PostgreSQL reste actif.' }
    & "$bin\pg_ctl.exe" -D $pgData -m fast -w stop
    if ($LASTEXITCODE -ne 0) { throw 'Arrêt PostgreSQL non confirmé.' }
}
