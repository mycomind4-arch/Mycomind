#!/usr/bin/env sh
set -eu

INPUT="$1"
OUTPUT_DIR="$2"
mkdir -p "$OUTPUT_DIR"

# Replace this line with the installed provider command.
# The wrapper must write Markdown, JSON, JSONL, or DPIR JSON into OUTPUT_DIR.
provider-command "$INPUT" --output "$OUTPUT_DIR"
