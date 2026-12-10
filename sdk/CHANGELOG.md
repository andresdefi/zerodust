# Changelog

All notable changes to the @zerodust/sdk package will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.6.1] - 2026-12-10

### Changed

- **`relayApiUrl` of your own keeps Relay routes on.** Point it at an endpoint that forwards
  `POST /quote/v3` to Relay with your Relay credential (a proxy, for a browser that cannot hold a
  key): the agent then asks it for Relay deposits and does not send `relay=off`. Relay's answer is
  checked exactly as before.

## [0.6.0] - 2026-12-09

### Changed

- **Relay deposits come from `POST /quote/v3`.** Relay retires `POST /quote` on 2027-02-23 (rate
  limits cut from 2027-01-09). `/quote/v3` answers with flat steps (the transaction in
  `steps[0].data`, the request id at the top level); the retired shape is refused.
- **Relay needs a credential.** `/quote/v3` refuses calls without a Relay API key or access token.
  New `ZeroDustAgentConfig.relayApiKey` (sent as `x-api-key`) and `relayAccessToken` (sent as
  `Authorization: Bearer`); `requestRelayDeposit` takes `apiKey` / `accessToken`. **Without
  either, the agent asks for quotes with `relay=off`** and gets routes through the other bridges.
  A Relay answer of `UNAUTHORIZED_QUOTE` is refused with a message naming the missing credential.

### Added

- `QuoteRequest.relay: 'off'` (`getQuote`): never route through Relay.
- Relay's v3.2 `erc20Router` as a known Relay target: `0x0729e2a4716d9f7dd17858d5d504426d228697f7`
  (standard deployment) and `0x6328ea02d28131e58b28e55c6258258a30d90e05` (Mantle, Linea), as
  listed in Relay's `/chains`. Relay quotes it for routes that swap the gas token first (e.g.
  POL -> ETH); 0.5.27 refused those routes.

## [0.5.27] - 2026-11-01

### Changed

- Published from GitHub Actions through npm's trusted publishing, with a provenance statement.
  `repository.directory` now points to `sdk/`. No code change.

## [0.5.26] - 2026-11-01

### Removed

- **Lisk (1135).** The chain closed on 2026-10-31 (its last day for withdrawals); the API stopped
  serving it then. Gone from `DEFAULT_RPC_URLS`, the Relay origin list, `ZERODUST_MAINNET_CHAIN_IDS`,
  `NATIVE_EXITS` and the OP Stack L1 fee list.

## [0.5.25] - 2026-10-25

### Removed

- **Superseed (5330).** The chain closed on 2026-10-17 and its RPC no longer resolves; the API
  stopped serving it then. Gone from `DEFAULT_RPC_URLS`, the Relay origin list,
  `ZERODUST_MAINNET_CHAIN_IDS` and the OP Stack L1 fee list.

## [0.5.24] - 2026-10-19

### Fixed

- **Kaia (8217) through Gas.zip.** Kaia left `GASZIP_SOURCE_DENYLIST`: it was listed on
  2026-10-07 as a chain Gas.zip delivers into but pays nothing out of, yet Gas.zip's records show
  Kaia deposits through its forwarder paid out on Ethereum (2026-10-12), and it quotes Kaia to
  Arbitrum and Optimism. Its forwarder is an allowed call target on Kaia again, so a sweep out of
  Kaia passes `verifySweepQuote` instead of stopping with `UNSAFE_QUOTE`.

## [0.5.23] - 2026-10-14

### Added

- **Codex (81224) and Metal L2 (1750).** OP Stack like RISE: the ZeroDust contract is deployed on
  both (`ZERODUST_MAINNET_CHAIN_IDS`), with default RPCs and OP Stack L1 fee pricing. Besides
  same-chain sweeps each has its own bridge to Ethereum (`NATIVE_EXITS`, `bridge: 'native'`,
  L2StandardBridge.bridgeETHTo); the ETH is claimed on Ethereum about a week later. Gas.zip does
  not serve them, so its forwarder is never an allowed call target there.

