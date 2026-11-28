#!/usr/bin/env bash
# EcoLinkr — Single command to run all backend services
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
node "$DIR/scripts/start-backend.js"
