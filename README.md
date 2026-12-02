# .idiombot

Discord bot for the idiomark community. Slash commands about the .idiomark personality format. Zero-process Cloudflare Worker.

Five guild-scoped static slash commands — `/idiomark`, `/install`, `/packages`, `/docs`, `/faq` — served from a single Ed25519-verified `/api/discord/interactions` route. No processes, no database, no external calls per invoke.

## Setup (Jordan only)

1. Create the Discord app **`.idiombot`** in the [developer portal](https://discord.com/developers/applications) — capture the token, public key, and application ID.
2. OAuth-invite the bot to the target guild with the `applications.commands` scope.
3. Set repo secrets: `DISCORD_TOKEN`, `DISCORD_PUBLIC_KEY`, `DISCORD_APPLICATION_ID`, `DISCORD_GUILD_ID`, `CLOUDFLARE_API_TOKEN`.

## Development

```sh
npm ci
npm test
```
