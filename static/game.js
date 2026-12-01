const $ = (id) => document.getElementById(id);
let jogo = null;
let ultimaAcao = null; // o que o jogador acabou de pedir (para escolher o som)

// ---- Sons (static/sounds/) ----
let mudo = localStorage.getItem("mudo") === "1";
const cacheSom = {};

function som(nome, atraso = 0) {
  if (mudo) return;
  setTimeout(() => {
    if (!cacheSom[nome]) {
      cacheSom[nome] = new Audio(`/static/sounds/${nome}.ogg`);
      cacheSom[nome].volume = 0.5;
    }
    const s = cacheSom[nome].cloneNode();
    s.volume = 0.5;
    s.play().catch(() => {}); // o navegador pode bloquear antes do primeiro clique
  }, atraso);
}

function tocarSons(antigo, novo) {
  const acao = ultimaAcao;
  // Começo de partida
  if (acao === "iniciar") {
    som("game_start");
    som("entrance_" + ENTRADA[novo.enemy.name], 350);
    return;
  }
  if (!antigo) return;

  // Pergunta apareceu
  if (novo.phase === "answering" && antigo.phase !== "answering") {
    som("question_open");
    return;
  }
  if (antigo.phase !== "answering") return;

  // Resposta enviada
  const certo = novo.result && novo.result.correct;
  som(certo ? "answer_correct" : "answer_wrong");
  let t = 350;
  if (certo) {
    const acaoPedida = antigo.pendingAction || "";
    if (acaoPedida === "attack") som("attack", t);
    if (acaoPedida === "skill") { som("argument_a", t); som("argument_b", t + 350); }
    if (acaoPedida === "defend") som("defend", t);
    if (acaoPedida === "heal") som("heal", t);
    t += 500;
  }
  const trocouLuta = novo.fight !== antigo.fight;
  if (novo.enemy.hp < antigo.enemy.hp || trocouLuta) som("enemy_hit", t);
  if (trocouLuta) {
    som("enemy_defeated", t + 300);
    som("recovery", t + 800);
    som("battle_transition", t + 1300);
    som("entrance_" + ENTRADA[novo.enemy.name], t + 1800);
    return;
  }
  if (novo.phase === "won") { som("enemy_defeated", t + 300); som("victory", t + 900); return; }
  if (novo.hp < antigo.hp) {
    som(antigo.pendingAction === "defend" && certo ? "blocked_hit" : "player_hit", t + 450);
  }
  if (novo.phase === "lost") som("defeat", t + 1100);
  if (antigo.cooldown > 0 && novo.cooldown === 0) som("ready", t + 900);
}


// ---- Músicas (static/music/), sempre em loop ----
let faixaAtual = null;   // qual música deveria estar tocando
let player = null;

function musica(nome) {
  if (nome === faixaAtual) return;
  faixaAtual = nome;
  if (player) { player.pause(); player = null; }
  if (!nome) return;
  player = new Audio(`/static/music/${nome}.mp3`);
  player.loop = true;
  player.volume = 0.3;
  if (!mudo) player.play().catch(() => {}); // se o navegador bloquear, toca no primeiro clique
}

function retomarMusica() {
  if (player && !mudo && player.paused) player.play().catch(() => {});
}

const ENTRADA = { "Coronel Barbosa": "coronel", "Manuel Barbosa": "manuel", "A Sociedade": "sociedade" };

const NOMES = { attack: "Ataque", skill: "Argumento", defend: "Defesa", heal: "Curar" };

// Cada ícone é uma imagem em static/sprites/
const ICONES = { attack: "ataque", skill: "argumento", defend: "defesa", heal: "curar" };
const SPRITE_INIMIGO = {
  "Coronel Barbosa": "coronel",
  "Manuel Barbosa": "manuel",
  "A Sociedade": "sociedade",
};

function icone(nome, classe = "ico") {
  return `<img class="${classe}" src="/static/sprites/${nome}.png" alt="">`;
}

async function pedir(url, dados) {
  const opcoes = { method: dados ? "POST" : "GET" };
  if (dados) opcoes.body = new URLSearchParams(dados);
  if (url === "/iniciar") ultimaAcao = "iniciar";
  if (url === "/acao") ultimaAcao = dados.acao;
  try {
    const resp = await fetch(url, opcoes);
    const json = await resp.json();
    if (json.error) aviso(json.error);
    if (json.game !== undefined) atualizar(json.game);
  } catch (e) {
    aviso("Não consegui falar com o servidor.");
  }
}

function aviso(texto) {
  som("ui_error");
  const el = $("aviso");
  el.textContent = texto;
  el.hidden = false;
  setTimeout(() => (el.hidden = true), 2500);
}

function mostrar(id) {
  ["inicio", "batalha", "fim"].forEach((t) => ($(t).hidden = t !== id));
}

