$connectionString = "Server=SAMEERMJ11\SQL2022;Database=CRM_ACT_DB;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true"
$sqlFile = "Data\Migrations\update_invoices.sql"

if (-not (Test-Path $sqlFile)) {
    Write-Error "SQL file not found: $sqlFile"
    exit 1
}

$sqlContent = Get-Content $sqlFile -Raw

# Split by GO
$commands = $sqlContent -split "(?m)^GO\s*$"

$conn = New-Object System.Data.SqlClient.SqlConnection($connectionString)
try {
    $conn.Open()
    foreach ($cmdText in $commands) {
        if (-not [string]::IsNullOrWhiteSpace($cmdText)) {
            $cmd = $conn.CreateCommand()
            $cmd.CommandText = $cmdText
            $cmd.ExecuteNonQuery()
            Write-Host "Executed command."
        }
    }
    Write-Host "Migration applied successfully."
}
catch {
    Write-Error "Error applying migration: $_"
    exit 1
}
finally {
    $conn.Close()
}
