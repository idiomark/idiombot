import { describe, expect, it } from 'vitest';
import { verifyInteraction } from './verify';

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function makeKeypair(): Promise<{ priv: CryptoKey; pubHex: string }> {
	const kp = (await crypto.subtle.generateKey(
		{ name: 'Ed25519' },
		true,
		['sign', 'verify'],
	)) as CryptoKeyPair;
	const raw = (await crypto.subtle.exportKey('raw', kp.publicKey)) as ArrayBuffer;
	return { priv: kp.privateKey, pubHex: toHex(raw) };
}

async function signedRequest(
	body: string,
	keys: { priv: CryptoKey; pubHex: string },
	opts: { tamper?: boolean; dropHeaders?: boolean; ts?: string } = {},
): Promise<Request> {
	const ts = opts.ts ?? '1733000000';
	const headers: Record<string, string> = {};
	if (!opts.dropHeaders) {
		const sig = await crypto.subtle.sign({ name: 'Ed25519' }, keys.priv, enc.encode(ts + body));
		headers['X-Signature-Ed25519'] = opts.tamper ? 'ff'.repeat(64) : toHex(sig);
		headers['X-Signature-Timestamp'] = ts;
	}
	return new Request('https://bot.idiomark.org/api/discord/interactions', {
		method: 'POST',
		headers,
		body,
	});
}

const PING = JSON.stringify({ type: 1 });

describe('verifyInteraction()', () => {
	it('accepts a correctly signed request', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys);
		await expect(verifyInteraction(req, PING, keys.pubHex)).resolves.toBe(true);
	});

	it('accepts a stale timestamp signed over that same timestamp', async () => {
		// Policy: no wall-clock staleness window. The timestamp is bound into
		// the signature, so an old but correctly signed request verifies.
		const keys = await makeKeypair();
		const staleTs = '1000000000'; // 2001
		const req = await signedRequest(PING, keys, { ts: staleTs });
		await expect(verifyInteraction(req, PING, keys.pubHex)).resolves.toBe(true);
	});

	it('rejects a tampered body', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys);
		await expect(verifyInteraction(req, PING + ' ', keys.pubHex)).resolves.toBe(false);
	});

	it('rejects a wrong signature', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys, { tamper: true });
		await expect(verifyInteraction(req, PING, keys.pubHex)).resolves.toBe(false);
	});

	it('rejects a signature over a different timestamp', async () => {
		// The original sig was made over ts=1733000000; swapping the header
		// breaks the signature (the timestamp is part of the signed message).
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys);
		const tamperedTs = new Request(req.url, {
			method: 'POST',
			headers: {
				'X-Signature-Ed25519': req.headers.get('X-Signature-Ed25519')!,
				'X-Signature-Timestamp': '1733000001',
			},
			body: PING,
		});
		await expect(verifyInteraction(tamperedTs, PING, keys.pubHex)).resolves.toBe(false);
	});

	it('rejects missing headers', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys, { dropHeaders: true });
		await expect(verifyInteraction(req, PING, keys.pubHex)).resolves.toBe(false);
	});

	it('rejects when the env key is unset', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys);
		await expect(verifyInteraction(req, PING, undefined)).resolves.toBe(false);
	});

	it('rejects malformed hex signatures and keys', async () => {
		const keys = await makeKeypair();
		const req = await signedRequest(PING, keys);
		const bad = new Request(req.url, {
			method: 'POST',
			headers: { 'X-Signature-Ed25519': 'zz', 'X-Signature-Timestamp': '1' },
			body: PING,
		});
		await expect(verifyInteraction(bad, PING, keys.pubHex)).resolves.toBe(false);
		await expect(verifyInteraction(req, PING, 'deadbeef')).resolves.toBe(false);
	});
});
