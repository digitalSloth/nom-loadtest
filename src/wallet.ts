import { KeyStore, KeyPair, Address } from 'znn-typescript-sdk';

export interface WalletPair {
  sender: KeyPair;
  recipient: KeyPair;
  senderAddress: string;
  recipientAddress: string;
}

export function deriveWallets(
  mnemonic: string,
  senderIndex = 0,
  recipientIndex = 1,
): WalletPair {
  const keyStore = KeyStore.fromMnemonic(mnemonic);
  const sender = keyStore.getKeyPair(senderIndex);
  const recipient = keyStore.getKeyPair(recipientIndex);

  return {
    sender,
    recipient,
    senderAddress: sender.getAddress().toString(),
    recipientAddress: recipient.getAddress().toString(),
  };
}
