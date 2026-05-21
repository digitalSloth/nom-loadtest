import {
  Zenon,
  AccountBlockTemplate,
  EMPTY_ZTS,
  KeyPair,
  Address,
} from 'znn-typescript-sdk';

export interface SendResult {
  success: boolean;
  txHash?: string;
  latencyMs: number;
  error?: string;
}

export async function sendTransaction(
  sender: KeyPair,
  recipientAddress: Address,
): Promise<SendResult> {
  const start = performance.now();

  try {
    const zenon = Zenon.getInstance();
    const block = AccountBlockTemplate.send(
      recipientAddress,
      EMPTY_ZTS,
      0,
    );

    const result = await zenon.send(block, sender);
    const latencyMs = performance.now() - start;
    const txHash = result.hash?.toString();

    return { success: true, txHash, latencyMs };
  } catch (err) {
    const latencyMs = performance.now() - start;
    const error = err instanceof Error ? err.message : String(err);
    return { success: false, latencyMs, error };
  }
}
