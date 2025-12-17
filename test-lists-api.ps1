
# Test Vocabulary Lists API

$baseUrl = "http://localhost:5000/api"
$rand = Get-Random
$email = "list_test_$rand@example.com"
$username = "listuser_$rand"
$password = "ListPass123!"

Write-Host "--- 1. Registering User ---" -ForegroundColor Cyan
$regBody = @{
    username    = $username
    email       = $email
    password    = $password
    displayName = "List Tester"
} | ConvertTo-Json

try {
    $regResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -Headers @{"Content-Type" = "application/json" } -Body $regBody
    $regData = $regResponse.Content | ConvertFrom-Json
    $accessToken = $regData.accessToken
    Write-Host "Registered and Authenticated." -ForegroundColor Green
}
catch {
    Write-Error "Registration failed: $($_.Exception.Message)"
    exit 1
}

$headers = @{"Authorization" = "Bearer $accessToken"; "Content-Type" = "application/json" }

# 2. Create a List
Write-Host "`n--- 2. Creating List 'Travel Words' ---" -ForegroundColor Cyan
$createBody = @{
    name        = "Travel Words"
    description = "Words for my trip"
    words       = @("ticket", "airport", "passport")
} | ConvertTo-Json

try {
    $list1 = Invoke-RestMethod -Uri "$baseUrl/lists" -Method POST -Headers $headers -Body $createBody
    Write-Host "Created List ID: $($list1.id)" -ForegroundColor Green
    Write-Host "Name: $($list1.name)"
    Write-Host "Words: $($list1.words -join ', ')"
    $listId = $list1.id
}
catch {
    Write-Error "Create list failed"
    Write-Host $_.Exception.Message
    exit 1
}

# 3. Get All Lists
Write-Host "`n--- 3. Fetching All Lists ---" -ForegroundColor Cyan
try {
    $lists = Invoke-RestMethod -Uri "$baseUrl/lists" -Method GET -Headers $headers
    Write-Host "Found $($lists.Count) lists."
    if ($lists.Count -ge 1) { Write-Host "Verified list exists." -ForegroundColor Green }
}
catch {
    Write-Error "Get lists failed"
}

# 4. Get Single List
Write-Host "`n--- 4. Fetching Single List ---" -ForegroundColor Cyan
try {
    $single = Invoke-RestMethod -Uri "$baseUrl/lists/$listId" -Method GET -Headers $headers
    if ($single.name -eq "Travel Words") {
        Write-Host "Verified single list fetch." -ForegroundColor Green
    }
}
catch {
    Write-Error "Get single list failed"
}

# 5. Update List
Write-Host "`n--- 5. Updating List (Add 'luggage') ---" -ForegroundColor Cyan
$updateBody = @{
    name  = "Travel Vocabulary"
    words = @("ticket", "airport", "passport", "luggage")
} | ConvertTo-Json

try {
    $updated = Invoke-RestMethod -Uri "$baseUrl/lists/$listId" -Method PUT -Headers $headers -Body $updateBody
    if ($updated.name -eq "Travel Vocabulary" -and $updated.words.Count -eq 4) {
        Write-Host "Update successful." -ForegroundColor Green
        Write-Host "New Words: $($updated.words -join ', ')"
    }
    else {
        Write-Host "Update verification failed." -ForegroundColor Red
    }
}
catch {
    Write-Error "Update list failed"
}

# 6. Delete List
Write-Host "`n--- 6. Deleting List ---" -ForegroundColor Cyan
try {
    $del = Invoke-RestMethod -Uri "$baseUrl/lists/$listId" -Method DELETE -Headers $headers
    Write-Host "Delete response: $($del.message)" -ForegroundColor Green
    
    # Verify deletion
    try {
        Invoke-RestMethod -Uri "$baseUrl/lists/$listId" -Method GET -Headers $headers
        Write-Host "Error: List still exists!" -ForegroundColor Red
    }
    catch {
        Write-Host "Verified list is gone (404)." -ForegroundColor Green
    }
}
catch {
    Write-Error "Delete list failed"
}
