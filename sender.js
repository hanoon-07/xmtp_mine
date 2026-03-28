import { Client, IdentifierKind } from "@xmtp/node-sdk";
import { Wallet } from "ethers";
import keys from './keys.json' with { type: 'json' };

const wallet = new Wallet(keys.userA.privateKey);

const signer = {
  type: "EOA",
  getIdentifier: () => ({
    identifier: wallet.address.toLowerCase(),
    identifierKind: IdentifierKind.Ethereum,
  }),
  signMessage: async (message) => {
    const sig = await wallet.signMessage(message);
    return Buffer.from(sig.slice(2), 'hex');
  },
};

const dbEncryptionKey = Buffer.from(keys.userA.dbEncryptionKey, 'hex');
const client = await Client.create(signer, { dbEncryptionKey });

const receiverAddress = keys.userB.address;

const identifiers = [
  {
    identifier: receiverAddress,
    identifierKind: IdentifierKind.Ethereum,
  }
];

const response = await Client.canMessage(identifiers);
const isRegistered = response.get(receiverAddress.toLowerCase());

if (isRegistered) {
  console.log(`✅ ${receiverAddress} is ready to receive XMTP messages.`);
} else {
  console.log(`❌ ${receiverAddress} has not joined the XMTP network yet.`);
  process.exit(1);
}

const dm = await client.conversations.createDmWithIdentifier({
  identifier: receiverAddress,
  identifierKind: IdentifierKind.Ethereum,
});

console.log("sending: hello world hehe!");
await dm.sendText("hello world hehe!");

await client.conversations.syncAll();
console.log("📡 Listening for messages... (Press Ctrl+C to stop)");

const stream = await client.conversations.streamAllMessages();

for await (const message of stream) {
  if (message.senderInboxId !== client.inboxId) {
    console.log(`\n📩 New message from ${message.senderInboxId}:`);
    console.log(`> ${message.content()}`);
  }
}