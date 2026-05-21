import { Zenon } from 'znn-typescript-sdk';

const DEFAULT_NODE = 'ws://localhost:35998';
const DEFAULT_NETWORK_ID = 69;

let initialized = false;

export interface ConnectOptions {
  node?: string;
  networkId?: number;
  chainId?: number;
}

export async function connect(opts: ConnectOptions = {}): Promise<Zenon> {
  const zenon = Zenon.getInstance();

  if (initialized) return zenon;

  const url = opts.node || DEFAULT_NODE;
  const networkId = opts.networkId ?? DEFAULT_NETWORK_ID;
  const chainId = opts.chainId ?? networkId;

  Zenon.setNetworkID(networkId);
  Zenon.setChainID(chainId);

  await zenon.initialize(url);
  initialized = true;
  return zenon;
}

export function disconnect(): void {
  if (initialized) {
    Zenon.getInstance().clearConnection();
    initialized = false;
  }
}
