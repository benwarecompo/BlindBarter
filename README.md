# Blind Barter — Private Fairness Check (Zama FHEVM)

A production‑ready dApp that lets two parties propose their valuations **privately** and proves on‑chain whether the swap is **fair within a tolerance** (±X%). Raw numbers never leave the browser.

> **Network:** Sepolia

---

## ✨ What it does

* **Blind valuations:** Each party encrypts a 64‑bit integer valuation in the browser using Zama’s Relayer SDK. The contract receives only ciphertext handles.
* **Homomorphic fairness check:** On‑chain, the contract computes whether the exchange is fair within ±X% using FHE arithmetic over ciphertexts. Criterion (symmetric):
  `max(A,B) * 10_000 ≤ min(A,B) * (10_000 + tolBps)`
  (basis‑points math, no division, all in `euint64`).
* **Zero disclosure:** The contract returns **only an encrypted boolean** (fair/not). Parties or the public (depending on ACL) decrypt the flag off‑chain.
* **Official stack only:** Solidity `@fhevm/solidity` + Relayer SDK (`createInstance`, `createEncryptedInput`, `publicDecrypt`).

---

## 🧩 Architecture

1. **Frontend (static HTML)** encrypts each valuation as `euint64` (Relayer SDK → handle + `inputProof`).
2. **Smart contract** (FHEVM) ingests ciphertexts; when both are present, computes the fairness predicate with FHE ops (`FHE.lt`, `FHE.select`, `FHE.mul`, `FHE.le`).
3. **Decryption**: The result `ebool` is made publicly decryptable for easy UX (can be changed to user‑only via EIP‑712 `userDecrypt`).

---

## 🛠️ Main features

* End‑to‑end **private fairness** check (±X% in basis points).
* **No plaintext** valuations on chain or server.
* **Event‑driven UX** (`FairnessComputed`) and graceful handling when the counterparty hasn’t submitted yet.
* Works from **any static host** (single file app in `frontend/public/index.html`).
* Radically different, modern UI themes; logic stays identical.

---

## 🚀 Quick start

### 1) Download

Choose one:

* **Clone**

  ```bash
  git clone https://github.com/<OWNER>/<REPO>.git
  cd <REPO>
  ```
* **Download ZIP**
  [https://github.com/](https://github.com/)**<OWNER>/<REPO>**/archive/refs/heads/main.zip

> Replace `<OWNER>/<REPO>` with your repository slug.

### 2) Serve the frontend

**Option A: Static server (recommended)**

```bash
npx serve frontend/public -l 3002
# open http://localhost:3002
```

**Option B: Node ESM server (if you use `server.js`)**

```bash
npm i
# optional: echo -e "HOST=0.0.0.0\nPORT=3002" > .env
npm run start
# open http://localhost:3002
```

Requirements: **Node 18+**, MetaMask (or any EIP‑1193 wallet), and a small amount of Sepolia ETH for gas.

---

## 🖥️ Using the dApp

1. **Connect Wallet** (switch to **Sepolia** if prompted).
2. **Create** a barter: set `Counterparty` and `Tolerance (%)` (e.g., 5 → ±5%, i.e., 500 bps). You’ll get a `barterId`.
3. Both parties **enter a valuation** (same units, e.g., cents) and click **Submit & Maybe Compute**. If only one side submitted, the app waits for the other.
4. Click **Force Compute** (optional) once both valuations exist.
5. Click **Decrypt Result** to reveal the flag:

   * ✅ *Fair Exchange*
   * ⛔ *Not Fair*

---

## 🔐 Contract overview

* Library: `@fhevm/solidity/lib/FHE.sol`
* Types: `euint64` for valuations, `ebool` for result
* Core ops: `FHE.lt`, `FHE.select`, `FHE.mul`, `FHE.le`
* ACL: result is decryptable by both parties and marked **publicly decryptable** for the demo UI.
* Key functions:

  * `createBarter(address counterparty, uint16 tolBps) → uint256 id`
  * `submitValuation(uint256 id, bytes32 handle, bytes proof)`
  * `submitAndCompute(uint256 id, bytes32 handle, bytes proof) → ebool`
  * `computeFairness(uint256 id) → ebool`
  * `getResultHandle(uint256 id) → bytes32`

---

## ⚙️ Configuration

* **Contract address** can be edited in the input field at the top of the UI. Default:
  `0x31aEeaf592237e405c2f31cc03Cc18d93634013c` (Sepolia)
* **Tolerance** is UI‑supplied (converted to basis points on‑chain).
* **Decryption mode**: demo uses `publicDecrypt`; switch to `userDecrypt` if you prefer participant‑only access.

---

## 🧪 Troubleshooting

* **No result yet**: the counterparty likely hasn’t submitted; press **Info**, then **Decrypt Result** after both submit.
* **Receipt parsing**: the UI always `await tx.wait()` before parsing logs.
* **Network mismatch**: switch your wallet to **Sepolia** and reload.
* **Static serving**: if COOP/COEP warnings appear, prefer the provided static server or a simple host that respects module headers.

---

## 📚 References

* Zama Solidity FHE operations: [https://docs.zama.ai/protocol/solidity-guides/smart-contract/operations/](https://docs.zama.ai/protocol/solidity-guides/smart-contract/operations/)
* Relayer SDK Guides: [https://docs.zama.ai/protocol/relayer-sdk-guides/](https://docs.zama.ai/protocol/relayer-sdk-guides/)

---

## 📄 License

MIT (or your preferred OSS license).

