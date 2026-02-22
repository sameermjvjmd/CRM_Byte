$connectionString = "Server=SAMEERMJ11\SQL2022;Database=CRM_ACT_DB;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true"
$query = Get-Content ".\create_custom_tables.sql" -Raw

Invoke-Sqlcmd -Query $query -ConnectionString $connectionString
Write-Host "Tables created successfully."
