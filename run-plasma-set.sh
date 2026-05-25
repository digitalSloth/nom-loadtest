#!/usr/bin/env bash
set -euo pipefail

# Update the dynamic plasma configuration on chain
# Usage: ./run-plasma-set.sh [options]
#
# Required environment variables:
#   MNEMONIC                  — BIP39 mnemonic for the governance address
#
# Required positional-style env vars (all five must be set):
#   MAX_BASE_PLASMA           — maxBasePlasmaInMomentum
#   FUSED_TARGET              — fusedPlasmaTarget
#   POW_TARGET                — powPlasmaTarget
#   MAX_PRICE_CHANGE          — maxPriceChangePercent
#   PRICE_DENOMINATOR         — priceChangeDenominator
#
# Optional:
#   NODE_URL                  — WebSocket URL (default: ws://localhost:35998)
#   NETWORK_ID                — Network ID (default: 69)
#   SENDER_INDEX              — HD index for sender wallet (default: 0)
#
# Examples:
#   MNEMONIC="word1 word2 ..." ./run-plasma-set.sh
#
# To reset to go-zenon defaults (200 tx/block):
#   MNEMONIC="..." MAX_BASE_PLASMA=4200000 FUSED_TARGET=1050000 POW_TARGET=1050000 MAX_PRICE_CHANGE=10 PRICE_DENOMINATOR=20 ./run-plasma-set.sh

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CLI="npx tsx $SCRIPT_DIR/src/index.ts"

MNEMONIC="${MNEMONIC:-abstract affair idle position alien fluid board ordinary exist afraid chapter wood wood guide sun walnut crew perfect place firm poverty model side million}"

MAX_BASE_PLASMA=8400000
FUSED_TARGET=2100000
POW_TARGET=2100000
MAX_PRICE_CHANGE=10
PRICE_DENOMINATOR=20

# Defaults
NODE_URL="${NODE_URL:-ws://localhost:35998}"
NETWORK_ID="${NETWORK_ID:-69}"
SENDER_INDEX="${SENDER_INDEX:-0}"

# Validate required vars
if [ -z "${MNEMONIC:-}" ]; then
  echo "Error: MNEMONIC is required (governance address mnemonic)"
  exit 1
fi
if [ -z "${MAX_BASE_PLASMA:-}" ] || [ -z "${FUSED_TARGET:-}" ] || [ -z "${POW_TARGET:-}" ] || [ -z "${MAX_PRICE_CHANGE:-}" ] || [ -z "${PRICE_DENOMINATOR:-}" ]; then
  echo "Error: all five plasma parameters must be set:"
  echo "  MAX_BASE_PLASMA, FUSED_TARGET, POW_TARGET, MAX_PRICE_CHANGE, PRICE_DENOMINATOR"
  exit 1
fi

CMD="$CLI plasma-set --node $NODE_URL --network-id $NETWORK_ID --mnemonic \"$MNEMONIC\" --sender-index $SENDER_INDEX --max-base-plasma $MAX_BASE_PLASMA --fused-target $FUSED_TARGET --pow-target $POW_TARGET --max-price-change $MAX_PRICE_CHANGE --price-denominator $PRICE_DENOMINATOR"

echo "=== Setting Dynamic Plasma Config ==="
echo "  Node:                  $NODE_URL"
echo "  Network ID:            $NETWORK_ID"
echo "  maxBasePlasmaInMomentum: $MAX_BASE_PLASMA"
echo "  fusedPlasmaTarget:     $FUSED_TARGET"
echo "  powPlasmaTarget:       $POW_TARGET"
echo "  maxPriceChangePercent: $MAX_PRICE_CHANGE"
echo "  priceChangeDenominator: $PRICE_DENOMINATOR"
echo ""
echo "Sending in 3 seconds... (Ctrl+C to cancel)"
sleep 3

eval "$CMD"
