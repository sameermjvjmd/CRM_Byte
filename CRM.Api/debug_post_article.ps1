$ErrorActionPreference = "Stop"
try {
    Write-Output "Authenticating..."
    $body = @{ 
        email = "admin@demo.com" 
        password = "Admin@123" 
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
    $token = $response.accessToken
    
    if (-not $token) {
        Write-Error "Token is null"
        exit 1
    }
    
    Write-Output "Token received. Testing POST /api/knowledge-base..."
    
    $articleBody = @{
        title = "Debug Article POST"
        content = "<p>Test content from PowerShell</p>"
        category = "General"
        isPublished = $true
    } | ConvertTo-Json
    
    try {
        $postResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge-base" -Method Post -Body $articleBody -ContentType "application/json" -Headers @{ Authorization = ("Bearer " + $token) }
        Write-Output "POST Success (201 Created)"
        Write-Output "Created ID: $($postResponse.id)"
        Write-Output "Author ID: $($postResponse.authorId)"
    } catch {
        Write-Output "POST FAILED: $($_.Exception.Message)"
        if ($_.Exception.Response) {
             $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
             $errorBody = $reader.ReadToEnd()
             Write-Output "Error Body: $errorBody"
        }
    }
}
catch {
    Write-Error "Fatal Error: $($_.Exception.Message)"
}
