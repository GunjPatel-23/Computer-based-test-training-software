param(
    [string]$Email = "admin@example.com",
    [string]$Password = "AdminPass123!"
)

Write-Host "Running migrations and ensuring superuser exists..."
# If a .env file exists, load its variables into process env
$envFile = Join-Path -Path (Get-Location) -ChildPath '.env'
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $_ = $_.Trim()
        if ($_.Length -eq 0 -or $_.StartsWith('#')) { return }
        $parts = $_ -split '=', 2
        if ($parts.Count -eq 2) {
            $k = $parts[0].Trim()
            $v = $parts[1].Trim().Trim('"')
            Write-Host "Loading env var $k"
            [System.Environment]::SetEnvironmentVariable($k, $v, 'Process')
        }
    }
}

python manage.py migrate --noinput
python manage.py createadmin --email $Email --password $Password

Write-Host "Initialization complete. Superuser: $Email"
