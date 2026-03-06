#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT_NAME="duoshujuyuanyibiaopan"
OUT_DIR="$ROOT_DIR/release"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$OUT_DIR/${PROJECT_NAME}_release_${TIMESTAMP}.tar.gz"

mkdir -p "$OUT_DIR"

# 仅打包业务源码与必要配置，不包含测试与缓存产物。
tar -czf "$OUT_FILE" \
  --exclude='.git' \
  --exclude='.github' \
  --exclude='release' \
  --exclude='frontend/node_modules' \
  --exclude='frontend/dist' \
  --exclude='frontend/test.js' \
  --exclude='frontend/test.cjs' \
  --exclude='**/__pycache__' \
  --exclude='**/.pytest_cache' \
  --exclude='**/.mypy_cache' \
  --exclude='**/.ruff_cache' \
  --exclude='**/*.pyc' \
  --exclude='**/*.pyo' \
  --exclude='**/venv' \
  --exclude='**/.venv' \
  --exclude='**/target' \
  --exclude='**/tests' \
  --exclude='**/test' \
  --exclude='data/mysql/*' \
  --exclude='data/redis/*' \
  --exclude='mb2.docx' \
  --exclude='*.docx' \
  --exclude='Prompt.md' \
  --exclude='user_rule.md' \
  -C "$ROOT_DIR" .

echo "Release package created: $OUT_FILE"
