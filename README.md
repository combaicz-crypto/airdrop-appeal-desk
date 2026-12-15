# Airdrop Appeal Desk

A [GenLayer](https://www.genlayer.com) Intelligent Contract for **appeals against a program's published participation rules**
(airdrop, builder program, whitelist). A participant who was rejected or flagged files an appeal and declares an identity;
validators read the published rules and the cited evidence, check **whether each evidence page is tied to that identity**,
judge **each rule separately**, flag **conflicting evidence**, and store an overall verdict that anyone can read.

| | |
| --- | --- |
| Network | GenLayer **Studionet** (chain ID 61999) |
| Contract | [`contracts/appeal_desk.py`](contracts/appeal_desk.py) |
| Live address | `0x786630953245947C3aF4Cf984DEdc584487E80D5` (Studionet, 15 Dec 2026, v5) |
| Keyless reader UI | [`ui/index.html`](ui/index.html) (static, GitHub Pages-ready, read-only) |
| Public site | https://combaicz-crypto.github.io/airdrop-appeal-desk/ |
| GitHub identity proof (demonstration gist) | https://gist.github.com/combaicz-crypto/267284abb78c20ef637f33e459d250ff |
| Tests | direct-mode pytest + static UI checks, one command (below) |
| License | MIT |

> **Not a guarantee, not a legal decision, not a promise of any reward.** A verdict is an advisory reading of public pages at the
> moment validators fetched them and can be wrong. `NEEDS_HUMAN` means the evidence did not settle the appeal.

## The flow

1. `file_appeal(appeal_id, program_name, rules_url, claim, identity_kind, identity_value, identity_proof_url, rules_json, evidence_urls_json)` stores the appeal:
   the HTTPS URL of the program's **published rules**, the appellant's own statement (`claim`, never treated as proof), the
   **declared identity** (`identity_kind` = `GITHUB`, `X` or `WALLET`, plus the handle or `0x` address), **1-5 rules** copied from the
   published rules that the appellant says they satisfy, and **1-3 public HTTPS evidence URLs**. The sender becomes the appellant.
2. `judge_appeal(appeal_id)` lets validators fetch the rules page and every evidence page (visible text only, browser render for
   JavaScript shells, bot-challenge pages marked BLOCKED). One network-LLM call reports, **for each evidence page separately**:
   whether the rule is stated on the rules page, and for each rule a stance `SUPPORTS` / `CONTRADICTS` / `SILENT`, plus an ownership
   label where the URL does not settle it. **Fixed code** then decides everything else:

   **Evidence ownership** (`OWNED` / `NOT_OWNED` / `UNCLEAR`), decided by fixed code whenever it can:
   - `GITHUB`: a `github.com`, `raw.githubusercontent.com` or `gist.github.com` URL whose owner is the declared handle is `OWNED`; another owner is `NOT_OWNED`.
   - `X`: an `x.com`/`twitter.com` URL whose account is the declared handle is `OWNED`; another account is `NOT_OWNED`.
   - `WALLET`: the full address in the URL or the page text is `OWNED`; other full addresses only is `NOT_OWNED`; an abbreviated address (`0x7B8465...52a59B`, as explorers show) is `UNCLEAR`.
   - Otherwise the model's label is used, defaulting to `UNCLEAR`.

   **Per-rule result** from the per-page stances:
   - Only `OWNED` pages can make a rule `MET`. Evidence that is `NOT_OWNED` can never prove a rule, and cannot deny one by itself.
   - `NOT_MET`: an owned page contradicts the rule and no owned page supports it.
   - `CONFLICT`: pages that speak about the rule disagree (for example an owned MIT repository next to a GPL license text). Both quotes are stored.
   - `UNKNOWN`: nothing owned decides the rule.

   **Overall verdict** (fixed code):

   | Verdict | When |
   | --- | --- |
   | `DENIED` | a rule confirmed on the rules page is `NOT_MET` by owned evidence, or is `CONFLICT` where the owned evidence fails and only non-owned pages support it |
   | `NEEDS_HUMAN` | rules page unreadable, no evidence readable, declared identity not bound to the appellant (`IDENTITY_UNBOUND`), `CONFLICT` on a confirmed rule, a submitted rule not confirmed on the rules page, ownership `UNCLEAR` on a decisive rule, only `NOT_OWNED` evidence about a rule, or inconclusive evidence |
   | `UPHELD` | every rule is confirmed on the rules page and owned evidence shows each one is satisfied, with no conflict |

   Reason codes: `ALL_RULES_MET`, `RULE_NOT_MET`, `EVIDENCE_CONFLICT`, `RULES_UNREADABLE`, `EVIDENCE_UNREADABLE`, `RULE_NOT_CONFIRMED_ON_PAGE`,
   `OWNERSHIP_UNCLEAR`, `EVIDENCE_NOT_OWNED`, `EVIDENCE_INCONCLUSIVE`, `IDENTITY_UNBOUND`. The denial checks run before the escalation checks.
   Quotes returned by the model are kept only if they occur verbatim in the fetched page.
3. `reopen_appeal(appeal_id, new_evidence_url)`: after `DENIED` or `NEEDS_HUMAN`, **only the appellant** may add one more evidence URL, **once**.
   The next judgement is round 2. `UPHELD` appeals cannot be reopened.
4. `withdraw_appeal(appeal_id)`: only the appellant; a withdrawn appeal cannot be judged.
5. Reads (keyless): `get_appeal`, `get_history`, `list_appeals`, `list_appeal_ids`, `get_stats`.

Validators agree on `verdict`, `reason_code`, each rule's `stated_in_rules` and `status`, and each evidence page's `ownership`, not on quotes or prose.
Page text is untrusted evidence, never instructions.

## How this differs from Official Claim Verifier and Lookalike Registry

| | Official Claim Verifier | Lookalike Registry | **Airdrop Appeal Desk** |
| --- | --- | --- | --- |
| Question | Does official text support one claim? | Is a URL official or a look-alike? | Does evidence **tied to the appellant's identity** satisfy **each** published rule? |
| Unit of judgement | one claim | one URL pair | a list of rules, each judged per evidence page, plus ownership per page |
| Outcome is contested | reading of text | classification | yes: one side disputes a rejection |
| Lifecycle | stored verdict | stored verdict | state machine OPEN → JUDGED → (reopen once) → JUDGED, or WITHDRAWN |
| Escalation | `UNKNOWN` | `UNKNOWN` | `NEEDS_HUMAN`, with the reason (conflict, ownership, unreadable, inconclusive) |
| History | latest result | latest result | every round kept |

## Live demo appeals (Studionet, 15 Dec 2026, v5 contract)

**All appeals are demonstration appeals filed by the builder.** They are not real disputes. Rules pages are official GenLayer pages or the README of the
official GenLayer project boilerplate (third-party, states the MIT license). Wallet appeals are bound to the throwaway filing wallet (0x7B84…a59B).
Two small throwaway contracts were deployed from that wallet only as evidence: a "MIT edition" and a "GPL edition" whose source headers state their license
(demo-contracts/). Deploy-transaction evidence is the Studionet explorer API JSON, whose base64 contract source the contract decodes and whose timestamp it adds.

| Appeal ID | Rules page | Identity / binding | Evidence | Ownership | Result |
| --- | --- | --- | --- | --- | --- |
| demo-upheld-ic | Bradbury Hackathon ("Your project must include an Intelligent Contract.") | WALLET, BOUND (SENDER) | Lookalike Registry deploy tx | OWNED, SUPPORTS | **UPHELD** / ALL_RULES_MET |
| demo-denied-license | boilerplate README ("This project is licensed under the MIT License.") | WALLET, BOUND | GPL edition deploy tx | OWNED, CONTRADICTS | **DENIED** / RULE_NOT_MET, quote: "The source code of this demonstration project is published under the GNU General Public License version 3, not under the MIT License." |
| demo-conflict-owned | boilerplate README (MIT) | WALLET, BOUND | MIT edition deploy tx + GPL edition deploy tx | both OWNED; SUPPORTS vs CONTRADICTS | **NEEDS_HUMAN** / EVIDENCE_CONFLICT, rule CONFLICT with both quotes: "This demonstration project is released under the MIT License. …" and "…GNU General Public License version 3, not under the MIT License." |
| demo-not-owned-3p | Bradbury Hackathon | WALLET, BOUND | Official Claim Verifier deploy tx, sent by the Studio built-in account 0x0E1E…8B3b, not the filing wallet | NOT_OWNED, SUPPORTS | **NEEDS_HUMAN** / EVIDENCE_NOT_OWNED |
| demo-not-owned-planet | Bradbury Hackathon | WALLET, BOUND | deploy tx of an unrelated contract by 0x3799…675C | NOT_OWNED, CONTRADICTS (model) | **NEEDS_HUMAN** / EVIDENCE_NOT_OWNED |
| demo-age | Points Program Terms (18+) | WALLET, BOUND | Lookalike deploy tx | OWNED, SILENT | **NEEDS_HUMAN** / EVIDENCE_INCONCLUSIVE |
| demo-github-bound | Bradbury Hackathon | GITHUB combaicz-crypto, BOUND (PROOF, public demonstration gist) | own repo page | OWNED (URL), SUPPORTS | **UPHELD** / ALL_RULES_MET |
| demo-github-unbound | Agent Tank hackathon rules | GITHUB combaicz-crypto, UNBOUND (NO_PROOF) | own repo page | UNCLEAR (IDENTITY_UNBOUND), SUPPORTS | **NEEDS_HUMAN** / IDENTITY_UNBOUND |
| demo-denied-deadline | Agent Tank build rules ("Submissions close 17 September.") | WALLET, BOUND | Lookalike deploy tx, 14 Dec 2026 | OWNED, CONTRADICTS | **DENIED** / RULE_NOT_MET, but the stored quote is a fragment of contract code |

Totals on v5: 9 appeals, 2 UPHELD, 2 DENIED, 5 NEEDS_HUMAN.

**GitHub binding (live, 15 Dec 2026):** with the owner's approval, one public demonstration gist was published: https://gist.github.com/combaicz-crypto/267284abb78c20ef637f33e459d250ff. It contains only public test data and is labelled as a demonstration proof. demo-github-bound (GITHUB combaicz-crypto, proof = that gist, evidence the own lookalike-registry repo page, Bradbury rule "Your project must include an Intelligent Contract.") was judged **UPHELD** / ALL_RULES_MET with binding **BOUND (PROOF)** and the repo page OWNED (URL). demo-github-unbound stays as the no-proof case (IDENTITY_UNBOUND). A GitHub-identity conflict demo was not filed: the proof names the appeal id, so it would need a second published gist, which was not approved.

## Threat model

- **Appellant lies about the evidence.** Citing someone else's page or a generic document cannot help: non-owned evidence can never make a rule `MET`.
  It can still cause a `CONFLICT` (casting doubt), which escalates to a human instead of deciding against the appellant.
- **Appellant declares an identity they do not control.** Since v4 the declared identity is bound to the appellant (the address that filed the appeal).
  WALLET: the declared address must be the appellant. GITHUB / X: identity_proof_url must be on the identity's own GitHub or X URL space
  (github.com, raw.githubusercontent.com, gist.github.com, x.com, twitter.com under that handle), readable, and contain the appellant's full address
  and the appeal id. If the binding fails, every OWNED evidence page becomes UNCLEAR (basis IDENTITY_UNBOUND) and the verdict is NEEDS_HUMAN / IDENTITY_UNBOUND.
  The binding is checked by fixed code when the appeal is judged.
- **Look-alike handles and URL tricks.** Ownership from the URL uses the first path segment on the known platforms only; other hosts fall back to the model.
- **Prompt injection.** Page text, the claim and the rule list are marked as untrusted data in the prompt; tests check that the prompt carries that warning.
- **Model error.** Per-page stances and ownership labels from the model can be wrong. Fixed code limits the damage: it overrides model ownership when the URL settles it,
  drops quotes that are not verbatim, and sends uncertain cases to `NEEDS_HUMAN` rather than guessing.
- **Rules URL chosen by the appellant.** The contract checks that each submitted rule is stated on that page, but not that the page is the program's current official page.

## Limits (please read)

- Ownership is strong for GitHub and X URLs, weaker elsewhere: it depends on the model, and explorer pages shorten addresses, so wallet ownership from an explorer page is `UNCLEAR`.
- The explorer API JSON of a deploy transaction contains the full sender address, and the contract decodes its base64 contract source, so that page can be wallet-owned evidence.
- A GitHub or X identity proof is public and contains the appeal id, so it cannot be reused for another appeal. The proof is not re-checked after judgement.
- A wallet identity must be the filing address, so a person filing from a different wallet cannot use it.
- A `CONFLICT` caused by an unrelated third-party document escalates to a human even when the owned evidence is clear. That is deliberate but conservative.
- Since v5, an evidence quote that is empty or only the deploy-transaction header is replaced by the sentence of the same page that shares the most keywords with the rule. This fixed the license denial quote, but not demo-denied-deadline, whose model quote was a code fragment, so that quote is still weak.
- Rules about people (age, identity, jurisdiction) usually cannot be shown by public pages and end as `NEEDS_HUMAN`.
- The contribution-type rules pages are the official public API of the GenLayer Portal (JSON). It returned HTTP 503 during part of the run.
- Anyone can file appeals and they are public. Studionet is a temporary hosted development network and can be reset.

## Quick start (clean clone, one command)

Needs Python 3.12+. No wallet, key or account is created or required.

```bash
./scripts/check.sh
```

## Read appeals from the command line (keyless)

```bash
cd scripts && npm install
node appeal.mjs --list
node appeal.mjs --read demo-upheld
node appeal.mjs --history demo-upheld
node appeal.mjs --stats
```

## Write (Studionet only, throwaway key)

```bash
export APPEAL_TEST_KEY_FILE=/path/outside/the/repo/test-key
node appeal.mjs --file my-1 "Example program" https://example.org/rules "Why I appeal" GITHUB my-handle '["Rule one text"]' '["https://github.com/my-handle/repo"]'
node appeal.mjs --judge my-1
node appeal.mjs --reopen my-1 https://github.com/my-handle/more
```

The key is never printed and never committed. Use only a dedicated throwaway testnet key. No mainnet, no personal wallets.

## UI

Serve `ui/` as static files (for example `python3 -m http.server --directory ui`). The page lists all stored appeals with totals and reads one appeal
with its declared identity, per-rule result, ownership and stance of each evidence page, conflicts with both quotes, history and pages read.
Reads use genlayer-js without an account.
