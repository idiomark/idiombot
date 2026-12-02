# Security Policy

## Reporting

Report vulnerabilities privately via [GitHub Security Advisories](https://github.com/idiomark/idiombot/security/advisories/new) — do not open a public issue.

The bot serves Discord-signed interaction requests only and makes no external calls. If you find a way to make it do otherwise, that is a security issue.

## Scope

- Ed25519 signature verification on `/api/discord/interactions`
- Secret handling (`DISCORD_TOKEN`, `DISCORD_PUBLIC_KEY`, `DISCORD_APPLICATION_ID`, `DISCORD_GUILD_ID`)
