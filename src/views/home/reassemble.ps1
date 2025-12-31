# Reassemble Script for Contest Submission
# Run this to merge all modules back into a single index.tsx file

Write-Host "Reassembling index.tsx for contest submission..." -ForegroundColor Cyan

$srcPath = "d:\OwnWork\AFM\scrolly\syndicate-inc\src\views\home"
$outputPath = "$srcPath\index.tsx.contest"
$backupPath = "$srcPath\index.tsx.backup"

# Backup current modular index.tsx
if (Test-Path "$srcPath\index.tsx") {
    Copy-Item "$srcPath\index.tsx" $backupPath -Force
    Write-Host "Backed up index.tsx to index.tsx.backup" -ForegroundColor Yellow
}

# Read the current index.tsx
$indexContent = Get-Content "$srcPath\index.tsx" -Raw

# Read the ventures data
$venturesContent = Get-Content "$srcPath\data\ventures.ts" -Raw

# Extract just the VENTURE_DATA array from ventures.ts (between the markers)
$venturesMatch = [regex]::Match($venturesContent, '(?s)export const VENTURE_DATA.*?];')
$venturesArray = $venturesMatch.Value -replace 'export const ', 'const '

# Remove the import statement for VENTURE_DATA and replace with inline array
$contestContent = $indexContent -replace "// Module imports for development - will be inlined for contest submission\r?\nimport \{ VENTURE_DATA \} from '\./data/ventures';\r?\n", ""

# Find the line with sprite sheet comment and insert VENTURE_DATA after it
$contestContent = $contestContent -replace "(// Sprite sheet: /img/business-sprites\.png \(4 cols x 3 rows\)\r?\n)", "`$1$venturesArray`n`n"

# Write the contest-ready file
$contestContent | Out-File $outputPath -Encoding UTF8

Write-Host ""
Write-Host "Contest-ready file created: $outputPath" -ForegroundColor Green
Write-Host ""
Write-Host "To submit:" -ForegroundColor Cyan
Write-Host "1. Rename index.tsx to index.tsx.modular"
Write-Host "2. Rename index.tsx.contest to index.tsx"
Write-Host "3. Run 'npx tsc --noEmit' to verify"
Write-Host ""
Write-Host "To return to modular development:"
Write-Host "1. Rename index.tsx to index.tsx.contest"
Write-Host "2. Rename index.tsx.modular to index.tsx"
