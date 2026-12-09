/**
 * The Relay deposit the client asks Relay for itself (relay-deposit.ts): Relay's POST /quote/v3,
 * with the caller's Relay credential, checked before anything is bound or signed. The fixture is a
 * real /quote/v3 answer (Polygon -> Base, 40 POL, a throwaway address, 2026-12-09) through Relay's
 * v3.2 router.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import type { Address } from 'viem';
import { requestRelayDeposit } from '../src/utils/relay-deposit.js';
import { bridgeForCallTarget } from '../src/utils/bridge-targets.js';

const REAL = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'relay-quote-v3-polygon-base.json'), 'utf8'));
const USER = '0x0554e05D6A127b23C145e2cC2255277dE4c63020' as Address;
const AMOUNT = 40_000_000_000_000_000_000n;

const answering = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));
const ask = (fetchImpl: typeof fetch, over: Partial<Parameters<typeof requestRelayDeposit>[0]> = {}) =>
  requestRelayDeposit({ user: USER, recipient: USER, fromChainId: 137, toChainId: 8453, amount: AMOUNT, minOut: 1n, apiKey: 'k', fetchImpl, ...over });

describe('requestRelayDeposit', () => {
  it("reads Relay's real /quote/v3 answer: the router call, its request id, at least minOut", async () => {
    const f = answering(REAL);
    const deposit = await ask(f as unknown as typeof fetch);
    expect(deposit).toEqual({ to: REAL.steps[0].data.to, data: REAL.steps[0].data.data.toLowerCase(), value: AMOUNT, requestId: REAL.requestId });
    // Relay's v3.2 router is a known Relay target on Polygon
    expect(bridgeForCallTarget(137, deposit.to)).toBe('relay');
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.relay.link/quote/v3');
    expect(init.headers).toMatchObject({ 'x-api-key': 'k' });
  });

  it('sends an access token as a bearer, never with a key', async () => {
    const f = answering(REAL);
    await ask(f as unknown as typeof fetch, { apiKey: undefined, accessToken: 't' });
    const [, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).toMatchObject({ authorization: 'Bearer t' });
    expect(init.headers).not.toHaveProperty('x-api-key');
  });

  it('refuses the retired /quote shape, another chain, amount or recipient, a token, and less than minOut', async () => {
    const changed = (fn: (b: typeof REAL) => void) => { const b = structuredClone(REAL); fn(b); return b; };
    const cases: Array<[unknown, Partial<Parameters<typeof requestRelayDeposit>[0]>?]> = [
      [changed((b) => { b.steps[0].items = [{ data: b.steps[0].data }]; delete b.steps[0].data; })],
      [changed((b) => { b.steps.push(b.steps[0]); })],
      [changed((b) => { b.steps[0].data.chainId = 1; })],
      [changed((b) => { b.steps[0].data.value = '1'; })],
      [changed((b) => { b.details.recipient = '0x000000000000000000000000000000000000dead'; })],
      [changed((b) => { b.details.currencyOut.currency.address = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'; })],
      [changed((b) => { delete b.requestId; })],
      [REAL, { minOut: BigInt(REAL.details.currencyOut.amount) + 1n }],
    ];
    for (const [body, over] of cases) {
      await expect(ask(answering(body) as unknown as typeof fetch, over)).rejects.toMatchObject({ code: 'UNSAFE_QUOTE' });
    }
  });

  it('without a credential Relay answers 401: refused, naming what is missing', async () => {
    const f = answering({ message: 'Unauthorized: Check API Key or API session', errorCode: 'UNAUTHORIZED_QUOTE' }, 401);
    await expect(ask(f as unknown as typeof fetch, { apiKey: undefined })).rejects.toThrow(/Relay API key or access token/);
  });
});

describe("Relay's routers", () => {
  it('accepts the v3 and v3.2 erc20Router on each deployment only', () => {
    expect(bridgeForCallTarget(137, '0xb92fe925dc43a0ecde6c8b1a2709c170ec4fff4f')).toBe('relay');
    expect(bridgeForCallTarget(137, '0x0729e2a4716d9f7dd17858d5d504426d228697f7')).toBe('relay');
    expect(bridgeForCallTarget(5000, '0x6328ea02d28131e58b28e55c6258258a30d90e05')).toBe('relay');
    expect(bridgeForCallTarget(5000, '0x0729e2a4716d9f7dd17858d5d504426d228697f7')).toBeNull();
    expect(bridgeForCallTarget(137, '0x6328ea02d28131e58b28e55c6258258a30d90e05')).toBeNull();
  });
});
