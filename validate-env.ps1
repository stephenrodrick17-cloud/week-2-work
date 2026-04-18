# 🔍 ResumeForge Environment Validation Script (Windows)
# Run with: .\validate-env.ps1

Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🔍 ResumeForge Environment Variables Validation" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$backendEnv = "backend\.env"
$frontendEnv = "frontend\.env"

# Check backend .env
Write-Host "📋 Checking Backend Environment Variables..." -ForegroundColor Yellow
if (-not (Test-Path $backendEnv)) {
  Write-Host "❌ $backendEnv file not found" -ForegroundColor Red
  exit 1
}

$requiredVars = @(
  "MONGODB_URI",
  "JWT_SECRET",
  "ANTHROPIC_API_KEY",
  "GEMINI_API_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET"
)

$missing = 0
$backendContent = Get-Content $backendEnv -Raw

foreach ($var in $requiredVars) {
  if ($backendContent -match "^$var=") {
    $value = ($backendContent | Select-String "^$var=(.+)$").Matches[0].Groups[1].Value
    if ([string]::IsNullOrWhiteSpace($value) -or $value -match "placeholder|YOUR_") {
      Write-Host "⚠️  $var - Not configured" -ForegroundColor Yellow
      $missing++
    } else {
      Write-Host "✅ $var - Configured" -ForegroundColor Green
    }
  } else {
    Write-Host "❌ $var - Missing from .env" -ForegroundColor Red
    $missing++
  }
}

Write-Host ""
Write-Host "📋 Checking Frontend Environment Variables..." -ForegroundColor Yellow
if (-not (Test-Path $frontendEnv)) {
  Write-Host "❌ $frontendEnv file not found" -ForegroundColor Red
  exit 1
}

$frontendVars = @(
  "VITE_API_URL",
  "VITE_STRIPE_PUBLIC_KEY"
)

$frontendContent = Get-Content $frontendEnv -Raw

foreach ($var in $frontendVars) {
  if ($frontendContent -match "^$var=") {
    $value = ($frontendContent | Select-String "^$var=(.+)$").Matches[0].Groups[1].Value
    if ([string]::IsNullOrWhiteSpace($value) -or $value -match "placeholder|YOUR_") {
      Write-Host "⚠️  $var - Not configured" -ForegroundColor Yellow
      $missing++
    } else {
      Write-Host "✅ $var - Configured" -ForegroundColor Green
    }
  } else {
    Write-Host "❌ $var - Missing from .env" -ForegroundColor Red
    $missing++
  }
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
if ($missing -eq 0) {
  Write-Host "✅ All environment variables are properly configured!" -ForegroundColor Green
  Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
  exit 0
} else {
  Write-Host "❌ $missing environment variables are not configured" -ForegroundColor Red
  Write-Host ""
  Write-Host "Please follow the setup guide: SETUP.md" -ForegroundColor Yellow
  Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
  exit 1
}
