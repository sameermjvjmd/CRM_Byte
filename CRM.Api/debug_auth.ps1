$ErrorActionPreference = "Stop"
try {
    Write-Output "Authenticating..."
    $body = @{ 
        email = "admin@demo.com" 
        password = "Admin@123" 
    } | ConvertTo-Json

    # 1. Login
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
    $token = $response.accessToken
    Write-Output "Token received."

    # 2. Test Generic Auth Endpoint
    Write-Output "Testing /api/auth/validate (Generic Authorize)..."
    try {
        $valResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/validate" -Method Get -Headers @{ Authorization = ("Bearer " + $token) }
        Write-Output "Global Auth Validation: Success (200)"
    } catch {
        Write-Output "Global Auth Validation: FAILED ($($_.Exception.Response.StatusCode))"
    }

    # 3. Test Knowledge Base Endpoint
    Write-Output "Testing /api/knowledge-base (KB Authorize)..."
    try {
        $kbResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge-base" -Method Get -Headers @{ Authorization = ("Bearer " + $token) }
        Write-Output "KB Auth Validation: Success (200)"
    } catch {
        Write-Output "KB Auth Validation: FAILED ($($_.Exception.Response.StatusCode))"
    }
}
catch {
    Write-Error "Fatal Error: $($_.Exception.Message)"
}