function atualizar(novo) {
  const antigo = jogo;
  jogo = novo;
  if (!jogo) { musica("tema"); return mostrar("inicio"); }
  if (antigo && antigo.phase === "choose" && jogo.phase === "answering") jogo.pendingAction = ultimaAcao;
  else if (antigo && antigo.pendingAction && jogo.phase === "answering") jogo.pendingAction = antigo.pendingAction;
  tocarSons(antigo, jogo);

  if (jogo.phase === "won" || jogo.phase === "lost") {
    const ganhou = jogo.phase === "won";
    musica(ganhou ? null : "derrota");
    $("fim-titulo").textContent = ganhou ? "VOCÊ VENCEU" : "FIM DE JOGO";
    $("fim-texto").textContent = ganhou
      ? "Lenita enfrentou a fazenda e a sociedade. Boa leitura!"
      : "Releia o livro e tente de novo.";
    return mostrar("fim");
  }

  mostrar("batalha");
  musica("luta");
  $("fase").textContent = `Desafio ${jogo.fight} de ${jogo.total}`;
  $("inimigo-nome").textContent = jogo.enemy.name;
  $("inimigo-desc").textContent = jogo.enemy.desc;
  const arquivo = SPRITE_INIMIGO[jogo.enemy.name];
  $("img-inimigo").src = `/static/sprites/${arquivo}.png`;
  $("img-inimigo").alt = jogo.enemy.name;
  $("sprite-inimigo").classList.toggle("grupo", arquivo === "sociedade");
  $("inimigo-barra").style.width = (jogo.enemy.hp / jogo.enemy.max_hp) * 100 + "%";
  $("inimigo-hp").textContent = `${jogo.enemy.hp}/${jogo.enemy.max_hp}`;
  $("jogador-barra").style.width = (jogo.hp / jogo.max_hp) * 100 + "%";
  $("jogador-hp").textContent = `${jogo.hp}/${jogo.max_hp}`;

  desenharMenu();
  desenharPergunta();
  desenharFeedback();
  $("log").innerHTML = jogo.log.map((l) => `<div>> ${l}</div>`).join("");

  if (antigo && jogo.hp < antigo.hp) $("batalha").classList.add("tremer");
  setTimeout(() => $("batalha").classList.remove("tremer"), 300);
}

function desenharMenu() {
  const escolhendo = jogo.phase === "choose";
  $("menu").hidden = !escolhendo;
  $("menu").innerHTML = "";
  for (const [acao, nome] of Object.entries(NOMES)) {
    let extra = "";
    let bloqueado = false;
    if (acao === "skill" && jogo.cooldown > 0) { extra = `${icone("recarga")} ${jogo.cooldown}`; bloqueado = true; }
    if (acao === "heal") { extra = `x${jogo.heals}`; bloqueado = jogo.heals <= 0; }
    const botao = document.createElement("button");
    botao.className = "acao";
    botao.innerHTML = `${icone(ICONES[acao])} <span>${nome}</span> <small>${extra}</small>`;
    botao.disabled = bloqueado;
    botao.addEventListener("click", () => pedir("/acao", { acao }));
    $("menu").appendChild(botao);
  }
}

function desenharPergunta() {
  const form = $("form-pergunta");
  form.hidden = !jogo.question;
  if (!jogo.question) return;
  $("categoria").textContent = jogo.question.cat;
  $("pergunta").textContent = jogo.question.text;
  $("alternativas").innerHTML = "";
  jogo.question.options.forEach((texto, i) => {
    const botao = document.createElement("button");
    botao.type = "submit";
    botao.name = "escolha";
    botao.value = i;
    botao.textContent = texto;
    $("alternativas").appendChild(botao);
  });
}

function desenharFeedback() {
  const r = jogo.result;
  const el = $("feedback");
  if (!r) { el.className = ""; el.innerHTML = ""; return; }
  el.className = r.correct ? "certo" : "errado";
  el.innerHTML = `<strong>${icone(r.correct ? "certo" : "errado", "ico-fb")} ${r.correct ? "Certo!" : "Errado."}</strong>
    <div>${r.question}</div>
    <div>Resposta: ${r.answer}</div>
    <small>${r.explanation}</small>`;
}

// Formulário da pergunta: o botão clicado diz qual alternativa foi escolhida
$("form-pergunta").addEventListener("submit", (evento) => {
  evento.preventDefault();
  pedir("/responder", { escolha: evento.submitter.value });
});

$("btn-jogar").addEventListener("click", () => pedir("/iniciar", {}));
$("btn-de-novo").addEventListener("click", () => pedir("/iniciar", {}));
pedir("/estado");

// Clique sonoro em todos os botões + botão de mudo
document.addEventListener("click", (e) => {
  retomarMusica();
  if (e.target.closest("button") && e.target.id !== "btn-som") som("ui_click");
});
function desenharSom() { $("btn-som").textContent = mudo ? "SOM: OFF" : "SOM: ON"; }
$("btn-som").addEventListener("click", () => {
  mudo = !mudo;
  localStorage.setItem("mudo", mudo ? "1" : "0");
  if (mudo && player) player.pause(); else retomarMusica();
  desenharSom();
});
desenharSom();
