import { secp256k1 } from "@noble/curves/secp256k1.js"; // Added .js
import { keccak_256 } from "@noble/hashes/sha3.js";    // Added .js
import { writeFileSync } from "node:fs";
import crypto from "node:crypto";

/**
 * Derive an Ethereum-style address from a raw 32-byte private key.
 */
function deriveAddress(privateKeyBytes) {
  const publicKey = secp256k1.getPublicKey(privateKeyBytes, false); // uncompressed
  const addressBytes = keccak_256(publicKey.slice(1)).slice(-20);
  return (
    "0x" +
    Array.from(addressBytes, (b) => b.toString(16).padStart(2, "0")).join("")
  );
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// --------------- Generate two key pairs ---------------

const userA_privateKey = crypto.getRandomValues(new Uint8Array(32));
const userB_privateKey = crypto.getRandomValues(new Uint8Array(32));

const userA_address = deriveAddress(userA_privateKey);
const userB_address = deriveAddress(userB_privateKey);

// Random 32-byte keys used to encrypt the local XMTP database
const userA_dbEncryptionKey = crypto.getRandomValues(new Uint8Array(32));
const userB_dbEncryptionKey = crypto.getRandomValues(new Uint8Array(32));

const keys = {
  userA: {
    privateKey: toHex(userA_privateKey),
    address: userA_address,
    dbEncryptionKey: toHex(userA_dbEncryptionKey),
  },
  userB: {
    privateKey: toHex(userB_privateKey),
    address: userB_address,
    dbEncryptionKey: toHex(userB_dbEncryptionKey),
  },
};

writeFileSync("keys.json", JSON.stringify(keys, null, 2));

console.log("✅ keys.json created!\n");
console.log("User A address:", userA_address);
console.log("User B address:", userB_address);
