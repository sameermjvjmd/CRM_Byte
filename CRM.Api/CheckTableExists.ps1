$connectionString = "Server=SAMEERMJ11\SQL2022;Database=CRM_ACT_DB;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true"
$query = "SELECT count(*) FROM Information_Schema.Tables WHERE Table_Name = 'Invoices'"

$conn = New-Object System.Data.SqlClient.SqlConnection($connectionString)
try {
    $conn.Open()
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $query
    $count = $cmd.ExecuteScalar()
    Write-Host "Invoices Table Count: $count"
}
catch {
    Write-Error "Error: $_"
}
finally {
    $conn.Close()
}
