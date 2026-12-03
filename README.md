# Links do Dr. Ramom Mesquita

Página de links (estilo Linktree) do Dr. Ramom Mesquita, Cirurgião-Dentista em Fortaleza (CRO/CE 15347): foto, marca RM, botões para WhatsApp, agendamento online, procedimentos, Instagram e localização.

Site estático, sem build:

- `index.html`: conteúdo da página
- `style.css`: visual (as cores da marca ficam no topo, em `:root`)
- `js/main.js`: animações com GSAP (carregado por CDN)
- Selo "Agenda aberta": texto girando em círculo no topo, leva ao WhatsApp
- `assets/ramom.webp`: foto recortada
- `assets/logo-branca.png` e `assets/logo-azul.png`: logo RM
- Fontes: Bodoni Moda (monograma RM), Tenor Sans (nome), Montserrat SemiBold (procedimentos) pelo Google Fonts, e PT Sans (textos) em `assets/fonts/`

## O que ainda falta

O cartão "Agendamento online" leva ao WhatsApp por enquanto; quando houver um sistema de agendamento, é só trocar o link.

Procure por `TODO` e `[colchetes]` no `index.html`:

- endereço e link do Google Maps do consultório

## Ver localmente

Rode `python3 -m http.server` nesta pasta e acesse http://localhost:8000 .

## Publicar na Vercel

O repositório já está pronto: é um site estático, sem build, e o `vercel.json` só ajusta cache e cabeçalhos.

1. Entre em https://vercel.com/new e faça login com o GitHub.
2. Em "Import Git Repository", escolha `linktr.ee_Dr.Ramon` e clique em Import.
3. Deixe "Framework Preset" como **Other**, sem Build Command e sem Output Directory.
4. Clique em **Deploy**. Em cerca de um minuto sai um link `*.vercel.app`.
5. (Opcional) Em Settings > Domains, ligue um domínio próprio.

Depois disso, cada atualização enviada para o branch `main` publica sozinha.
