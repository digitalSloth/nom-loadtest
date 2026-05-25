#!/usr/bin/env bash
set -euo pipefail

# Read the current dynamic plasma configuration from chain
# Usage: ./run-plasma-get.sh [options]
#
# Options (all optional, with defaults):
#   NODE_URL       — WebSocket URL of the Zenon node (default: ws://localhost:35998)
#   NETWORK_ID     — Network ID (default: 69)
#
# Examples:
#   ./run-plasma-get.sh
#   NODE_URL=ws://10.0.0.5:35998 ./run-plasma-get.sh

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CLI="npx tsx $SCRIPT_DIR/src/index.ts"

NODE_URL="${NODE_URL:-ws://localhost:35998}"
NETWORK_ID="${NETWORK_ID:-69}"

CMD="$CLI plasma-get --node $NODE_URL --network-id $NETWORK_ID"

echo "=== Dynamic Plasma Config ==="
echo "  Node:        $NODE_URL"
echo "  Network ID:  $NETWORK_ID"
echo ""

eval "$CMD"
