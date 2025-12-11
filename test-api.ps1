# Get fresh token and test protected endpoints
$loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -InFile "test-login.json"
$loginData = $loginResponse.Content | ConvertFrom-Json
$accessToken = $loginData.accessToken
$refreshToken = $loginData.refreshToken

Write-Host "=== Testing GET /api/auth/me ===" -ForegroundColor Cyan
$meResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/me" -Method GET -Headers @{"Authorization"="Bearer $accessToken"}
Write-Host $meResponse.Content -ForegroundColor Green

Write-Host "`n=== Testing GET /api/users/profile ===" -ForegroundColor Cyan
$profileResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/users/profile" -Method GET -Headers @{"Authorization"="Bearer $accessToken"}
Write-Host $profileResponse.Content -ForegroundColor Green

Write-Host "`n=== Testing PUT /api/users/profile ===" -ForegroundColor Cyan
$updateBody = @{
    displayName = "Updated Test User"
    learningGoal = "Learn 1000 new words"
} | ConvertTo-Json
$updateResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/users/profile" -Method PUT -Headers @{"Authorization"="Bearer $accessToken"; "Content-Type"="application/json"} -Body $updateBody
Write-Host $updateResponse.Content -ForegroundColor Green

Write-Host "`n=== Testing POST /api/auth/refresh ===" -ForegroundColor Cyan
$refreshBody = @{
    refreshToken = $refreshToken
} | ConvertTo-Json
$refreshResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/refresh" -Method POST -Headers @{"Content-Type"="application/json"} -Body $refreshBody
Write-Host $refreshResponse.Content -ForegroundColor Green

Write-Host "`n=== Testing POST /api/auth/logout ===" -ForegroundColor Cyan
$logoutBody = @{
    refreshToken = $refreshToken
} | ConvertTo-Json
$logoutResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/logout" -Method POST -Headers @{"Content-Type"="application/json"} -Body $logoutBody
Write-Host $logoutResponse.Content -ForegroundColor Green

Write-Host "`n=== All Tests Completed ===" -ForegroundColor Yellow
