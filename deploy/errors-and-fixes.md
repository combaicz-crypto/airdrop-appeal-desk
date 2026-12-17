# Errors and verified fixes — Airdrop Appeal Desk (15 Dec 2026)

| Error | Cause | Verified fix |
| --- | --- | --- |
| Copied helper block ended with a dangling `def _strip_www` (lint: expected indented block) | Line range cut inside the next function | Remove the dangling header; `genvm-lint check` passes. |
| Web mocks never matched, every page UNREACHABLE | Regex escaping doubled in the test helper (`\\\\.`) | Use `r"\."` exactly as in the Lookalike tests. |
| Unreadable-page tests failed with "No LLM mock" | Contract still called the LLM when the rules page was unreadable but evidence was readable | Skip the LLM whenever the rules page is unreadable or no evidence page is readable; the fixed rules decide NEEDS_HUMAN anyway. |
| Sender check test: a different sender could reopen | Direct mode keeps `gl.message` at the default sender; assigning `direct_vm.sender` or `startPrank` did not change `gl.message.sender_address` (it is a frozen named tuple) | In the test, replace it: `g.message = g.message._replace(sender_address=a, origin_address=a)`. Also note `startPrank` stacks, it does not replace. |
| Keyless read showed NOT_JUDGED right after a successful judge tx | Read lag after consensus | Wait and read again; never re-send. |

Carried over from Lookalike Registry: deploy needs explicit fees (`estimateTransactionFees`); use visible text, not raw HTML; headless Chrome via puppeteer-core.

## v2/v3 (15 Dec 2026)

| Error | Cause | Verified fix |
| --- | --- | --- |
| `file_appeal` failed at fee estimation with "Missing or invalid parameters" | program_name longer than 80 characters; the estimate simulates the call and reverts. Nothing was sent | Keep names at most 80 characters; check the list before filing again. |
| Conflict scenario did not flag CONFLICT in v2 | Pages are judged separately, and the model read the generic GPL text as SILENT | v3 prompt: a page that states a different license/network for what it describes is CONTRADICTS even if it does not name the appellant. Live rerun then gave CONFLICT. |
| Rules page UNREACHABLE (HTTP 503) | Official contribution-types API temporarily unavailable | Reported as NEEDS_HUMAN / RULES_UNREADABLE; not re-sent. |

| 15 Dec v4 | contribution-types API HTTP 503 maintenance_mode for the whole run | used official hackathon pages, Points Terms and a third-party boilerplate README |
| 15 Dec v4 | no live CONFLICT: owned deploy source is silent on license; GitHub identity unbound without a published proof | documented as a remaining weakness |


## v5 → v6: URL path owner is not the content author (reviewer rejection, 17 Dec 2026)

- **Error:** identity proof accepted any page under `github.com/<handle>/…` or `gist.github.com/<handle>/…` whose text contained the filer's wallet and appeal id. An attacker-authored issue in the victim's repository (or a comment on the victim's gist, or `x.com/<victim>/status/<attacker post id>`) bound the victim's identity → BOUND / UPHELD.
- **Fix (verified by 85 adversarial tests and live on Studionet):** gist-only proof, strict ASCII fullmatch URL, contract-built `gist.githubusercontent.com/<handle>/<id>/raw` (GitHub returns 404 for a wrong owner; owner-only edits; no comments), whole-line fields for handle, appeal id and filing wallet (= on-chain sender), one proof per appeal, proof never sent to the LLM, third-party-writable GitHub URLs never OWNED evidence.
- **Why not the GitHub REST API (`api.github.com/.../issues/<n>` user.login):** unauthenticated limit is 60 requests/hour per IP and shared egress IPs were already at 0 remaining during this work (HTTP 403). Validators on different IPs would disagree. The raw gist URL gives the same platform guarantee without rate limits. Issues are also unsafe because repository maintainers can edit other users' issue bodies.
- **Estimate reverts = input rejection:** a malformed proof URL makes `estimateTransactionFeesForWrite` fail with "Missing or invalid parameters"; nothing is sent.
