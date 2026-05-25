#!/usr/bin/env bash
set -euo pipefail

# Zenon Network Load Test Demo Script
# Usage: ./run-loadtest.sh [options]
#
# Options (all optional, with defaults):
#   NODE_URL       — WebSocket URL of the Zenon node (default: ws://localhost:35998)
#   NETWORK_ID     — Network ID (default: 2)
#   RATE           — Transactions per second (default: 10)
#   DURATION       — Test duration in seconds (default: 60)
#   TOTAL          — Total transactions (overrides DURATION if set)
#   MNEMONIC       — BIP39 mnemonic phrase
#
# Examples:
#   ./run-loadtest.sh
#   RATE=50 DURATION=30 ./run-loadtest.sh
#   TOTAL=1000 RATE=25 ./run-loadtest.sh

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CLI="npx tsx $SCRIPT_DIR/src/index.ts"

# Defaults
NODE_URL="${NODE_URL:-ws://localhost:35998}"
NETWORK_ID="${NETWORK_ID:-69}"
RATE="${RATE:-20}"
DURATION="${DURATION:-120}"

# Default test mnemonic (same one used by the ZRC-321 CLI demos)
# Replace this with your own mnemonic for your devnet
MNEMONIC="${MNEMONIC:-abstract affair idle position alien fluid board ordinary exist afraid chapter wood wood guide sun walnut crew perfect place firm poverty model side million}"

# Build the command
CMD="$CLI loadtest --node $NODE_URL --network-id $NETWORK_ID --mnemonic \"$MNEMONIC\" --rate $RATE"

if [ -n "${TOTAL:-}" ]; then
  CMD="$CMD --total $TOTAL"
else
  CMD="$CMD --duration $DURATION"
fi

echo "=== Zenon Network Load Test ==="
echo "  Node:        $NODE_URL"
echo "  Network ID:  $NETWORK_ID"
echo "  Rate:        $RATE tx/sec"
if [ -n "${TOTAL:-}" ]; then
  echo "  Total:       $TOTAL transactions"
else
  echo "  Duration:    $DURATION seconds"
fi
echo ""
echo "Starting in 3 seconds... (Ctrl+C to cancel)"
sleep 3

eval "$CMD"
