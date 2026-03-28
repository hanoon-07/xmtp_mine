import { Client, IdentifierKind } from "@xmtp/node-sdk";
import { Wallet } from "ethers";
import keys from './keys.json' with { type: 'json' };

const wallet = new Wallet(keys.userB.privateKey);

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

const dbEncryptionKey = Buffer.from(keys.userB.dbEncryptionKey, 'hex');
const client = await Client.create(signer, { dbEncryptionKey });


await client.conversations.syncAll();


const convos = await client.conversations.list();
console.log("convos" + convos)
for (const convo of convos) {
    console.log("convo" + convo)
    const messages = await convo.messages();
    console.log("messages" + messages)
    for (const message of messages) {
        if (message.senderInboxId !== client.inboxId) {
            console.log(`\n📩 [EXISTING] from ${message.senderInboxId}:`);
            console.log(`> ${message.content}`);
        }
    }
}

console.log("📡 Listening for messages... (Press Ctrl+C to stop)");

const stream = await client.conversations.streamAllMessages();

for await (const message of stream) {
    if (message.senderInboxId !== client.inboxId) {
        console.log(`\n📩 New message from ${message.senderInboxId}:`);
        console.log(`> ${message.content}`);
    }
}