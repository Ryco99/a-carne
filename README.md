# A Carne - O Jogo

Jogo de perguntas e batalha baseado no romance *A Carne* (1888), de Júlio Ribeiro.
Você joga como Lenita e enfrenta o Coronel Barbosa, Manuel Barbosa e A Sociedade.
Cada ação só funciona se você acertar uma pergunta sobre o livro.

Feito com Python, Flask, HTML, CSS e JavaScript.

## Como rodar (Linux)

Dentro da pasta do projeto:

    ./run.sh

Ou na mão:

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python app.py

Se der erro no `venv`: `sudo apt install python3-venv python3-pip`.
Depois abra http://127.0.0.1:5000 e use Ctrl+C no terminal para parar.

## Arquivos

- `app.py`: rotas do Flask e sessão da partida
- `game.py`: regras do jogo (ações, turnos, inimigos)
- `questions.py`: as 35 perguntas
- `templates/index.html`: telas
- `static/style.css` e `static/game.js`: visual e eventos
- `static/sprites/`: imagens dos personagens e ícones
- `static/music/`: músicas em loop (título, lutas e derrota)
- `static/sounds/`: efeitos sonoros (botão SOM no canto liga/desliga)

## Referências

Academia Brasileira de Letras (biografia e bibliografia de Júlio Ribeiro) e o texto da obra no Domínio Público.

Sprites, ícones e sons: Kenney (kenney.nl), pacotes Tiny Dungeon, Game Icons, Interface Sounds e RPG Audio, licença CC0 (domínio público).
Personagens e ícones adaptados pelo grupo (chapéu do Coronel, casaco do Manuel, coração, ampulheta e pena desenhados à mão em pixel art).

## Publicar na internet (Render)

O projeto inclui `render.yaml` e `DEPLOY_RENDER.md` para criar uma hospedagem pública gratuita no Render. Envie os arquivos para a raiz de um repositório GitHub e siga o guia `DEPLOY_RENDER.md`. O serviço usa Gunicorn para produção.
