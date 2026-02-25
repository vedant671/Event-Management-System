
$envFile = "c:\mini_project\event-management-frontend\.env"

Write-Host "=== Event Management System Setup ===" -ForegroundColor Cyan
Write-Host "Please enter your Firebase Configuration details." -ForegroundColor Yellow
Write-Host "You can find these in Project Settings > General > Your apps" -ForegroundColor Gray

$apiKey = Read-Host "Enter apiKey"
$authDomain = Read-Host "Enter authDomain"
$projectId = Read-Host "Enter projectId"
$storageBucket = Read-Host "Enter storageBucket"
$messagingSenderId = Read-Host "Enter messagingSenderId"
$appId = Read-Host "Enter appId"

$content = @"
# Firebase Configuration (REQUIRED)
VITE_FIREBASE_API_KEY=$apiKey
VITE_FIREBASE_AUTH_DOMAIN=$authDomain
VITE_FIREBASE_PROJECT_ID=$projectId
VITE_FIREBASE_STORAGE_BUCKET=$storageBucket
VITE_FIREBASE_MESSAGING_SENDER_ID=$messagingSenderId
VITE_FIREBASE_APP_ID=$appId

# Backend API URL (NestJS)
VITE_API_URL=http://localhost:3000/api/v1
"@

Set-Content -Path $envFile -Value $content
Write-Host "Configuration saved to $envFile" -ForegroundColor Green
Write-Host "Please restart your frontend terminal now!" -ForegroundColor Cyan
