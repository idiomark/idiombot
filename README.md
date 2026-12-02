# .idiombot

Discord bot for the idiomark community. Slash commands about the .idiomark personality format. Zero-process Cloudflare Worker.

Five guild-scoped static slash commands — `/idiomark`, `/install`, `/packages`, `/docs`, `/faq` — served from a single Ed25519-verified `/api/discord/interactions` route. No processes, no database, no external calls per invoke.

## Setup (Jordan only)

1. Create the Discord app **`.idiombot`** in the [developer portal](https://discord.com/developers/applications) — capture the token, public key, and application ID.
2. OAuth-invite the bot to the target guild with the `applications.commands` scope.
3. Set repo secrets (exactly what `deploy.yml` and `scripts/register.mjs` consume):

| Secret | Consumed by |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | deploy.yml — Workers Scripts:Edit |
| `CLOUDFLARE_ACCOUNT_ID` | deploy.yml — account that owns the Worker |
| `DISCORD_TOKEN` | register.mjs — bot token |
| `DISCORD_PUBLIC_KEY` | Worker env — interaction signature verify |
| `DISCORD_APPLICATION_ID` | register.mjs — app id |
| `DISCORD_GUILD_ID` | register.mjs — target guild |

`DISCORD_PUBLIC_KEY` is set on the Worker via `wrangler secret put` (or the dashboard), not the repo — it is read as an env binding at runtime.

## Deploy

Push to `main` — the `Deploy` workflow runs `npx wrangler deploy` with the vendored wrangler devDependency.

## Register commands

```sh
DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... DISCORD_TOKEN=... npm run register
```

Bulk-PUT overwrites the guild's command set from `src/commands/registry.json`, so it is idempotent.

## Smoke checklist (after deploy + register)

1. `curl -X POST https://idiombot.<subdomain>.workers.dev/api/discord/interactions` with a signed PING returns `{"type":1}`.
2. `/idiomark` in the guild returns the format explainer embed.
3. All five commands appear in the guild slash-command picker.

## Development

```sh
npm ci
npm test
```
