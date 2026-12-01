# Publicar A Carne na internet (Render)

Este projeto usa Flask, então precisa ser publicado como um serviço Python (não como site estático).

## 1. Envie o projeto ao GitHub

1. Entre em https://github.com e crie um repositório novo chamado `a-carne`.
2. Deixe o repositório **Public** (ou conceda acesso ao Render se preferir mantê-lo privado).
3. Abra **Add file → Upload files**.
4. Extraia este ZIP e envie **o conteúdo desta pasta** para a raiz do repositório. O arquivo `render.yaml` deve aparecer na primeira página do repositório, ao lado de `app.py` e `requirements.txt` — não dentro de uma subpasta.
5. Confirme em **Commit changes**.

## 2. Crie o serviço no Render

1. Entre em https://render.com e conecte sua conta GitHub quando solicitado.
2. No painel, clique em **New → Blueprint**.
3. Selecione o repositório `a-carne` e a branch `main`.
4. Confira se aparece o serviço `a-carne-jogo` com plano **Free** e clique em **Deploy Blueprint**.
5. Aguarde o deploy terminar e o serviço aparecer como **Live**. Abra o endereço `https://...onrender.com` mostrado no painel.

O `render.yaml` já configura o servidor Gunicorn, o plano gratuito e uma chave secreta aleatória para as sessões do Flask.

## Observações

- Qualquer pessoa com o link poderá abrir o jogo em um navegador moderno, em um computador com internet. Não é necessário instalar Python.
- No plano grátis, o Render desliga o serviço após 15 minutos sem visitas. A primeira visita depois disso pode levar cerca de um minuto para iniciar.
- As partidas ficam na memória do servidor; uma reinicialização do serviço pode reiniciar partidas em andamento. Isso não afeta os arquivos do jogo.
- Para atualizar o jogo depois, envie/registre as alterações no GitHub; o Render pode publicar automaticamente a nova versão.
