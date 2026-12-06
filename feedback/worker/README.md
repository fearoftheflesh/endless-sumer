# Enable Discord feedback

The site initially opens a prefilled, public GitHub issue for the player to review.
To receive private submissions in Discord, deploy this directory to your Cloudflare account.

1. In Discord, replace the previously shared webhook with a new one for the desired channel.
2. From this directory, run `npx wrangler@4 login` and `npx wrangler@4 deploy`.
3. Run `npx wrangler@4 secret put DISCORD_WEBHOOK_URL`. Paste the replacement URL at the secret prompt.
4. Set `feedbackEndpoint` in the site's `feedback/config.mjs` to your deployed HTTPS Worker URL followed by `/feedback`. Publish that change to GitHub Pages.

The Worker filters the message before forwarding it. Within one hour, it allows five attempts per
address, then rate-limits. Three flagged messages or twelve total attempts in the same hour
suspend that address for 24 hours. The counters expire automatically. A shared network shares
one limit. Discord receives the category and message. IP addresses and ROMs are never included.
GitHub's own moderation applies to public GitHub issues.
