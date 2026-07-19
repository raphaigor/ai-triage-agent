#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../tools-api"
npm run dev
