#!/usr/bin/env node
// Command-line helper for the Airdrop Appeal Desk on GenLayer Studionet (chain ID 61999).
//
//   cd scripts && npm install                 # once: genlayer-js 2.2.0
//   node appeal.mjs --deploy                  # deploys ../contracts/appeal_desk.py, prints the contract address
//   node appeal.mjs --file <id> <program> <rules_url> <claim> <identity_kind> <identity_value> <identity_proof_url> <rules_json> <evidence_json>
//   node appeal.mjs --judge <id>              # sends ONE judge_appeal transaction and waits for consensus
//   node appeal.mjs --reopen <id> <new_evidence_url>
//   node appeal.mjs --withdraw <id>
//   node appeal.mjs --read <id>               # keyless: print the stored appeal
//   node appeal.mjs --history <id>            # keyless: print the round history
//   node appeal.mjs --list                    # keyless: list all appeals
//   node appeal.mjs --stats                   # keyless: verdict counts
//   node appeal.mjs --tx <hash>               # keyless: transaction status
//
// Contract: APPEAL_CONTRACT env var or the address in ../ui/config.js.
// Key: APPEAL_TEST_KEY_FILE (a key file outside the repository), never printed and never stored in the repository.
// Dedicated throwaway testnet key only. Studionet has no real value. No mainnet, no personal wallets.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionHashVariant } from "genlayer-js/types";

const here = path.dirname(fileURLToPath(import.meta.url));
const keyFile = process.env.APPEAL_TEST_KEY_FILE || "";
function requireKey() {
  if (!keyFile) { console.error("Set APPEAL_TEST_KEY_FILE to a throwaway Studionet test key file outside the repository."); process.exit(2); }
}
const RPC = studionet.rpcUrls.default.http[0];

function contractAddress() {
  if (process.env.APPEAL_CONTRACT) return process.env.APPEAL_CONTRACT;
  const cfg = fs.readFileSync(path.join(here, "..", "ui", "config.js"), "utf8");
  const m = cfg.match(/address:\s*"(0x[0-9a-fA-F]{40})"/);
  if (!m) throw new Error("No contract address: set APPEAL_CONTRACT or ui/config.js");
  return m[1];
}
const loadAccount = () => createAccount(fs.readFileSync(keyFile, "utf8").trim());
async function rpc(method, params) {
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  return await r.json();
}
const parse = (raw) => { if (typeof raw === "string") { try { return JSON.parse(raw); } catch { return raw; } } return raw; };
async function readView(address, functionName, args) {
  const reader = createClient({ chain: studionet });
  try {
    return parse(await reader.readContract({ address, functionName, args, transactionHashVariant: TransactionHashVariant.LATEST_FINAL }));
  } catch {
    return parse(await reader.readContract({ address, functionName, args, transactionHashVariant: TransactionHashVariant.LATEST_NONFINAL }));
  }
}
async function waitDecided(client, hash) {
  const t0 = Date.now();
  const receipt = await client.waitForTransactionReceipt({ hash, waitUntil: "decided", retries: 200, interval: 3000 });
  console.log(`consensus reached after ${Math.round((Date.now() - t0) / 1000)}s (status ${receipt.statusName || receipt.status})`);
  return receipt;
}
function execResult(tx) {
  const r = tx?.consensus_data?.leader_receipt?.[0] ?? tx?.consensus_data?.leader_receipt ?? {};
  return { execution: r?.execution_result ?? tx?.txExecutionResultName ?? "?" };
}

async function signer() {
  requireKey();
  const account = loadAccount();
  const client = createClient({ chain: studionet, account });
  console.log("signing with throwaway test account", account.address);
  const balance = BigInt((await rpc("eth_getBalance", [account.address, "latest"])).result || "0x0");
  console.log("balance:", (Number(balance) / 1e18).toFixed(6), "GEN (testnet)");
  if (balance < 10n ** 15n) {
    console.log("low balance: asking the Studio built-in faucet (sim_fundAccount) once");
    const r = await rpc("sim_fundAccount", [account.address, 10 ** 17]);
    if (r.error) console.log("faucet: " + JSON.stringify(r.error));
    await new Promise((res) => setTimeout(res, 4000));
  }
  return client;
}

async function write(functionName, args) {
  const address = contractAddress();
  const client = await signer();
  console.log(`contract ${address}  > ${functionName}(${JSON.stringify(args)})`);
  const est = await client.estimateTransactionFeesForWrite({ address, functionName, args });
  console.log(`fee deposit ≈ ${(Number(est.feeValue) / 1e18).toFixed(6)} GEN (testnet)`);
  const hash = await client.writeContract({ address, functionName, args, value: 0n, fees: { distribution: est.distribution, messageAllocations: est.messageAllocations, feeValue: est.feeValue } });
  console.log("tx hash:", hash);
  await waitDecided(client, hash);
  const tx = await client.getTransaction({ hash });
  console.log("execution:", JSON.stringify(execResult(tx)));
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "--deploy") {
  const client = await signer();
  const code = fs.readFileSync(path.join(here, "..", "contracts", "appeal_desk.py"), "utf8");
  const est = await client.estimateTransactionFees({});
  console.log("fee deposit GEN:", (Number(est.feeValue) / 1e18).toFixed(6));
  const hash = await client.deployContract({ code, args: [], fees: { distribution: est.distribution, feeValue: est.feeValue } });
  console.log("deploy tx:", hash);
  const receipt = await waitDecided(client, hash);
  const tx = await client.getTransaction({ hash });
  const addr = tx?.txDataDecoded?.contractAddress ?? tx?.recipient ?? receipt?.data?.contract_address ?? receipt?.contractAddress ?? tx?.to;
  console.log("contract address:", addr);
  if (!addr) console.log(JSON.stringify({ receiptKeys: Object.keys(receipt || {}), txKeys: Object.keys(tx || {}) }));
} else if (cmd === "--file") {
  await write("file_appeal", args);
} else if (cmd === "--judge") {
  await write("judge_appeal", args);
  console.log(JSON.stringify(await readView(contractAddress(), "get_appeal", [args[0]]), null, 1));
} else if (cmd === "--reopen") {
  await write("reopen_appeal", args);
} else if (cmd === "--withdraw") {
  await write("withdraw_appeal", args);
} else if (cmd === "--read") {
  console.log(JSON.stringify(await readView(contractAddress(), "get_appeal", [args[0]]), null, 1));
} else if (cmd === "--history") {
  console.log(JSON.stringify(await readView(contractAddress(), "get_history", [args[0]]), null, 1));
} else if (cmd === "--list") {
  console.log(JSON.stringify(await readView(contractAddress(), "list_appeals", []), null, 1));
} else if (cmd === "--stats") {
  console.log(JSON.stringify(await readView(contractAddress(), "get_stats", []), null, 1));
} else if (cmd === "--tx") {
  const tx = await createClient({ chain: studionet }).getTransaction({ hash: args[0] });
  console.log(JSON.stringify({ status: tx.statusName ?? tx.status, exec: execResult(tx), to: tx.to ?? tx.recipient }, null, 1));
} else {
  console.log("usage: appeal.mjs --deploy | --file <id> <program> <rules_url> <claim> <identity_kind> <identity_value> <identity_proof_url> <rules_json> <evidence_json> | --judge <id> | --reopen <id> <url> | --withdraw <id> | --read <id> | --history <id> | --list | --stats | --tx <hash>");
  process.exit(2);
}
