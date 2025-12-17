
# Test SRS API Endpoints - Robust Version

$baseUrl = "http://localhost:5000/api"
$rand = Get-Random
$email = "srs_test_$rand@example.com"
$username = "user_$rand"
$password = "TestPass123!"
$testWord = "srstest_$rand"

Write-Host "--- 1. Registering New Test User ($email / $username) ---" -ForegroundColor Cyan
$regBody = @{
    username    = $username
    email       = $email
    password    = $password
    displayName = "SRS Tester"
} | ConvertTo-Json

try {
    $regResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -Headers @{"Content-Type" = "application/json" } -Body $regBody
    $regData = $regResponse.Content | ConvertFrom-Json
    $accessToken = $regData.accessToken
    Write-Host "Registered and Authenticated. Token acquired." -ForegroundColor Green
}
catch {
    Write-Error "Registration failed: $($_.Exception.Message)"
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
    exit 1
}

$headers = @{"Authorization" = "Bearer $accessToken"; "Content-Type" = "application/json" }

# 3. Add a word manually
Write-Host "`n--- 2. Adding Word: $testWord ---" -ForegroundColor Cyan
$progressBody = @{
    word   = $testWord
    status = "LEARNING"
} | ConvertTo-Json

try {
    $progResponse = Invoke-RestMethod -Uri "$baseUrl/vocabulary/progress" -Method POST -Headers $headers -Body $progressBody
    Write-Host "Word added: $($progResponse.word)" -ForegroundColor Green
}
catch {
    Write-Error "Failed to add word"
    Write-Host $_.Exception.Message
    exit 1
}

# 4. Submit Review 1 (Quality 4 -> Interval should be 1)
Write-Host "`n--- 3. Submitting Review 1 (Quality 4) ---" -ForegroundColor Cyan
$reviewBody1 = @{
    word    = $testWord
    quality = 4
} | ConvertTo-Json

try {
    $rev1 = Invoke-RestMethod -Uri "$baseUrl/vocabulary/review" -Method POST -Headers $headers -Body $reviewBody1
    
    $col = "Red"
    if ($rev1.interval -eq 1) { $col = "Green" }
    Write-Host "  Interval: $($rev1.interval)" -ForegroundColor $col
    
    $col2 = "Red"
    if ($rev1.repetitions -eq 1) { $col2 = "Green" }
    Write-Host "  Repetitions: $($rev1.repetitions)" -ForegroundColor $col2
}
catch {
    Write-Error "Review 1 failed"
    Write-Host $_.Exception.Message
}

# 5. Submit Review 2 (Quality 4 -> Interval should be 6)
Write-Host "`n--- 4. Submitting Review 2 (Quality 4) ---" -ForegroundColor Cyan
try {
    $rev2 = Invoke-RestMethod -Uri "$baseUrl/vocabulary/review" -Method POST -Headers $headers -Body $reviewBody1
    
    $col3 = "Red"
    if ($rev2.interval -eq 6) { $col3 = "Green" }
    Write-Host "  Interval: $($rev2.interval)" -ForegroundColor $col3
    
    $col4 = "Red"
    if ($rev2.repetitions -eq 2) { $col4 = "Green" }
    Write-Host "  Repetitions: $($rev2.repetitions)" -ForegroundColor $col4
    
    Write-Host "  Next Review: $($rev2.nextReviewAt)"
}
catch {
    Write-Error "Review 2 failed"
}

# 6. Check Due Words
Write-Host "`n--- 5. Checking Due Words ---" -ForegroundColor Cyan
try {
    $dueWords = Invoke-RestMethod -Uri "$baseUrl/vocabulary/due" -Method GET -Headers $headers
    Write-Host "Due words count: $($dueWords.Count)"
    if ($dueWords.Count -eq 0) {
        Write-Host "Correct: No words due immediately (scheduled for future)." -ForegroundColor Green
    }
    else {
        Write-Host "Note: Accessing existing due words (if any)."
    }
}
catch {
    Write-Error "Failed to get due words"
}
