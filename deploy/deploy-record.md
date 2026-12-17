# Airdrop Appeal Desk — deploy record (GenLayer Studionet, chain ID 61999)

Route: genlayer-js 2.2.0 CLI (`scripts/appeal.mjs --deploy`) with the existing throwaway test key (outside the repo, mode 600).
Test GEN only, 0 USD. Fees estimated and passed explicitly. Deployer (throwaway): 0x7B846521c3D6291962F1fC46268c43454f52a59B

## Contracts

| Version | Address | Deploy tx | Note |
| --- | --- | --- | --- |
| v1 (15 Dec 2026, morning) | `0x78A6B4Ec7B0fA076F9d76EB3902a70675db16Eb8` | `0xcac24e1335fa18ccacdeaa9a3873ce2afd26071f58299bdb22a3acac0dd48841` | first version, 6 demo appeals; superseded |
| v2 (15 Dec 2026) | `0x1d6e35E94A0c584d1f12cf3BFCF9B34aC6843ace` | `0xc05cd0820966450aa640e901e30ff499ee334c6a188201aae2272d171d8f7e84` | identity + ownership + conflict; superseded because the conflict scenario did not trigger (model read the GPL text as SILENT when pages were judged separately) |
| **v3 (current)** | `0x285785d903939995Fcf0B5bADcf781dD57d8c2d8` | `0x4e86fd5e3794a6bde7203bd8811bdf0f990af252d7d88f589e1ba8d3aa7dbb62` | v2 plus prompt guidance that a page stating a different license/network is CONTRADICTS |

Storage changed between v1 and v2 (identity fields), so a new contract was deployed. v2 and v3 have the same storage layout; v3 was redeployed only to keep the demo set on one address.

- Explorer (v3): https://explorer-studio.genlayer.com/address/0x285785d903939995Fcf0B5bADcf781dD57d8c2d8
- Studio import (v3): https://studio.genlayer.com/?import-contract=0x285785d903939995Fcf0B5bADcf781dD57d8c2d8

## v2 live appeals (superseded contract)

| Appeal | Result |
| --- | --- |
| demo-upheld | UPHELD / ALL_RULES_MET |
| demo-denied (Milestones usage rule) | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE (owned evidence SILENT, not a contradiction) |
| demo-age | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE |
| demo-not-owned | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE (GPL page NOT_OWNED, SILENT) |
| demo-conflict | UPHELD / ALL_RULES_MET (GPL page NOT_OWNED but SILENT, so no conflict) — the reason for v3 |
| demo-denied-edu | DENIED / RULE_NOT_MET |

Stored: `evidence/v2/`.

## v3 live appeals (current contract), all demonstration appeals filed by the builder

| Appeal | judge tx | Result |
| --- | --- | --- |
| demo-upheld | 0x4c8427440cfc65ca769a6f7975fbe0e04be9b13a5ea150f7c30bdb73d1b90057 | UPHELD / ALL_RULES_MET; evidence OWNED (URL) |
| demo-denied-edu | 0x1e20a18e420f952be931c1025b7e5ca24aea5b71c44fdc284656592b9abb9256 | DENIED / RULE_NOT_MET; evidence OWNED (URL), CONTRADICTS |
| demo-age | 0x010e0af14d33744fb03f7fbc56cc1715614950f7d776ffe442608b38a8d50fbf | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE; OWNED, SILENT |
| demo-not-owned | 0x148e3885427f609cc99fbc32cb28aac01246fc78868c52f7991f1a3d0b5a1695 | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE; GPL page NOT_OWNED (MODEL), SILENT |
| demo-conflict | 0x8b502b8e9fe1fc24731e38d69b44ecad91681ba308a054b0df106a0419724485 | NEEDS_HUMAN / EVIDENCE_CONFLICT; rule CONFLICT, owned repo SUPPORTS vs GPL text (NOT_OWNED) CONTRADICTS |
| demo-wallet | 0x7ed5a2bb87b2776b7d83b1bef1e04a2ecb553b11df3e7710ed4b9d98d480bf85 | NEEDS_HUMAN / RULES_UNREADABLE (rules API HTTP 503); explorer page ownership UNCLEAR |

Stored: `evidence/v3/` (live JSON, judge logs, UI screenshots, ui-smoke.json).

## Observations
- Two `file_appeal` attempts failed at fee estimation (program name longer than 80 characters). Nothing was sent; the name was shortened and filed once.
- The official contribution-types API returned HTTP 503 during the later part of the run, which made `demo-wallet` RULES_UNREADABLE. Not re-sent.
- Keyless reads can lag after consensus; waited and re-read.


## v4 (current)

Storage changed (new field identity_proof_url), so v4 is a new contract.

