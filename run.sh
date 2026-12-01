#!/bin/bash
# Cria o ambiente virtual (se não existir), instala o Flask e liga o jogo.
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv || { echo "Rode: sudo apt install python3-venv python3-pip"; exit 1; }
.venv/bin/pip install -q -r requirements.txt
echo "Abra http://127.0.0.1:5000 no navegador (Ctrl+C para parar)"
.venv/bin/python app.py
