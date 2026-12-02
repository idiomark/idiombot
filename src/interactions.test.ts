import { beforeEach, describe, expect, it } from 'vitest';
import worker, { type Env } from './index';
import { handleInteraction } from './interactions';
import { COMMAND_NAMES } from './commands';
import { verifyInteraction } from './verify';

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function makeKeys(): Promise<{ priv: CryptoKey; pubHex: string }> {
	const kp = (await crypto.subtle.generateKey(
		{ name: 'Ed25519' },
		true,
		['sign', 'verify'],
	)) as CryptoKeyPair;
	return {
		priv: kp.privateKey,
		pubHex: toHex((await crypto.subtle.exportKey('raw', kp.publicKey)) as ArrayBuffer),
	};
}

let keys: Awaited<ReturnType<typeof makeKeys>>;

beforeEach(async () => {
	keys = await makeKeys();
});

const env: Env = { DISCORD_PUBLIC_KEY: undefined };
beforeEach(() => {
	env.DISCORD_PUBLIC_KEY = keys.pubHex;
});

async function signed(body: string, opts: { dropHeaders?: boolean } = {}): Promise<Request> {
	const ts = String(Math.floor(Date.now() / 1000));
	const headers: Record<string, string> = {};
	if (!opts.dropHeaders) {
		headers['X-Signature-Ed25519'] = toHex(
			await crypto.subtle.sign({ name: 'Ed25519' }, keys.priv, enc.encode(ts + body)),
		);
		headers['X-Signature-Timestamp'] = ts;
	}
	return new Request('https://bot.idiomark.org/api/discord/interactions', {
		method: 'POST',
		headers,
		body,
	});
}

describe('handleInteraction()', () => {
	it('answers PING with {"type":1}', async () => {
		const res = await handleInteraction(await signed(JSON.stringify({ type: 1 })), env);
		expect(res.status).toBe(200);
		await expect(res.json()).resolves.toEqual({ type: 1 });
	});

	it('answers every registered command with a type 4 embed', async () => {
		for (const name of COMMAND_NAMES) {
			const res = await handleInteraction(
				await signed(JSON.stringify({ type: 2, data: { name } })),
				env,
			);
			expect(res.status).toBe(200);
			const payload = (await res.json()) as { type: number; data?: { embeds?: unknown[] } };
			expect(payload.type).toBe(4);
			expect(payload.data?.embeds).toHaveLength(1);
		}
	});

	it('rejects unsigned requests with 401', async () => {
		const res = await handleInteraction(
			await signed(JSON.stringify({ type: 1 }), { dropHeaders: true }),
			env,
		);
		expect(res.status).toBe(401);
	});

	it('rejects a tampered body with 401', async () => {
		const body = JSON.stringify({ type: 1 });
		const request = await signed(body);
		const tampered = new Request(request.url, {
			method: 'POST',
			headers: [...request.headers],
			body: body + 'tamper',
		});
		await expect(verifyInteraction(tampered, body + 'tamper', keys.pubHex)).resolves.toBe(false);
		expect((await handleInteraction(tampered, env)).status).toBe(401);
	});

	it('rejects signed garbage JSON with 400', async () => {
		const res = await handleInteraction(await signed('not json'), env);
		expect(res.status).toBe(400);
	});

	it('rejects an unknown command with 400', async () => {
		const res = await handleInteraction(
			await signed(JSON.stringify({ type: 2, data: { name: 'nope' } })),
			env,
		);
		expect(res.status).toBe(400);
	});

	it('rejects unknown interaction types with 400', async () => {
		const res = await handleInteraction(await signed(JSON.stringify({ type: 9 })), env);
		expect(res.status).toBe(400);
	});
});

describe('worker fetch handler', () => {
	it('routes the interactions POST through verification', async () => {
		const res = await worker.fetch(await signed(JSON.stringify({ type: 1 })), env);
		expect(res.status).toBe(200);
		await expect(res.json()).resolves.toEqual({ type: 1 });
	});

	it('404s other paths and methods', async () => {
		const url = 'https://bot.idiomark.org/other';
		expect((await worker.fetch(new Request(url), env)).status).toBe(404);
		expect(
			(await worker.fetch(new Request('https://bot.idiomark.org/api/discord/interactions'), env))
				.status,
		).toBe(404);
	});
});
