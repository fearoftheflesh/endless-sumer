# Enable Discord feedback

The live site already points to the project's Worker. To set or replace its Discord
webhook on Windows, download and extract [Setup-Discord.zip](https://raw.githubusercontent.com/fearoftheflesh/endless-summer/main/feedback/worker/Setup-Discord.zip)
and double-click `Setup-Discord.cmd`. With Node.js installed, the launcher runs Cloudflare's official Wrangler
secret prompt. Without Node.js, it opens the Cloudflare dashboard and shows the equivalent steps.
Use the Cloudflare account that owns `endless-summer-feedback`. The launcher exits after setup.

For a fresh deployment, run `npx wrangler@4 deploy` in this directory first, then run the launcher.
If your deployed hostname changes, update the public URL in `feedback/config.mjs` on the site branches.
The Discord webhook belongs only in the Worker's `DISCORD_WEBHOOK_URL` secret.

The Worker filters the message before forwarding it. Within one hour, it allows five attempts per
address, then rate-limits. Three flagged messages or twelve total attempts in the same hour
suspend that address for 24 hours. The counters expire automatically. A shared network shares
one limit. Discord receives the category and message. IP addresses and ROMs are never included.
GitHub's own moderation applies to public GitHub issues.
