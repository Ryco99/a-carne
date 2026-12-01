import random
from questions import QUESTIONS

ENEMIES = [
    {"name": "Coronel Barbosa", "hp": 40, "dmg": (5, 9),
     "desc": "Dono da fazenda, defende a ordem e os costumes."},
    {"name": "Manuel Barbosa", "hp": 50, "dmg": (7, 11),
     "desc": "Engenheiro culto que vivia na Europa. Entre ele e Lenita há desejo e conflito."},
    {"name": "A Sociedade", "hp": 65, "dmg": (8, 13),
     "desc": "A hipocrisia e as convenções do fim do Império."},
]

ACTIONS = {
    "attack": "Ataque",
    "skill": "Argumento (forte, recarga 3)",
    "defend": "Defesa",
    "heal": "Curar",
}


class GameError(Exception):
    pass


def log(state, text):
    state["log"].append(text)
    del state["log"][:-8]


def new_game():
    state = {"phase": "choose", "fight": 0, "hp": 60, "max_hp": 60, "heals": 2,
             "cooldown": 0, "defending": False, "pending": None, "result": None,
             "used": [], "log": []}
    start_fight(state)
    return state


def start_fight(state):
    enemy = ENEMIES[state["fight"]]
    state["enemy_hp"] = enemy["hp"]
    state["phase"] = "choose"
    log(state, f"{enemy['name']} aparece!")


def choose(state, action):
    if state["phase"] != "choose":
        raise GameError("Não dá para agir agora.")
    if action not in ACTIONS:
        raise GameError("Ação inválida.")
    if action == "skill" and state["cooldown"] > 0:
        raise GameError("Argumento ainda em recarga.")
    if action == "heal" and state["heals"] <= 0:
        raise GameError("Você não tem mais curas.")

    livres = [q for q in QUESTIONS if q["id"] not in state["used"]]
    if not livres:
        state["used"] = []
        livres = QUESTIONS
    q = random.choice(livres)
    state["used"].append(q["id"])

    options = [q["correct"]] + list(q["wrongs"])
    random.shuffle(options)
    state["pending"] = {"action": action, "qid": q["id"], "options": options,
                        "correct": options.index(q["correct"])}
    state["phase"] = "answering"


def answer(state, choice):
    p = state["pending"]
    if state["phase"] != "answering" or p is None:
        raise GameError("Não há pergunta para responder.")
    if not 0 <= choice < len(p["options"]):
        raise GameError("Alternativa inválida.")

    q = next(x for x in QUESTIONS if x["id"] == p["qid"])
    certo = choice == p["correct"]
    state["result"] = {"correct": certo, "question": q["text"],
                       "answer": q["correct"], "explanation": q["explanation"]}
    state["pending"] = None

    if certo:
        run_action(state, p["action"])
    else:
        log(state, "Resposta errada: você perdeu o turno.")

    if state["enemy_hp"] <= 0:
        end_fight(state)
        return
    enemy_turn(state)
    if state["hp"] <= 0:
        state["hp"] = 0
        state["phase"] = "lost"
        return
    state["cooldown"] = max(0, state["cooldown"] - 1)
    state["phase"] = "choose"


def run_action(state, action):
    if action == "attack":
        dano = random.randint(9, 12)
        state["enemy_hp"] -= dano
        log(state, f"Você causou {dano} de dano.")
    elif action == "skill":
        state["enemy_hp"] -= 20
        state["cooldown"] = 4  # desconta 1 no fim deste turno
        log(state, "Seu argumento acertou em cheio: 20 de dano.")
    elif action == "defend":
        state["defending"] = True
        log(state, "Você se prepara para o golpe.")
    elif action == "heal":
        state["heals"] -= 1
        ganho = min(20, state["max_hp"] - state["hp"])
        state["hp"] += ganho
        log(state, f"Você recuperou {ganho} de vida.")


def enemy_turn(state):
    enemy = ENEMIES[state["fight"]]
    dano = random.randint(*enemy["dmg"])
    if state["defending"]:
        dano //= 2
        state["defending"] = False
    state["hp"] -= dano
    log(state, f"{enemy['name']} causou {dano} de dano em você.")


def end_fight(state):
    log(state, f"{ENEMIES[state['fight']]['name']} foi derrotado!")
    if state["fight"] == len(ENEMIES) - 1:
        state["phase"] = "won"
        return
    state["fight"] += 1
    state["hp"] = min(state["max_hp"], state["hp"] + 15)
    state["cooldown"] = 0
    start_fight(state)


def view(state):
    enemy = ENEMIES[state["fight"]]
    pergunta = None
    if state["pending"]:
        q = next(x for x in QUESTIONS if x["id"] == state["pending"]["qid"])
        pergunta = {"text": q["text"], "cat": q["cat"],
                    "options": state["pending"]["options"]}
    return {
        "phase": state["phase"], "fight": state["fight"] + 1, "total": len(ENEMIES),
        "hp": state["hp"], "max_hp": state["max_hp"], "heals": state["heals"],
        "cooldown": state["cooldown"],
        "enemy": {"name": enemy["name"], "desc": enemy["desc"],
                  "hp": max(0, state["enemy_hp"]), "max_hp": enemy["hp"]},
        "question": pergunta, "result": state["result"], "log": state["log"],
    }
