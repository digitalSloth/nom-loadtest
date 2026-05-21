# Zenon Network Load Tester

A CLI tool for stress-testing Zenon Network nodes by sending high volumes of transactions.

## Setup

```bash
npm install
npm run build
```

## Usage

```bash
# Quick start with defaults (ws://localhost:35998, 10 tx/sec, 60s)
./run-loadtest.sh

# Custom rate and duration
RATE=50 DURATION=120 ./run-loadtest.sh

# Fixed transaction count
TOTAL=1000 RATE=25 ./run-loadtest.sh

# Remote node
NODE_URL=ws://my-node.example.com:35998 ./run-loadtest.sh
```

### Direct CLI

```bash
npx tsx src/index.ts \
  --node ws://localhost:35998 \
  --network-id 69 \
  --mnemonic "your twelve word mnemonic phrase goes here word word" \
  --rate 50 \
  --duration 60
```

### Options

| Flag | Default | Description |
|------|---------|-------------|
| `--node <url>` | `ws://localhost:35998` | Zenon node WebSocket URL |
| `--network-id <id>` | `69` | Zenon network ID |
| `--chain-id <id>` | _(same as network-id)_ | Zenon chain ID |
| `--mnemonic <phrase>` | _(required)_ | BIP39 mnemonic for wallet derivation |
| `--rate <number>` | `10` | Transactions per second |
| `--duration <seconds>` | `60` | Test duration (ignored if `--total` set) |
| `--total <number>` | _(none)_ | Total transactions to send |
| `--sender-index <number>` | `0` | HD index for sender wallet |
| `--recipient-index <number>` | `1` | HD index for recipient wallet |

## Example Output

```
Zenon Network Load Tester
  Node:            ws://localhost:35998
  Network ID:      69
  Sender:          z1qz...
  Recipient:       z1qr...
  Rate:            50 tx/sec
  Duration:        60 seconds

Connected to node

Load test running... Sent: 3000 | Confirmed: 2974 | Failed: 26
Load test complete

=== Load Test Results ===
  Duration:        60.24s
  Sent:            3000
  Confirmed:       2974
  Failed:          26
  Failure rate:    0.9%
  Throughput:      49.37 tx/sec

  Latency:
    Avg:           142ms
    Min:           45ms
    Max:           1823ms
    p50:           98ms
    p95:           412ms
    p99:           876ms
```

Press `Ctrl+C` to stop early — partial results will be displayed.
