# Links do Dr. Ramom Mesquita

Página de links (estilo Linktree) do Dr. Ramom Mesquita, Cirurgião-Dentista em Fortaleza (CRO/CE 15347): foto, marca RM, botões para WhatsApp, agendamento online, procedimentos, Instagram e localização.

Site estático, sem build:

- `index.html`: conteúdo da página
- `style.css`: visual (as cores da marca ficam no topo, em `:root`)
- `js/main.js`: animações com GSAP (carregado por CDN)
- `js/dente3d.js`: molar 3D feito em código com Three.js (carregado por CDN). Se o aparelho não tiver WebGL, ele simplesmente não aparece
- `assets/ramom.webp`: foto recortada
- `assets/logo-branca.png` e `assets/logo-azul.png`: logo RM
- Fontes: Bodoni Moda (monograma RM), Tenor Sans (nome), Montserrat SemiBold (procedimentos) pelo Google Fonts, e PT Sans (textos) em `assets/fonts/`

## O que ainda falta

O cartão "Agendamento online" leva ao WhatsApp por enquanto; quando houver um sistema de agendamento, é só trocar o link.

Procure por `TODO` e `[colchetes]` no `index.html`:

- endereço e link do Google Maps do consultório

## Ver localmente

Rode `python3 -m http.server` nesta pasta e acesse http://localhost:8000 (o dente 3D precisa de servidor, não abre direto do arquivo).

## Publicar

Funciona em qualquer hospedagem estática (GitHub Pages, Vercel, Netlify).
