# Estilo Claude V01

Criativo de **venda de ingressos** (workshop / lançamento pago) para Reels, Stories e Meta Ads. Herda a estrutura do [Lima Black](lima-black.md) (câmera cheia, telas de tipografia gigante, chips inclinados) e troca a identidade: grafite quente, creme e o **coral do Claude**, iguais aos da página de vendas do workshop.

- **Nasceu de:** Lima Black + página "Workshop Claude para DBAs · 7ª edição" (cores e fontes lidas do CSS da página, em 2026-12-26).
- **Status:** ficha criada em 2026-12-26; cenas do primeiro vídeo, **009.ADv004bEd07**, aprovadas no mesmo dia.
- **Código-modelo:** peças em [src/estilos/claude-v01.tsx](../src/estilos/claude-v01.tsx); uso completo, vertical e quadrado, em [src/videos/adv004b/ADv004b.tsx](../src/videos/adv004b/ADv004b.tsx). Variações com outra abertura: [src/videos/adv004a/ADv004a.tsx](../src/videos/adv004a/ADv004a.tsx) (009.ADv004aEd07) e [src/videos/adv004c/ADv004c.tsx](../src/videos/adv004c/ADv004c.tsx) (009.ADv004cEd07).
- **Entregas:** vertical 9:16 e quadrado 1:1.
- **Versão com mais animação:** [Claude Motion V1](claude-motion-v1.md).

## Identidade visual

| Item | Valor |
|---|---|
| Fundo das telas escuras | `#141413` (grafite quente), com brilho radial coral suave (`rgba(217,119,87,.16)`) |
| Fundo das telas claras | `#FAF9F5` (creme), com grade fina `rgba(20,20,19,.05)`, como na página |
| Destaque | `#D97757` (coral do Claude): palavra-chave, chips, checks, seta. Uma palavra em destaque por tela |
| Coral em texto sobre creme | `#B4532E` (o coral puro sobre creme não tem contraste suficiente) |
| Texto sobre coral | `#141413` (branco sobre o coral puro fica fraco: contraste 3,0) |
| Texto comum | `#FAF9F5` no escuro; `#141413` no claro |
| Pílula de CTA | terracota `#B4532E` com letra creme e contorno `#E59472`, uso único |
| Títulos | **Inter** 800/900, espaçamento fechado |
| Rótulos e complementos | **JetBrains Mono** 600 ("01 / DIAGNÓSTICO"), o toque técnico da página |
| Legenda | Inter 600, minúscula, creme, palavra ainda não dita apagada |

Não usa lima, verde nem azul de destaque. O logotipo do Claude **não é redesenhado**: só entra se houver o arquivo oficial em `prints/`.

## O que muda em relação ao Lima Black

- **Telas claras e escuras se alternam:** escura para tensão (objeção, ameaça), creme para virada e solução. No máximo duas telas seguidas sem o rosto.
- **Chips** com cantos de 14 px e rotação de **-2°** (mais sóbrio que os -4° do Lima).
- **B-roll** com véu grafite de 35–50% e leve tom quente, para as cenas de banco de imagens combinarem com a paleta.
- **SSMS** em tela dividida ou cheia, corte fixo, contorno coral, sem legenda por cima.

## Som

Regra nascida de correção do usuário (2026-12-26): os efeitos dos vídeos anteriores ficaram **muito altos**.

| Som | Volume no Lima Black (008) | Volume no Claude V01 |
|---|---|---|
| whoosh | 0,144 | **0,030** |
| impacto | 0,176 | **0,017** |
| pop | 0,096 | **0,024** |
| check | 0,120 | **0,027** |
| swish | 0,160 | **0,034** |
| riser | 0,120 | não usa |

São de 12 a 20 dB a menos: cada efeito fica ao menos 18 dB abaixo da voz, medido no vídeo renderizado (o Remotion toca os efeitos ~3 dB acima do cálculo feito só com os arquivos). Só em **transições e batidas principais** (cerca de 20 por vídeo de 90 s, não um por elemento). Antes de entregar, conferir com `volumedetect` que os efeitos ficam ao menos 18 dB abaixo da voz.

## Final padrão (Método W)

Todo vídeo de venda termina com o clipe de encerramento do lançamento (~10 s), **inteiro e sem edição**: nenhum texto, efeito ou corte por cima, com o áudio dele. Ele dá tempo para a pessoa decidir e tocar no link. Entra em corte seco depois da última palavra. No quadrado, usa-se a janela central do clipe (todo o texto cabe).