| Version | Address | Deploy tx | Note |
| --- | --- | --- | --- |
| v3 (superseded) | 0x285785d903939995Fcf0B5bADcf781dD57d8c2d8 | 0x4e86fd5e3794a6bde7203bd8811bdf0f990af252d7d88f589e1ba8d3aa7dbb62 | kept for reference |
| **v4 (current)** | 0xD00B3A1798141598f739904F80fd04f8A54554a1 | 0x03b3f8115fa4d6646a072474e1b677742960fa67195cb60b04b39140615bafa5 | identity binding to the appellant; explorer deploy-tx JSON decoded as evidence |

v1 and v2 addresses are listed above and remain in this record.

### v4 live appeals (demonstration appeals filed by the builder)

| Appeal | Result | Binding | Ownership / conflict |
| --- | --- | --- | --- |
| demo-upheld-ic | UPHELD / ALL_RULES_MET | WALLET BOUND (SENDER) | deploy tx OWNED, SUPPORTS |
| demo-denied-pitch | DENIED / RULE_NOT_MET | WALLET BOUND | deploy tx OWNED, CONTRADICTS; quote is the deploy header |
| demo-age | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE | WALLET BOUND | OWNED, SILENT |
| demo-github-unbound | NEEDS_HUMAN / IDENTITY_UNBOUND | GITHUB UNBOUND (NO_PROOF) | repo UNCLEAR (IDENTITY_UNBOUND) |
| demo-conflict-repo | NEEDS_HUMAN / EVIDENCE_NOT_OWNED | WALLET BOUND | own repo NOT_OWNED SUPPORTS; no CONFLICT |
| demo-conflict | NEEDS_HUMAN / OWNERSHIP_UNCLEAR | WALLET BOUND | GPL UNCLEAR CONTRADICTS; no CONFLICT |
| demo-conflict-license | NEEDS_HUMAN / IDENTITY_UNBOUND | GITHUB UNBOUND (NO_PROOF) | no CONFLICT |
| demo-not-owned | NEEDS_HUMAN / OWNERSHIP_UNCLEAR | WALLET BOUND | third-party repo UNCLEAR SUPPORTS |
| demo-upheld | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE | WALLET BOUND | OWNED SILENT |
| demo-denied-hack | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE | WALLET BOUND | OWNED SILENT |

No transaction was re-sent. The contribution-types API returned HTTP 503 (maintenance_mode) on every check during the v4 run, so official hackathon, terms and third-party boilerplate pages were used instead.
Stored: evidence/v4/.


## v5 (current)

v5 changes only logic (deploy timestamp in the decoded explorer header, descriptive-quote post-processing), not storage. It was redeployed so that all v5 demo appeals sit on one address with the new quote handling.

| Item | Address | Deploy tx |
| --- | --- | --- |
| v4 (superseded) | 0xD00B3A1798141598f739904F80fd04f8A54554a1 | 0x03b3f8115fa4d6646a072474e1b677742960fa67195cb60b04b39140615bafa5 |
| **v5 (current)** | 0x786630953245947C3aF4Cf984DEdc584487E80D5 | 0x78b7b9780681a258ee6618b4aaa96e155e8a16eca26cdfcba4d9bd0bad0387ed |
| throwaway evidence contract, MIT edition | 0x5616DAf9d2B963a093c36203B5bE025010353904 | 0x5afa34e932f66c3283b609ee559a4f10e67e4f8fbe2e9dee893204d0cdb43f9f |
| throwaway evidence contract, GPL edition | 0xB9e43178B2Ec18f5a5eC48A584E98a5C884CCEDd | 0x15eaa81c080e464dfe26e8ec1061ced77b5ed45bb19546b4022abcfa87241551 |

v1, v2 and v3 addresses are listed above and remain in this record. The two evidence contracts are Studionet deployments from the throwaway wallet; nothing was published on GitHub.

### v5 live appeals (demonstration appeals filed by the builder)

| Appeal | Result |
| --- | --- |
| demo-upheld-ic | UPHELD / ALL_RULES_MET; WALLET BOUND; deploy tx OWNED |
| demo-denied-license | DENIED / RULE_NOT_MET; GPL edition OWNED, CONTRADICTS; descriptive quote |
| demo-denied-deadline | DENIED / RULE_NOT_MET; quote is a code fragment |
| demo-conflict-owned | NEEDS_HUMAN / EVIDENCE_CONFLICT; MIT edition OWNED SUPPORTS vs GPL edition OWNED CONTRADICTS, both quotes stored |
| demo-not-owned-3p | NEEDS_HUMAN / EVIDENCE_NOT_OWNED; OCV deploy tx sent by Studio account, NOT_OWNED SUPPORTS |
| demo-not-owned-planet | NEEDS_HUMAN / EVIDENCE_NOT_OWNED; unrelated deploy tx NOT_OWNED, model stance CONTRADICTS |
| demo-age | NEEDS_HUMAN / EVIDENCE_INCONCLUSIVE |
| demo-github-unbound | NEEDS_HUMAN / IDENTITY_UNBOUND; GITHUB without proof |

