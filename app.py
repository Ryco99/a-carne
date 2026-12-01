import os
import uuid

from flask import Flask, jsonify, render_template, request, session

import game

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "troque-essa-chave")

# O estado fica no servidor para o jogador não ver a resposta certa.
PARTIDAS = {}


def partida():
    state = PARTIDAS.get(session.get("id"))
    if state is None:
        raise game.GameError("Nenhuma partida em andamento.")
    return state


@app.errorhandler(game.GameError)
def erro(e):
    return jsonify({"error": str(e)}), 400


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/estado")
def estado():
    state = PARTIDAS.get(session.get("id"))
    return jsonify({"game": game.view(state) if state else None})


@app.route("/iniciar", methods=["POST"])
def iniciar():
    PARTIDAS.pop(session.get("id"), None)
    session["id"] = uuid.uuid4().hex
    PARTIDAS[session["id"]] = game.new_game()
    return jsonify({"game": game.view(PARTIDAS[session["id"]])})


@app.route("/acao", methods=["POST"])
def acao():
    state = partida()
    game.choose(state, request.form.get("acao"))
    return jsonify({"game": game.view(state)})


@app.route("/responder", methods=["POST"])
def responder():
    state = partida()
    try:
        escolha = int(request.form.get("escolha", ""))
    except ValueError:
        raise game.GameError("Escolha uma alternativa.")
    game.answer(state, escolha)
    return jsonify({"game": game.view(state)})


if __name__ == "__main__":
    # debug só liga se pedir: DEBUG=1 python app.py
    app.run(debug=os.environ.get("DEBUG") == "1")
