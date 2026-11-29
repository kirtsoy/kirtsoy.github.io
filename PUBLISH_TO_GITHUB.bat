@echo off
setlocal
cd /d "%~dp0"
title Publish Kirtsoy Showcase to GitHub Pages

echo ========================================================
echo    PUBLISH KIRTSOY SHOWCASE TO GITHUB PAGES
echo ========================================================
echo.
echo [1/3] Checking changes...
git status -s
echo.
echo [2/3] Committing saved profile, presets and uploads...
git add src/data/myProfile.ts src/data/presets.json public/uploads/
git commit -m "chore(content): update showcase from local admin"
echo.
echo [3/3] Pushing to GitHub (origin/master)...
git push origin master
echo.
echo ========================================================
echo    DONE! https://kirtsoy.github.io will update in ~1 min.
echo ========================================================
pause