No transaction was re-sent. Stored: evidence/v5/.

## v5 GitHub binding proof (15 Dec 2026, afternoon)

- Public demonstration gist, published with the owner's approval (15 Dec 14:55): https://gist.github.com/combaicz-crypto/267284abb78c20ef637f33e459d250ff (owner combaicz-crypto, public, file appeal-proof.txt). Only public test data.
- demo-github-bound: file tx 0x172031575aefd584adbc7c4b19ed31ee75d0e2d44bcc4ee4394d05a33d94c2e9; judge tx 0x969626562c8e42f9e72911002eb1bf98e7d3efe7e9a32e015e22ea51c0bcdf54.
- Result: UPHELD / ALL_RULES_MET; binding BOUND (PROOF); repo page OWNED (URL), SUPPORTS.
- The first two judge attempts failed during fee estimation (GenVM internal error) before anything was sent; the appeal stayed OPEN, and the third attempt was sent once.
- Totals on v5: 9 appeals, 2 UPHELD, 2 DENIED, 5 NEEDS_HUMAN.

## Public release (15 Dec 2026, owner approved 15:19)

- Repository: https://github.com/combaicz-crypto/airdrop-appeal-desk (public), from the allowlist export submission/public-allowlist.txt (37 files: contract, tests, UI, README, deploy record, errors and fixes, demo contracts, v5 live evidence, CI and Pages workflows). No submission drafts, keys or private notes.
- Secret scan: clean. The public-mode scanner flags every 64-hex string; all flagged values were checked by hand and are public transaction hashes or content_sha256 page hashes, allowed per file with --allow-hex-in.
- Pages: https://combaicz-crypto.github.io/airdrop-appeal-desk/ (HTTP 200). The first Pages run failed because the artifact was not found; a rerun succeeded. CI is green.
- Live Pages check: config.js address 0x786630953245947C3aF4Cf984DEdc584487E80D5; 9 appeals listed (2 UPHELD, 2 DENIED, 5 NEEDS_HUMAN); demo-github-bound shows BOUND (PROOF).


## v6: platform-verified GitHub binding (17 Dec 2026, after reviewer rejection)

Reviewer rejection of v5: a filer could declare another handle and use an issue they authored in that handle's public repository as proof; v5 recorded BOUND / UPHELD. v6 accepts only a gist proof, fetches the owner-enforced raw URL built by the contract, requires handle + appeal id + filing wallet (= on-chain sender) as whole lines, blocks proof reuse, and no longer treats issues / PRs / discussions / wiki / SHA refs / gist HTML as OWNED evidence. Tests: 168 passed (85 adversarial).

| Item | Address / tx |
| --- | --- |
| **v6 (current)** | 0xd2A98c8Ad800Fd7FEfDA63cA2f9e6aAB8DB94a83, deploy tx 0xebdc65301bacb86093dbc4f2979561806e8a592077857d3a5aa3b8e3b270ad98 (throwaway 0x7B84…a59B) |
| demo-github-bound | file 0x1c70d42161c76fa98eacddd62fc55211b9e577a40b15df1911b9573ca6f39e08, judge 0x2468f75d4658b35aa0c1e9d501a52ee4aa0aa3fe7d993e85535e91b4dc1e5d48 → UPHELD, BOUND (PROOF), FINALIZED |
| attack-stolen-proof (filed by throwaway 0x269B…3e96) | file 0xe175e5621cd29451681e5e4176ce549f919db9d06aaa079c9550e08c367e0c94, judge 0xeadbcd408878a84e69d6bee3d2b73ef5956d4adf7c8948f4d2621b7f54af51f1 → NEEDS_HUMAN, UNBOUND (PROOF_ALREADY_USED) |
| attack-spoofed-gist-path (0x269B…) | file 0x2c9cb7a8368cee1c371cd16b42dfd7e729c49aea61db851b799b14934c0a6d51, judge 0xd547887afd7bad33e38bb7b78dcc67f5437eebe924f2ad570f6362764bbdf62b → NEEDS_HUMAN, UNBOUND (PROOF_ALREADY_USED) |
| attack-gist-not-owned (0x269B…) | file 0xbcb6f16a4e4ad96b1ad71b9b71fb67af32491f0aa860168f439884842440ed4e, judge 0x2dafc64ce849ed63dcd9ab85a0ba5168b690d903c3dd8a6ac14c7845bfe4be74 → NEEDS_HUMAN, UNBOUND (PROOF_NOT_FOUND_FOR_IDENTITY, GitHub 404) |
| filing-time rejections (estimate only, nothing sent) | issue, PR, issue comment in octocat/Hello-World; gist.github.com.evil.com; api.github.com.evil.com; ../ traversal; X post → all reverted at the input check; control (well-formed gist URL) passed |

The existing demonstration gist was reused unchanged (no new public posts). Judges were sent from the 0x7B84 throwaway (anyone may call judge_appeal; the binding is always checked against the filer).