## [0.5.22] - 2026-10-14

### Added

- **Reya (1729), HPP (190415) and RISE (4153).** The ZeroDust contract is deployed on all three
  (`ZERODUST_MAINNET_CHAIN_IDS`), with default RPCs and L1 fee pricing (Reya and HPP charge it as
  gas units, RISE has the OP Stack oracle). No bridge takes ETH out of them, so besides same-chain
  sweeps each has its own bridge to Ethereum (`NATIVE_EXITS`, `bridge: 'native'`): Reya and HPP
  through ArbSys.withdrawEth, RISE through L2StandardBridge.bridgeETHTo. The ETH is claimed on
  Ethereum about a week later.

## [0.5.21] - 2026-10-14

### Changed

- **0G to BNB Chain or Ethereum.** `OFT_ROUTES[chainId]` is now `{ adapter, routes }` with one
  entry per destination (BNB Chain first, the cheaper), and `oftRoute(from, to)` finds a pair.
  0G's adapter also sends to the 0G token on Ethereum (endpoint 30101); the guard checks the
  endpoint of the requested destination. `deliveredToken(16661, 1)` names it.

## [0.5.20] - 2026-10-14

### Added

- **0G leaves as the 0G token on BNB Chain** (token delivery). 0G's official LayerZero v2 route:
  its native OFT adapter on 0G (`0x4B948d64…b3eE`, pinned as `OFT_ROUTES`) sends native 0G to the
  official 0G token at the same address on BNB Chain, 1:1. `deliveredToken(16661, 56)` names it.
  The guard accepts only endpoint 30102, the requested recipient, the whole amount required to
  arrive (`minAmountLD = amountLD`), nothing run on arrival, the fee refund to ZeroDust (never the
  wallet), a fee within LayerZero's own quote plus a 5% margin, and fee + amount equal to the
  routed value exactly (the adapter reverts on anything else).

## [0.5.19] - 2026-10-13

### Added

- **X Layer's own bridge.** `bridge: 'native'` from X Layer (196) quotes the AggLayer bridge's
  `bridgeAsset` of the gas token to Ethereum. The guard accepts it only to network 0, of the gas
  token (address(0)), without a permit, paying the requested recipient, for exactly the routed
  amount. OKB is claimed on Ethereum as the OKB ERC-20 once X Layer's exit root reaches it (about
  every 15 minutes).

## [0.5.18] - 2026-10-12

### Added

- **Fraxtal's own bridge.** `bridge: 'native'` from Fraxtal (252) quotes
  `L2ToL1MessagePasser.initiateWithdrawal` to Ethereum, where the recipient proves and,
  7 days later, claims it; the portal pays FRAX out as FXS (the quote's `receiveToken`).
  `verifySweepQuote` checks the recipient, the 200,000 gas and that no data rides along
  (the portal would call the recipient with it).

## [0.5.17] - 2026-10-12

### Added

- **Taiko's own bridge.** `bridge: 'native'` from Taiko (167000) quotes Taiko's
  Bridge.sendMessage to Ethereum, which Taiko's relayer delivers for a fee (about an
  hour; nothing to claim). `verifySweepQuote` checks the message: the requested
  recipient pays and owns it on Ethereum (an unused fee is refunded to them), the
  signer owns it on Taiko, no call, the relayer's gas limit, a fee of at most 0.003 ETH,
  and value plus fee exactly the routed amount.

## [0.5.16] - 2026-10-12

### Security

- **A chain's own bridge only when asked for.** The quote check accepted a route through
  a chain's own bridge whenever the API returned one, so a quote to Ethereum could swap a
  fast bridge for a withdrawal that waits days for a claim. `verifySweepQuote` now takes
  the requested `bridge` and refuses an own-bridge route that was not asked for, and any
  other route (or a same-chain transfer) when it was; `ZeroDustAgent.sweep` passes it.

## [0.5.15] - 2026-10-12

### Added

