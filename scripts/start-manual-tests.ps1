param(
    [string]$BackendRoot = 'C:\Users\techo\IdeaProjects\base-backend',
    [string]$PostgresBin = 'C:\Program Files\PostgreSQL\17\bin'
)
$ErrorActionPreference = 'Stop'
$frontRoot = Split-Path $PSScriptRoot -Parent
$runtimeRoot = Join-Path $frontRoot '.integration-runtime\manual'
$pgData = Join-Path $runtimeRoot 'postgres'
$configPath = Join-Path $runtimeRoot 'config.json'
[IO.Directory]::CreateDirectory($runtimeRoot) | Out-Null
function Save-Config {
    [IO.File]::WriteAllText($configPath, ($script:config | ConvertTo-Json), [Text.UTF8Encoding]::new($false))
}
function Check-Exit([string]$Step) { if ($LASTEXITCODE -ne 0) { throw "$Step a échoué (code $LASTEXITCODE)." } }
if (!(Test-Path $configPath)) {
    $bytes = New-Object byte[] 48
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $script:config = [pscustomobject]@{
        database = 'basebackend_recette'; dbUser = 'recette'; dbPort = 55440
        dbPassword = [guid]::NewGuid().ToString('N'); jwtSecret = [Convert]::ToBase64String($bytes)
        backendPort = 8090; frontendPort = 5173
        adminEmail = 'admin.recette@example.invalid'; adminPassword = 'Recette-A!' + [guid]::NewGuid().ToString('N').Substring(0,10)
        reviewerEmail = 'validation.recette@example.invalid'; reviewerPassword = 'Recette-B!' + [guid]::NewGuid().ToString('N').Substring(0,10)
        backendPid = 0; frontendPid = 0; postgresPid = 0; startedAt = ''
    }
    Save-Config
} else { $script:config = Get-Content $configPath -Raw | ConvertFrom-Json }
$env:PGPASSWORD = $config.dbPassword
$env:PGCLIENTENCODING = 'UTF8'
function Query([string]$Sql, [string]$Database = 'postgres') {
    $result = & "$PostgresBin\psql.exe" -h 127.0.0.1 -p $config.dbPort -U $config.dbUser -d $Database -At -v ON_ERROR_STOP=1 -c $Sql
    Check-Exit 'Requête PostgreSQL'
    return ($result -join [Environment]::NewLine).Trim()
}
if (!(Test-Path (Join-Path $pgData 'PG_VERSION'))) {
    if (Get-NetTCPConnection -State Listen -LocalPort $config.dbPort -ErrorAction SilentlyContinue) { throw 'Le port PostgreSQL de recette est déjà occupé.' }
    $pwPath = Join-Path $runtimeRoot 'init-password.txt'
    [IO.File]::WriteAllText($pwPath, $config.dbPassword, [Text.UTF8Encoding]::new($false))
    try {
        & "$PostgresBin\initdb.exe" -D $pgData -U $config.dbUser --encoding=UTF8 --locale=C --auth-host=scram-sha-256 --auth-local=trust "--pwfile=$pwPath" *> (Join-Path $runtimeRoot 'initdb.log')
        Check-Exit 'Initialisation PostgreSQL'
    } finally { Remove-Item -LiteralPath $pwPath -ErrorAction SilentlyContinue }
}
& "$PostgresBin\pg_ctl.exe" -D $pgData status *> $null
if ($LASTEXITCODE -ne 0) {
    if (Get-NetTCPConnection -State Listen -LocalPort $config.dbPort -ErrorAction SilentlyContinue) { throw 'Port PostgreSQL occupé par un autre service.' }
    & "$PostgresBin\pg_ctl.exe" -D $pgData -l (Join-Path $runtimeRoot 'postgres.log') -o "-p $($config.dbPort) -h 127.0.0.1" -w start
    Check-Exit 'Démarrage PostgreSQL'
}
$config.postgresPid = [int](Get-Content (Join-Path $pgData 'postmaster.pid') -First 1)
if ((Query "SELECT count(*) FROM pg_database WHERE datname='$($config.database)'") -eq '0') {
    & "$PostgresBin\createdb.exe" -h 127.0.0.1 -p $config.dbPort -U $config.dbUser $config.database
    Check-Exit 'Création de la base de recette'
}
$bootstrap = (Query "SELECT to_regclass('public.utilisateurs') IS NULL" $config.database) -eq 't'
if (!$bootstrap) { $bootstrap = (Query 'SELECT count(*) FROM utilisateurs' $config.database) -eq '0' }
$jar = Join-Path $BackendRoot 'target\base-backend-0.0.1-SNAPSHOT.jar'
if (!(Test-Path $jar)) { throw 'Le JAR du backend doit être compilé avant le démarrage.' }
$backendListener = Get-NetTCPConnection -State Listen -LocalPort $config.backendPort -ErrorAction SilentlyContinue | Select-Object -First 1
if (!$backendListener) {
    $env:SPRING_PROFILES_ACTIVE = 'dev'
    $env:DB_URL = "jdbc:postgresql://127.0.0.1:$($config.dbPort)/$($config.database)"
    $env:DB_USERNAME = $config.dbUser
    $env:DB_PASSWORD = $config.dbPassword
    $env:JWT_SECRET = $config.jwtSecret
    $env:SPRING_JPA_HIBERNATE_DDL_AUTO = 'validate'
    $env:SERVER_PORT = "$($config.backendPort)"
    $env:MAIL_ENABLED = 'false'
    $env:APP_BOOTSTRAP_ENABLED = "$bootstrap".ToLowerInvariant()
    $env:BOOTSTRAP_ADMIN_EMAIL = $config.adminEmail
    $env:BOOTSTRAP_ADMIN_PASSWORD = $config.adminPassword
    $env:BOOTSTRAP_REVIEWER_EMAIL = $config.reviewerEmail
    $env:BOOTSTRAP_REVIEWER_PASSWORD = $config.reviewerPassword
    $env:STORAGE_ROOT = Join-Path $runtimeRoot 'files'
    $env:FRONTEND_BASE_URL = "http://localhost:$($config.frontendPort)"
    $env:BACKEND_API_URL = "http://localhost:$($config.backendPort)"
    $env:CORS_ALLOWED_ORIGINS = $env:FRONTEND_BASE_URL
    $backendProcess = Start-Process -FilePath (Get-Command java.exe).Source -ArgumentList '-jar', ('"' + $jar + '"') -WorkingDirectory $runtimeRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeRoot 'backend.log') -RedirectStandardError (Join-Path $runtimeRoot 'backend-error.log') -PassThru
    $config.backendPid = $backendProcess.Id
    Save-Config
} else {
    $listenerProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$($backendListener.OwningProcess)"
    if ($listenerProcess.ProcessId -ne $config.backendPid -and $listenerProcess.ParentProcessId -ne $config.backendPid) { throw 'Le port backend est occupé par un autre service.' }
}
$frontListener = Get-NetTCPConnection -State Listen -LocalPort $config.frontendPort -ErrorAction SilentlyContinue | Select-Object -First 1
if (!$frontListener) {
    $env:VITE_API_BASE_URL = "http://localhost:$($config.backendPort)/api/v1"
    $frontendProcess = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'node_modules/vite/bin/vite.js', '--host', 'localhost', '--port', "$($config.frontendPort)", '--strictPort' -WorkingDirectory $frontRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeRoot 'frontend.log') -RedirectStandardError (Join-Path $runtimeRoot 'frontend-error.log') -PassThru
    $config.frontendPid = $frontendProcess.Id
} elseif ($frontListener.OwningProcess -ne $config.frontendPid) { throw 'Le port frontend est occupé par un autre service.' }
$config.startedAt = (Get-Date).ToUniversalTime().ToString('s')
Save-Config
$access = @"
ACCES A LA RECETTE LOCALE
Application : http://localhost:$($config.frontendPort)
Cahier de tests : http://localhost:$($config.frontendPort)/cahier-tests.html

Administrateur / créateur
Email : $($config.adminEmail)
Mot de passe : $($config.adminPassword)

Administrateur / valideur (utiliser une fenêtre privée)
Email : $($config.reviewerEmail)
Mot de passe : $($config.reviewerPassword)

Ces comptes et cette base sont réservés aux essais locaux.
Les données sont conservées lors des redémarrages.
Aucun email externe n'est envoyé.
"@
[IO.File]::WriteAllText((Join-Path $runtimeRoot 'ACCES-RECETTE.txt'), $access, [Text.UTF8Encoding]::new($false))
Write-Output "Services lancés : frontend http://localhost:$($config.frontendPort), backend http://localhost:$($config.backendPort)."
Write-Output 'Les identifiants sont dans .integration-runtime/manual/ACCES-RECETTE.txt. Le backend peut prendre une minute pour être prêt.'
