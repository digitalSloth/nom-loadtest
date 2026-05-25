# Zenon Network Load Tester

A CLI tool for stress-testing Zenon Network nodes by sending high volumes of transactions.

## Setup

```bash
npm install
npm run build
```

## Usage

### Load Testing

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

### Plasma Configuration

```bash
# Read current plasma config from chain
./run-plasma-get.sh

# Set plasma config (governance address required)
./run-plasma-set.sh

# Override parameters via env vars
MAX_BASE_PLASMA=21000000 FUSED_TARGET=5250000 POW_TARGET=5250000 \
  MAX_PRICE_CHANGE=10 PRICE_DENOMINATOR=20 ./run-plasma-set.sh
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

#### Load Test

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

#### Plasma Set

| Flag | Default | Description |
|------|---------|-------------|
| `--node <url>` | `ws://localhost:35998` | Zenon node WebSocket URL |
| `--network-id <id>` | `69` | Zenon network ID |
| `--mnemonic <phrase>` | _(required)_ | Governance address mnemonic |
| `--sender-index <number>` | `0` | HD index (must be governance address) |
| `--max-base-plasma <number>` | _(required)_ | maxBasePlasmaInMomentum |
| `--fused-target <number>` | _(required)_ | fusedPlasmaTarget |
| `--pow-target <number>` | _(required)_ | powPlasmaTarget |
| `--max-price-change <number>` | _(required)_ | maxPriceChangePercent |
| `--price-denominator <number>` | _(required)_ | priceChangeDenominator |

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

## Dynamic Plasma Configuration

The dynamic plasma feature allows the network's transaction throughput to be adjusted on-chain without a spork. The `maxBasePlasmaInMomentum` parameter controls how much plasma is available per momentum (block), which directly determines how many transactions can fit into a single block.

**Key relationship:** `tx per block = maxBasePlasmaInMomentum / 21000`

| maxBasePlasmaInMomentum | Transactions per block |
|-------------------------|------------------------|
| 4,200,000               | 200 (go-zenon default) |
| 8,400,000               | 400                    |
| 21,000,000              | 1,000                  |

### Reading the Current Config

```bash
./run-plasma-get.sh
# or directly:
npx tsx src/index.ts plasma-get --node ws://localhost:35998 --network-id 69
```

### Setting the Config

The `SetVariables` call must be sent from the **governance address** (derived from the mnemonic at the configured HD index).

```bash
# Use script defaults (400 tx/block)
./run-plasma-set.sh

# Override via environment variables
MAX_BASE_PLASMA=21000000 FUSED_TARGET=5250000 POW_TARGET=5250000 \
  MAX_PRICE_CHANGE=10 PRICE_DENOMINATOR=20 ./run-plasma-set.sh
```

### Parameters

| Parameter | Description | Constraints |
|-----------|-------------|-------------|
| `maxBasePlasmaInMomentum` | Max plasma available per momentum. Controls tx throughput. | 210,000 — 210,000,000,000,000 |
| `fusedPlasmaTarget` | Target plasma from QSR fusion | ≥ 0, combined with pow target must be ≤ max base |
| `powPlasmaTarget` | Target plasma from PoW | ≥ 0, combined with fused target must be ≤ max base |
| `maxPriceChangePercent` | Max price swing per adjustment | 1 — 100 |
| `priceChangeDenominator` | Price adjustment granularity | 1 — 100 |

### Testing Throughput Changes

A typical workflow to verify the network handles increased throughput:

```bash
# 1. Read current config
./run-plasma-get.sh

# 2. Increase throughput (e.g. to 400 tx/block)
./run-plasma-set.sh

# 3. Wait for the config change to take effect (one momentum)
sleep 10

# 4. Run a load test at the new throughput level
RATE=400 DURATION=30 ./run-loadtest.sh

# 5. Verify — if the node can't keep up, you'll see rising
#    latency and failures. Adjust RATE downward until stable.
```

### Direct CLI

```bash
npx tsx src/index.ts plasma-set \
  --node ws://localhost:35998 \
  --network-id 69 \
  --mnemonic "your governance mnemonic here" \
  --sender-index 0 \
  --max-base-plasma 8400000 \
  --fused-target 2100000 \
  --pow-target 2100000 \
  --max-price-change 10 \
  --price-denominator 20
```
