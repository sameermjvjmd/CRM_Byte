
$baseUrl = "http://localhost:5002/api"
$email = "admin@demo.com"
$password = "Admin@123"

Write-Host "`n[STEP] Logging in as Admin..."
$loginBody = @{
    email = $email
    password = $password
    rememberMe = $false
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    
    if ($response.success) {
        $token = $response.accessToken
        Write-Host "✅ PASS: Login successful"
        
        Write-Host "`n[STEP] Fetching Audit Logs..."
        $headers = @{
            Authorization = "Bearer $token"
        }
        
        $logs = Invoke-RestMethod -Uri "$baseUrl/audit-logs" -Method Get -Headers $headers
        
        Write-Host "   Found $($logs.Count) logs."
        
        $loginLog = $logs | Where-Object { $_.action -eq "Login" -and $_.userName -eq "DEMO ADMIN" }
        
        if ($loginLog) {
            Write-Host "✅ PASS: Found 'Login' log for DEMO ADMIN"
        } else {
            Write-Host "❌ FAIL: No 'Login' log found for DEMO ADMIN"
            exit 1
        }
        
        if ($logs.Count -gt 0) {
            Write-Host "   Latest Log: $($logs[0] | ConvertTo-Json -Depth 2)"
        }
        
    } else {
        if ($response.message -eq "2FA Required") {
            Write-Host "⚠️  2FA Required. Cannot complete verification without secret."
        } else {
            Write-Host "❌ FAIL: Login failed - $($response.message)"
            exit 1
        }
    }
} catch {
    Write-Host "❌ FAIL: Connection or Request failed - $($_.Exception.Message)"
    exit 1
}
