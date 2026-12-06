@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Endless Summer - Discord feedback setup
echo Connect the existing endless-summer-feedback Worker to Discord.
echo Paste your Discord webhook only when Cloudflare asks for the secret.
echo.
where npx.cmd >nul 2>nul
if errorlevel 1 goto dashboard

rem Work outside any project so Wrangler cannot pick up unrelated config.
set "setupDir=%TEMP%\endless-summer-setup-%RANDOM%-%RANDOM%"
mkdir "%setupDir%" 2>nul
if errorlevel 1 goto folderError
pushd "%setupDir%"
if errorlevel 1 goto folderError
echo {"name":"endless-summer-feedback"}>wrangler.json
echo If prompted, sign in to the Cloudflare account that owns your Worker.
echo If Wrangler says the Worker does not exist, cancel and check the account.
call npx.cmd --yes wrangler@4 secret put DISCORD_WEBHOOK_URL --config wrangler.json
set "result=%errorlevel%"
popd
rmdir /s /q "%setupDir%"
if not "%result%"=="0" goto failed
echo.
echo Cloudflare accepted the webhook. Submit feedback on the site to test delivery.
pause
exit /b 0

:dashboard
echo Opening Cloudflare. Select endless-summer-feedback, then Settings.
echo Under Variables and Secrets, add or edit DISCORD_WEBHOOK_URL as a Secret.
echo Paste the webhook URL as its value and click Deploy.
start "" "https://dash.cloudflare.com/?to=/:account/workers-and-pages"
pause
exit /b 0

:folderError
echo Could not open a temporary setup folder.
:failed
echo Setup did not finish. See the message above.
pause
exit /b 1
