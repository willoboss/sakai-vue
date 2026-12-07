param([Parameter(Mandatory=$true)][ValidatePattern('^[a-zA-Z0-9.+_-]+@[a-zA-Z0-9.-]+$')][string]$Email)
$ErrorActionPreference = 'Stop'
$frontRoot = Split-Path $PSScriptRoot -Parent
$runtimeRoot = Join-Path $frontRoot '.integration-runtime\manual'
$config = Get-Content (Join-Path $runtimeRoot 'config.json') -Raw | ConvertFrom-Json
$env:PGPASSWORD = $config.dbPassword
$env:PGCLIENTENCODING = 'UTF8'
$mail = & 'C:\Program Files\PostgreSQL\17\bin\psql.exe' -h 127.0.0.1 -p $config.dbPort -U $config.dbUser -d $config.database -At -v ON_ERROR_STOP=1 -c "SELECT body FROM mail_outbox WHERE recipient='$Email' ORDER BY id DESC LIMIT 1"
if ($LASTEXITCODE -ne 0) { throw 'Lecture de la boîte de sortie impossible.' }
if (!$mail) { Write-Output 'Aucun email de test trouvé pour cette adresse.'; exit }
$body = $mail -join [Environment]::NewLine
$links = [regex]::Matches($body, 'https?://[^"<>\s]+')
$links | ForEach-Object { [Net.WebUtility]::HtmlDecode($_.Value) } | Select-Object -Unique
