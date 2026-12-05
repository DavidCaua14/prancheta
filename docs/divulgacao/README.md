# Redes sociais — perfis do Prancheta (X e TikTok)

Artes geradas pela página interna `/lab/divulgacao` (mesmas fontes, cores e ilustrações do jogo).
Para refazer depois de mudar algo: abra `/lab/divulgacao` com o jogo rodando e tire o print de cada quadro
(cada um já tem o tamanho exato), ou peça para o Claude exportar de novo.

## Parte 1 — Nome e @

| Rede | Nome de exibição | @ (usuário) |
|---|---|---|
| X (Twitter) | `Prancheta ⚽` | `@jogueprancheta` |
| TikTok | `Prancheta ⚽` | `@jogueprancheta` |

O perfil é da marca **Prancheta** (os dois jogos: Online e Temporadas), por isso o nome não leva "Online".
`@pranchetaonline` já existe no X; o escolhido foi `@jogueprancheta`. Outras opções (o X aceita no máximo 15 caracteres: letras, números e `_`):
`@pranchetafut`, `@pranchetajogos`, `@pranchetagames`, `@jogueprancheta`, `@pranchetabr`. Use o mesmo @ nas duas redes.

## Parte 2 — Bio e link

- **X** (até 160 caracteres):
  `Jogos de técnico de futebol ⚽📋 Online: enfrente técnicos de verdade, ao vivo. Temporadas: carreira com clubes reais. Grátis, no navegador.`
- **TikTok** (até 80 caracteres):
  `Jogos de técnico de futebol ⚽ Grátis, no navegador 👇`
- **Link** (nas duas): `https://prancheta-two.vercel.app` (o Online). O Temporadas vai nas postagens e no post fixado.

## Parte 3 — Foto de perfil (X e TikTok)

- Recomendada: `perfil-logo.png` (a prancheta). Reconhecível mesmo pequena, igual ao ícone do jogo.
- Alternativa: `perfil-mascote.png` (a mascote) — boa para o TikTok, se quiser um rosto.
- Tamanho: 1000 × 1000. As duas redes cortam em círculo; nada importante fica perto das bordas.

## Parte 4 — Capa do X

- `capa-x.png` (1500 × 500, o tamanho pedido pelo X).
- O texto fica no centro: no computador a foto de perfil cobre o canto de baixo à esquerda, e no celular o X corta
  um pouco de cima e de baixo — nada importante fica nessas áreas.
- O TikTok não tem capa.

## Sobre o "Brasfoot"

"Brasfoot" é marca de outro jogo. Para não arriscar denúncia de marca (que pode derrubar o perfil), o nome, o @, a bio,
a foto e a capa NÃO usam a palavra — falam em "manager clássico do PC". A comparação fica nas postagens e vídeos,
como referência: "Se você jogava Brasfoot no PC...", "Lembra do Brasfoot? Imagina ele online e ao vivo".

## Vídeo curto do TikTok (`prancheta-tiktok.mp4`)

- 19 s, 1080 × 1920 (9:16), 30 fps, com trilha original (sem direitos de terceiros).
- Cenas: gancho ("Se você jogava Brasfoot no PC...") → criar o clube → tática → jogo ao vivo → leilão → pacote com
  Fenômeno → Várzea à Liga das Lendas → chamada ("Grátis, no navegador · Link no perfil").
- Textos curtos no topo; telas do jogo inteiras, numa moldura de celular,, centralizadas e fora das áreas que o TikTok cobre
  (botões à direita e legenda embaixo).
- Como refazer: capturar as telas em `public/promo-video/` (430 × 760, escala 3), abrir `/lab/video` e exportar cada
  cena (`data-scene`) em PNG para uma pasta `scenes/`, depois `python3 scripts/promo/build.py <pasta>` (gera a música
  com `music.py` e monta o vídeo com ffmpeg).
