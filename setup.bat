@echo off
echo ========================================
echo ShoreSquad Project Setup
echo ========================================
echo.

REM Create directories
echo Creating project directories...
if not exist "css" mkdir css
if not exist "js" mkdir js
if not exist ".vscode" mkdir .vscode
echo Directories created!
echo.

REM Move files to correct locations
echo Moving files to correct locations...
if exist "styles.css" move "styles.css" "css\styles.css"
if exist "app.js" move "app.js" "js\app.js"
if exist "settings.json" move "settings.json" ".vscode\settings.json"
echo Files moved!
echo.

REM Initialize git repository
echo Initializing git repository...
git init
git add .
git commit -m "Initial commit: ShoreSquad beach cleanup web app"
echo Git repository initialized!
echo.

echo ========================================
echo Setup Complete! 🌊
echo ========================================
echo.
echo Next steps:
echo 1. Open the project in VS Code
echo 2. Install Live Server extension if not already installed
echo 3. Right-click on index.html and select "Open with Live Server"
echo 4. Start making waves for a cleaner future!
echo.
pause
