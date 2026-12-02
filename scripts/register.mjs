/**
 * Guild-scoped slash-command registration for .idiombot — bulk-PUT overwrite.
 *
 * Single source of truth: src/commands/registry.json (the same file the
 * Worker reads via commandMeta()). Re-running replaces the guild's command
 * set wholesale, so it is idempotent. Never registers anything global.
 *
 * Required environment:
 *   DISCORD_APPLICATION_ID  — the .idiombot application id
 *   DISCORD_GUILD_ID        — the target guild
 *   DISCORD_TOKEN           — bot token (Authorization: Bot ...)
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://discord.com/api/v10';
const REQUIRED_ENV = ['DISCORD_APPLICATION_ID', 'DISCORD_GUILD_ID', 'DISCORD_TOKEN'];

const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length > 0) {
	console.error(`Missing required env: ${missing.join(', ')}`);
	console.error('Set DISCORD_APPLICATION_ID, DISCORD_GUILD_ID, and DISCORD_TOKEN, then re-run.');
	process.exit(1);
}

const registryPath = fileURLToPath(new URL('../src/commands/registry.json', import.meta.url));
const commands = JSON.parse(readFileSync(registryPath, 'utf8'));

const url = `${API}/applications/${process.env.DISCORD_APPLICATION_ID}/guilds/${process.env.DISCORD_GUILD_ID}/commands`;
const res = await fetch(url, {
	method: 'PUT',
	headers: {
		Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
		'Content-Type': 'application/json',
	},
	body: JSON.stringify(commands),
});

if (!res.ok) {
	console.error(`Registration failed: HTTP ${res.status}`);
	console.error(await res.text());
	process.exit(1);
}

const registered = await res.json();
for (const cmd of registered) {
	console.log(`${cmd.name} -> ${cmd.id}`);
}
console.log(`Registered ${registered.length} guild-scoped command(s).`);