- **Ask for a chain's own bridge.** `getQuote` and `ZeroDustAgent.sweep` take
  `bridge: 'native'`, which quotes the source chain's own bridge to its parent
  (`NATIVE_EXITS`) instead of the best third-party bridge. The funds arrive 1:1 only
  after the recipient proves (OP stack) and claims the withdrawal on the parent chain,
  days later. Any other `bridge` value is refused before a request is sent.

## [0.5.14] - 2026-10-10

### Added

- **Arbitrum Nova's own bridge.** `NATIVE_EXITS` now includes Arbitrum Nova toward
  Ethereum through the ArbSys precompile (`withdrawEth`); the intent guard refuses it
  unless the withdrawal names the requested recipient.

## [0.5.13] - 2026-10-10

### Added

- **A chain's own bridge as a route.** ZeroDust can sweep a sponsored chain to exactly
  0 into its own bridge to Ethereum (the API's `bridge=native`; the user proves and
  claims on Ethereum later). The intent guard knows these bridges (`NATIVE_EXITS`;
  first: Lisk's L2StandardBridge, only toward Ethereum) and refuses the route unless
  its `bridgeETHTo` names the requested recipient. Before this, the SDK refused such a
  quote as an unknown call target. Tested with real funds on Lisk (exactly 0, 2026-10-10).

## [0.5.12] - 2026-10-08

### Fixed

- **0.5.11 refused its own restore.** `submitSweep` still required the closing
  authorization to delegate to address(0), so a sweep of a MetaMask smart account
  failed with `INVALID_REQUEST` before reaching the API (plain wallets were not
  affected). It now also accepts the delegates in `RESTORABLE_DELEGATES`. A test now
  sweeps a MetaMask smart account through submission, not only a dry run.

## [0.5.11] - 2026-10-08

### Changed

- **A sweep no longer undoes MetaMask's smart-account upgrade.** The closing
  authorization (delegation nonce + 1) used to delegate every wallet to address(0).
  A wallet already delegated to MetaMask's EIP7702StatelessDeleGator
  (`0x63c0c19a282a1b52b07dd5a65b58948a07dae32b`) now goes back to it instead, so
  its owner does not pay gas to upgrade again. Any other delegation, including an
  unknown one that may be a drainer's, still ends at address(0). The agent reads the
  wallet's code on the source chain before signing. New exports:
  `RESTORABLE_DELEGATES`, `closingDelegateFor(code)`. The API accepts the restore
  only when the wallet is delegated to that delegate at submission.

## [0.5.10] - 2026-10-08

### Added

- **Stargate native-ETH pools as a route.** Stargate V2's StargatePoolNative on
  Ethereum, Optimism, Unichain, Manta, Soneium, Base, Arbitrum, Hemi, Linea, Doma and
  Scroll (and Lightlink as a destination) are pinned call targets. The quote check
  decodes `send`: the destination's endpoint id, the requested recipient, taxi mode
  with nothing run on arrival, a minimum delivery, and the fee refund to ZeroDust
  (a refund to the wallet would break exact zero). It reads the LayerZero fee from
  the pool itself (new `ethCall` in the check context; ZeroDustAgent supplies it)
  and refuses a route that keeps more of the value than that fee plus 5%
  (refunded to ZeroDust, never the wallet) and the rounding.

## [0.5.9] - 2026-10-07

### Added

- **Intuition -> TRUST on Base (token delivery).** Caldera's Metalayer spoke on
  Intuition is a pinned call target; it uses Hyperlane's
  `transferRemote(destination, recipient, amount)`, so the quote check decodes
  it like the MITO route (Base domain, the requested recipient, an amount that
  fits the routed value). `deliveredToken(1155, 8453)` returns TRUST, so a UI
  can say the user receives the token, not gas.
- Default RPCs for Kaia, 0G, Arbitrum Nova and Intuition.

### Fixed

- `ZERODUST_MAINNET_CHAIN_IDS` lists Kaia, 0G, Arbitrum Nova and Intuition; Gas.zip
  is never an allowed call target on them (it takes nothing out).

## [0.5.8] - 2026-10-07

### Fixed

- **Arbitrum Nova's L1 cost is allowed in the fee ceiling.** Nova charges the
  L1 cost as gas units (~6M for a sweep tx), which the API now charges in
  `extraFeeWei`; the ceiling prices it from Nova's NodeInterface, as it reads
  the OP, Scroll and Mantle oracles. Without it every Nova sweep was refused
  with `UNSAFE_QUOTE`.

## [0.5.7] - 2026-10-07

### Security

- **The Relay amount is computed locally.** The agent asked Relay for the API's
  `bridge.inputAmount`; it now computes what the contract will route (the balance
  it reads itself less the signed `maxTotalFeeWei`) and refuses a quote whose
  `inputAmount` differs, before asking Relay for anything.

## [0.5.6] - 2026-10-07

### Security

- **Relay routes: the deposit now comes from Relay to the agent.** Relay keeps a
  request's recipient on its own servers and the deposit calldata only carries an
  id, so a Relay route served by the API could not be checked before signing.
  For any route that calls a Relay contract (known by the contract, not the API's
  label), `ZeroDustAgent` now asks Relay for the deposit itself (the destination
  it set, refunds to the wallet, exactly `bridge.inputAmount`), checks Relay's
  answer (one transaction on the source chain for that amount, that recipient,
  native gas out, at least `estimatedReceive`), binds it with the new
  `bindRelayRoute()` (`POST /quote/:quoteId/relay-route`, using the quote's
  one-time `relayRouteToken`) and signs only that deposit. Relay routes now
  count as verified for `requireVerifiedRoute`. New option `relayApiUrl`;
  `requestRelayDeposit()` is exported. Needs network access to api.relay.link.
- **Native gas only: Across must be a plain ETH deposit.** Across swap routes
  (a source swap, or a destination message) are refused: Across settles a failed
  or partial swap in USDC/USDT/WETH instead of native gas. For an Across route
  the agent also reads the destination's code and refuses a contract recipient
  (Across pays a contract WETH, not ETH). The API stopped offering these routes
  on 2026-10-06.

### Added

- `QuoteResponse.bridge` and `QuoteResponse.relayRouteToken`.

## [0.5.5] - 2026-10-05

### Fixed

- **Rollup sweeps refused as "fee reserve exceeds the limit"** where L2 gas is
  nearly free and the L1 data fee is most of the cost (Scroll, Zora; any
  OP-stack chain when L1 is busy). The fee ceiling now adds an L1 data fee
  allowance that `ZeroDustAgent` reads from the chain's own oracle
  (`l1FeeAllowanceWei`: 2 KB of incompressible bytes, doubled), so the bound
  still never comes from the API. `verifySweepQuote` takes it as `l1FeeWei`.

## [0.5.4] - 2026-10-05

### Changed

- **`revokeAuthorization` is required** in `submitSweep` (and by the API since
  2026-10-05). It must delegate to address(0) on the sweep's chain with nonce =
  delegation nonce + 1; the client refuses anything else before sending. Without
  it a wallet stayed delegated to the ZeroDust contract after its sweep. The
  revoke's gas was always in the quoted fee. `ZeroDustAgent` already signed it,
  so agent users are unaffected.

## [0.5.3] - 2026-10-03

### Added

- **Endurance (648), token delivery through Fusionist's bridge.** ACE leaves as
  the ACE token on BNB Chain, and only to the sending wallet: the bridge call
  (`requestFromUser`) has no recipient. Its bridge is an allowed call target on
  Endurance; the quote check requires the destination to be the signer, BNB
  Chain, and an amount that fits in the routed value. `ENDURANCE_ROUTE` and
  `deliversOnlyToSender(fromChainId, toChainId)` let a UI say so; `deliveredToken`
  covers ACE. Default RPC for Endurance; Gas.zip is never a target there.

## [0.5.2] - 2026-10-03

### Added

- **Token delivery (Hyperlane warp routes).** Mitosis (124816) is a ZeroDust
  chain; its native MITO leaves only through Hyperlane's MITO warp route, which
  mints MITO as an ERC-20 on BNB Chain. The router is an allowed call target on
  Mitosis, and the quote check decodes `transferRemote` and requires the BNB
  Chain domain, the requested recipient and an amount that fits in the routed
  value. `deliveredToken(fromChainId, toChainId)` and `HYPERLANE_ROUTES` tell a
  UI the user receives that token, not gas; quotes carry `receiveToken`.
- Default RPC for Mitosis. Gas.zip is never an allowed target there.

## [0.5.1] - 2026-10-02

### Added

- Doma (97477): a ZeroDust chain since 2026-10-02. Relay's depository is an
  allowed call target there (Gas.zip does not serve Doma), and the agent has a
  default RPC for it.

## [0.5.0] - 2026-10-01

### Fixed

- **`ZeroDustAgent` works on every chain the API serves.** It shipped default
  RPCs for only 25 of the 45 chains, so sweeping any of the other 20 failed
  unless the caller passed `rpcUrls`. Every API chain now has a default
  (exported as `DEFAULT_RPC_URLS`); `rpcUrls` still overrides per chain.
- **HTTP errors get accurate codes.** A 404 used to surface as a retryable
  `INTERNAL_ERROR` and a 429 was not retried. New codes `NOT_FOUND`,
  `RATE_LIMITED` (retryable), `INVALID_REQUEST` and `UNAUTHORIZED` are mapped
  from the status when the API sends no code (`codeForStatus`).

### Added

- The client retries a 429 on any request, waiting for `Retry-After` (capped at
  30 seconds) or backing off, and retries 502/503/504 on GET requests.
- `waitForSweep()` keeps polling through retryable errors until its timeout.

### Changed

- `getChain()` for an unknown chain throws `NOT_FOUND` (it was documented as
  `ChainNotSupportedError` but threw `INTERNAL_ERROR`). Code that matched on
  `INTERNAL_ERROR` for a 404 or 429 should match the new codes.

## [0.4.0] - 2026-09-30

### Security

The agent no longer trusts the ZeroDust API with what it signs. Before, it
signed whatever EIP-712 domain, types and message `POST /authorization`
returned and delegated the account to whatever `contractAddress` it named, so a
compromised or impersonated API could have taken the whole balance.

- **Delegation target is hardcoded.** The EIP-7702 delegation is signed only
  for the ZeroDust contract `0x3732398281d0606aCB7EC1D490dFB0591BE4c4f2`; an
  API response naming anything else is refused. The signed delegation and
  revoke are checked (target, chain, nonce) before they leave the SDK.
- **Typed data is built locally.** The SweepIntent is built from a hardcoded
  domain (`ZeroDust`, `3`, the source chain, `verifyingContract` = the signer)
  and the contract's exact type. The API's typed data is compared, never signed.
- **The signed intent must match the request.** `user` is the signer; the
  destination and destination chain are the ones asked for; same-chain is a
  plain transfer (mode 0, no call target, empty route); cross-chain is a bridge
  call (mode 1) to a contract in a per-chain allowlist of Gas.zip, Relay and
  Across deposit contracts. Gas.zip route calldata is rebuilt from Gas.zip's own
  chain map and must hash to the signed `routeHash`, which binds the recipient.
  If the API returns `intent.callData`, its hash must match, Across deposits
  are decoded (recipient, depositor, destination chain) and a Relay deposit
  must credit the signer.
- **Fee, gas price and deadline bounds.** The fee reserve must be at most
  1.5M gas units at the signed gas price cap plus 5% of the balance read from
  the caller's RPC (not the quote), below the balance, with `extraFeeWei` inside
  it; the gas price cap at most 3x the locally read gas price; overhead and
  protocol fee units within the contract maxima; the deadline in the future and
  at most 60s (+10s clock skew) away.
- Any failed check throws `UNSAFE_QUOTE` (a new error code) before anything is
  signed, dry runs included.

### Added

- `requireVerifiedRoute` agent option: refuse cross-chain routes whose recipient
  cannot be verified locally (Relay always, Across until the API returns its
  calldata). Off by default.
- `verifySweepQuote()`, `assertAuthorizationMatches()`,
  `assertSignedAuthorization()` and the bridge allowlist helpers
  (`bridgeForCallTarget`, `allowedCallTargets`, `buildGasZipDepositCalldata`,
  `createGasZipChainShortResolver`) for integrations that sign themselves.
- `ZERODUST_CONTRACT_ADDRESS`.

### Fixed

- `DOMAIN_NAME` / `DOMAIN_VERSION` were `'ZeroDustSweep'` / `'1'`, a domain the
  deployed contract never verifies against. They are now `'ZeroDust'` / `'3'`,
  so `buildSweepIntentTypedData()` produces signatures the contract accepts.

## [0.3.0] - 2026-09-29

### Added

- `getDestinations(fromChainId)`: the chains a cross-chain sweep can deliver
  native gas to, with the native token received there. Destinations are no
  longer limited to ZeroDust chains; any EVM chain a bridge serves qualifies
  (HyperEVM, Avalanche, zkSync Era, Monad, ...). `getQuote` already accepted
  any destination chain ID.
- `Destination` and `DestinationsResponse` types.

## [0.2.1] - 2026-09-27

### Fixed

- **Sweeps on 18 of the 25 supported chains signed an unusable EIP-7702
  authorization.** The agent knew public RPCs for only seven chains and fell
  back to an Ethereum RPC for the rest, so it read the account's *Ethereum*
  nonce. The authorization was well-formed but could never apply, and the sweep
  failed on-chain. Default RPCs now come from viem's chain definitions for every
  chain the API serves.
- An unknown chain with no `rpcUrls` entry now throws `CHAIN_NOT_SUPPORTED`
  instead of silently signing against Ethereum.
- The signed delegation nonce is checked against the quote's `authNonce`; a
  mismatch throws `NONCE_MISMATCH` before anything is submitted, so any future
  wrong-RPC or stale-nonce problem fails loudly and for free.

## [0.2.0] - 2026-07-25

### Added

- `dryRun` option on `AgentSweepOptions`. When set, `sweep()`, `batchSweep()`
  and `sweepAll()` run the full flow - quote, EIP-712 typed data, and all three
  signatures - and then stop before submitting. Nothing is broadcast and no
  balance changes, so an integration can be proven end to end without risking
  funds.
- `AgentSweepResult.dryRun` and `AgentSweepResult.signatures`, so a dry run can
  be inspected and verified rather than merely trusted.

## [0.1.0] - 2026-02-01

### Added

- Initial release of the ZeroDust SDK
- Core `ZeroDust` client class with all API methods:
  - `getChains()` / `getChain()` - Fetch supported chains
  - `getBalances()` / `getBalance()` - Fetch user balances
  - `getQuote()` - Get sweep quotes with fee breakdown
  - `createAuthorization()` - Generate EIP-712 typed data for signing
  - `submitSweep()` - Submit signed sweep for execution
  - `getSweepStatus()` / `getSweeps()` - Track sweep status
  - `waitForSweep()` - Poll until sweep completion
- Comprehensive error handling with `ZeroDustError` base class
- Specific error classes: `BalanceTooLowError`, `QuoteExpiredError`, `NetworkError`, `TimeoutError`, `ChainNotSupportedError`, `InvalidAddressError`, `SignatureError`, `BridgeError`
- Input validation utilities: `validateAddress`, `validateChainId`, `validateSignature`, `validateUuid`, `validateAmount`, `validateHex`
- EIP-712 signature utilities: `buildSweepIntentTypedData`, `buildSweepIntentFromQuote`, `computeRouteHash`
- Full TypeScript support with exported types
- ESM and CommonJS dual package support
- Automatic retry logic with exponential backoff
- Chain response caching (1 minute TTL)

### Security

- All inputs validated before API calls
- EIP-7702 authorization validation
- Signature format validation (64/65 bytes)
