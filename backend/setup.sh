#!/bin/bash
# Backend setup for local development
set -e

cd "$(dirname "$0")"

# Find a Python >= 3.11 interpreter
PYTHON=""
for candidate in python3.13 python3.12 python3.11 python3; do
    if command -v "$candidate" >/dev/null 2>&1 && \
       "$candidate" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)'; then
        PYTHON="$candidate"
        break
    fi
done

if [ -z "$PYTHON" ]; then
    echo "Error: Python 3.11 or newer is required." >&2
    exit 1
fi
echo "Using $($PYTHON --version)"

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    "$PYTHON" -m venv venv
fi

source venv/bin/activate

echo "Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "Created .env from .env.example - fill in your API keys before starting the server."
fi

python -c "from main import app" >/dev/null
echo "Setup complete. Start the API with:"
echo "  source venv/bin/activate && uvicorn main:app --reload --port 8000"
