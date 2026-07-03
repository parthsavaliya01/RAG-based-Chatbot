#!/usr/bin/env bash
set -e

python -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

echo "Backend dependencies installed."
cd frontend
npm install
cd ..
echo "Frontend dependencies installed."
