import { describe, expect, it } from 'vitest';
import { COMMANDS, COMMAND_NAMES } from './index';
import { WAX_RED } from './tokens';
import type { CommandResponse, SlashCommand } from './types';

// The registry test above proves every COMMAND_NAMES entry exists; this
// lookup narrows past noUncheckedIndexedAccess for the content tests.
const cmd = (name: string): SlashCommand => COMMANDS[name]!;

// Emoji + symbol ranges that read as emoji in Discord. Arrows (U+2192) and
// plain punctuation are allowed — the rulings ban emoji, not typography.
const EMOJI =
	/[\u{231A}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}]/u;

function visibleText(response: CommandResponse): string {
	const embed = response.data.embeds![0]!;
	const parts = [
		embed.title,
		embed.description ?? '',
		...(embed.fields ?? []).map((f) => `${f.name}\n${f.value}`),
	];
	return parts.join('\n');
}

describe('command registry', () => {
	it('registers exactly the five shipped commands', () => {
		expect([...COMMAND_NAMES].sort()).toEqual(['docs', 'faq', 'idiomark', 'install', 'packages']);
		expect(COMMAND_NAMES).toHaveLength(Object.keys(COMMANDS).length);
		for (const name of COMMAND_NAMES) {
			expect(COMMANDS[name]).toBeDefined();
		}
	});

	it.each([...COMMAND_NAMES])('%s carries a name, description, and response', (name) => {
		const command = cmd(name);
		expect(command.name).toBe(name);
		expect(command.description).toBeTruthy();
		expect(command.description.length).toBeLessThanOrEqual(100); // Discord limit
		expect(command.response.type).toBe(4);
	});

	// Reverse-drift guard: scripts/register.mjs bulk-PUTs registry.json, so a
	// stale entry there would register on Discord and 400 in the Worker.
	it('registry.json names are all known to the Worker registry', async () => {
		const registry = (await import('./registry.json')).default as { name: string }[];
		for (const entry of registry) {
			expect(COMMAND_NAMES).toContain(entry.name);
		}
	});
});

describe('voice rulings (terse, dry, honest)', () => {
	it.each([...COMMAND_NAMES])('%s contains no emoji', (name) => {
		expect(EMOJI.test(visibleText(cmd(name).response))).toBe(false);
	});

	it.each([...COMMAND_NAMES])('%s contains no exclamation marks', (name) => {
		expect(visibleText(cmd(name).response)).not.toContain('!');
		expect(cmd(name).description).not.toContain('!');
	});

	it.each([...COMMAND_NAMES])('%s uses the single wax-seal red accent', (name) => {
		for (const embed of cmd(name).response.data.embeds!) {
			expect(embed.color).toBe(WAX_RED);
		}
	});

	it.each([...COMMAND_NAMES])('%s stays inside the ~2000-char embed budget', (name) => {
		expect(visibleText(cmd(name).response).length).toBeLessThanOrEqual(2000);
	});
});

describe('/idiomark content', () => {
	it('states what it is, why it exists, the core, and the 3-step model', () => {
		const text = visibleText(cmd('idiomark').response);
		expect(text).toMatch(/personality format for AI/);
		expect(text).toMatch(/beige/);
		for (const concept of ['voice', 'patterns', 'domains', 'values', 'knowledge']) {
			expect(text.toLowerCase()).toContain(concept);
		}
		expect(text).toMatch(/Draft-07/);
		expect(text).toMatch(/describe/);
		expect(text).toMatch(/validate/);
		expect(text).toMatch(/apply/);
		expect(text).toContain('https://github.com/idiomark/idiomark');
		expect(text).toContain('https://docs.idiomark.org');
	});
});

describe('/install content', () => {
	it('covers prereqs, CLI, SDK, first run, and extraction minimums', () => {
		const text = visibleText(cmd('install').response);
		expect(text).toMatch(/Node 20/);
		expect(text).toContain('npm install -g @idiomark/cli');
		expect(text).toMatch(/idiomark --version/);
		expect(text).toMatch(/npx @idiomark\/cli/);
		expect(text).toContain('npm install @idiomark/core');
		for (const command of ['validate', 'info', 'serve', 'extract']) {
			expect(text).toContain(command);
		}
		expect(text).toMatch(/500 words/);
		expect(text).toMatch(/2,500 words/);
		expect(text).toMatch(/10,000\+ words/);
	});
});

describe('/packages content', () => {
	it('lists all six packages at 0.1.3 with the 0.1.2 warning', () => {
		const command = cmd('packages');
		const text = visibleText(command.response);
		for (const pkg of ['core', 'sdk', 'cli', 'inference', 'mcp', 'projectors']) {
			expect(text).toContain(`@idiomark/${pkg}`);
		}
		expect(text).toMatch(/0\.1\.3/);
		expect(text).toMatch(/0\.1\.2/);
		// npm descriptions are canonical: one card per package.
		const fields = command.response.data.embeds![0]!.fields!;
		expect(fields).toHaveLength(6);
	});

	it('cards use the npm descriptions verbatim', () => {
		const fields = cmd('packages').response.data.embeds![0]!.fields!;
		const byName: Record<string, string> = Object.fromEntries(fields.map((f) => [f.name, f.value]));
		expect(byName['@idiomark/core']).toContain('Extraction, validation, and inference engine');
		expect(byName['@idiomark/mcp']).toContain('Context7 for personality');
		expect(byName['@idiomark/projectors']).toContain('external systems');
	});
});

describe('/docs content', () => {
	it('maps the nav sections and the v1/v2 meta-versioning split', () => {
		const text = visibleText(cmd('docs').response);
		expect(text).toContain('Getting Started');
		expect(text).toContain('Core Concepts');
		expect(text).toContain('Packages');
		expect(text).toMatch(/v1 is stable/);
		expect(text).toMatch(/ships experimentally alongside/);
		expect(text).toMatch(/meta-versioning/);
		expect(text).toContain('https://docs.idiomark.org');
	});
});

describe('/faq content', () => {
	it('answers privacy exactly, and keeps the model answer name-free', () => {
		const text = visibleText(cmd('faq').response);
		expect(text).toContain("Nowhere you don't specify.");
		expect(text).toContain('rm -rf ~/.idiomark/');
		expect(text).toMatch(/public social/);
		expect(text).toMatch(/prompt engineering/i);
		expect(text).toMatch(/Pre-1\.0/);
		expect(text).toMatch(/English-first/);
		expect(text).toMatch(/Model-agnostic/);
		// Ruling: the docs model table is stale — never name models.
		expect(text).not.toMatch(/GPT|Claude|Llama|Mistral|Gemini/i);
	});
});

describe('response shape', () => {
	it.each([...COMMAND_NAMES])('%s is a single embed with bounded fields', (name) => {
		const embeds = cmd(name).response.data.embeds!;
		expect(embeds).toHaveLength(1);
		const embed = embeds[0]!;
		expect(embed.fields!.length).toBeGreaterThan(0);
		for (const field of embed.fields!) {
			expect(field.name.length).toBeLessThanOrEqual(256);
			expect(field.value.length).toBeLessThanOrEqual(1024);
		}
	});
});
