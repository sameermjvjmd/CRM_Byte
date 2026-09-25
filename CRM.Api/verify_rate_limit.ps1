$url = "http://localhost:5000/api/audit-logs"
$limit = 100
$testCount = 120

Write-Host "Starting Rate Limit Test on $url"
Write-Host "Configured Limit: $limit req/min"
Write-Host "Sending $testCount requests..."

$blocked = 0
$passed = 0

for ($i=1; $i -le $testCount; $i++) {
    try {
        # Using .NET/HttpClient for speed as Invoke-WebRequest can be slow in loops
        $request = [System.Net.WebRequest]::Create($url)
        $request.Method = "GET"
        $request.Timeout = 1000
        
        $response = $request.GetResponse()
        # If we get here (200 OK), it passed
        $passed++
        $response.Close()
        Write-Host "." -NoNewline -ForegroundColor Green
    } catch {
        $ex = $_.Exception
        if ($ex.Response -ne $null) {
            $statusCode = [int]$ex.Response.StatusCode
            if ($statusCode -eq 429) {
                $blocked++
                Write-Host "X" -NoNewline -ForegroundColor Red
            } elseif ($statusCode -eq 401) {
                # 401 is expected for unauth, means it passed rate limit
                $passed++
                Write-Host "." -NoNewline -ForegroundColor Green
            } else {
                Write-Host "?" -NoNewline -ForegroundColor Yellow # Other error
            }
            $ex.Response.Close()
        } else {
             Write-Host "!" -NoNewline -ForegroundColor Yellow # Connection error
        }
    }
}

Write-Host ""
Write-Host "--------------------------------"
Write-Host "Passed:  $passed"
Write-Host "Blocked: $blocked"
if ($blocked -gt 0) {
    Write-Host "Rate Limiting is WORKING." -ForegroundColor Green
} else {
    Write-Host "Rate Limiting FAILED/NOT TRIGGERED." -ForegroundColor Red
}
