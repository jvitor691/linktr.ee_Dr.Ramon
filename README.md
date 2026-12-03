# Links do Dr. Ramon

Página de links (estilo Linktree) do Dr. Ramon: foto, nome, especialidade e botões para WhatsApp, agendamento online, Instagram e endereço do consultório.

É um site estático, sem build: só `index.html`, `style.css` e a pasta `assets/`.

## Como editar

- Os dados que ainda faltam estão no `index.html` marcados com `TODO` e entre `[colchetes]`.
- A foto vai em `assets/foto.jpg` (quadrada, pelo menos 400x400). Sem ela, aparece a inicial "R".
- As cores ficam no topo do `style.css`, nas variáveis `:root`.

## Ver localmente

Abra o `index.html` no navegador, ou rode `python3 -m http.server` na pasta e acesse http://localhost:8000.

## Publicar

Funciona em qualquer hospedagem estática (GitHub Pages, Vercel, Netlify).
