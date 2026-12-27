# Estilo Claude Motion V1

Versão **híbrida com motion** do [Claude V01](claude-v01.md): o apresentador continua na tela e uma animação entra em cada ponto-chave da fala. Cores, fontes, legenda, volumes dos efeitos e final padrão são os do Claude V01; **leia também a ficha dele**. Aqui está só o que muda.

- **Nasceu de:** 009.ADv004cEd07, versão motion, aprovada pelo usuário em 2026-12-27 depois de assistir ao vídeo pronto.
- **Quando usar:** vídeo principal da campanha ou teste contra a versão simples. Para volume (várias aberturas do mesmo anúncio), usar o Claude V01.
- **Código:** peças em [src/estilos/claude-motion-v1.tsx](../src/estilos/claude-motion-v1.tsx); uso completo, vertical e quadrado, em [ADv004cMotion.tsx](../src/videos/adv004cmotion/ADv004cMotion.tsx) e [ADv001aEd07.tsx](../src/videos/adv001aed07/ADv001aEd07.tsx) (este traz as peças novas).
- **Entregas:** vertical 9:16 e quadrado 1:1, com `-motion-` no nome quando houver também a versão simples.

## Regras

- **Híbrido:** apresentador na tela em cerca de 80% do tempo, contando a tela dividida.
- **A animação ilustra a frase:** cada uma nasce na palavra dita (`palavras.json`), nunca antes, e explica o que está sendo falado.
- **Uma animação por ponto-chave.** Entre elas, câmera limpa com chamada e legenda.
- **Lugar fixo sobre a câmera:** a faixa de apoio, abaixo do queixo e da legenda. Rosto sempre livre.
- **Nada de número inventado:** barra e curva são ilustrativas, sem valores nem porcentagem.
- **Print real**, nunca conversa simulada, e só a área da conversa (sem menu lateral, nomes de projetos e conta).

## Peças

| Peça | Para falas como | Como se comporta |
|---|---|---|
| `DiasRiscados` | "dias contados", prazo acabando | Sete dias riscados um a um |
| Contador na pílula | "mais de 25 anos" | O número sobe e para na palavra dita |
| `LinhaDoTempo` | lista de fases ou evoluções | Cada ponto acende quando o item é dito; segue por cima das trocas de cena |
| `CurvaMonitor` | monitoramento, desempenho | Curva desenhada sobre o vídeo de números |
| `BarraConhecimento` | crescer, potencializar | Barra que enche; o rótulo entra na palavra dita |
| `FolhasCalendario` | datas do evento | Uma folha por dia, virando |
| `PrintClaude` | diagnóstico, resposta da IA | 2 ou 3 trechos do mesmo print, ampliados, com marca-texto |
| `DiagnosticoExecucao` | "de A até B" | Duas etiquetas ligadas por uma seta que se desenha |
| `Escudo` | segurança, proteção | Contorno se fecha e o check aparece |
| `TelaImagem` | metáfora, virada | Imagem gerada em tela cheia, com luz que apaga ou acende na palavra |
| `Relogio` | "em minutos" | O arco fecha e vira check |
| `Etiquetas` | "ao vivo e online", lista de públicos | Uma etiqueta por palavra dita |
| `DegrausLote` | lotes, preço que sobe | Três degraus, sem valores |
| `TituloTema` + `Segmentos` | lista de temas do curso | Tela dividida: título numerado e barra de progresso |
| `PlanoExecucao` | tuning de consulta | Plano com Scan que vira Seek |
| `Deadlock` | análise de deadlock | Duas sessões presas em círculo; uma é liberada |
| `TarefasAutomaticas` | automação de tarefas | Lista que se marca sozinha |
| `CincoArcos` | camadas de segurança | Contornos acendem sobre a imagem `camadas-seguranca` (prop `sobre` de `TelaImagem`) |
| `Conexao` (`src/videos/adv001ced07/`) | conectar A em B | A linha sai da primeira etiqueta e encaixa na segunda |
| `ConexaoTravada` (`src/videos/adv002ed07/pecas.tsx`, como as quatro abaixo) | "antes de conectar" | A linha para num cadeado |
| `AgendaDias` | programa por dia | Dois cartões; o tema entra quando é dito e o dia concluído ganha check |
| `PodeNaoPode` | permissões, controle | Lista em que cada item recebe check ou X |
| `PareceCorreta` | erro da IA, revisão técnica | Consulta com check que vira X e o motivo embaixo |
| `PlacaNome` | apresentação pessoal | Nome e cargo na faixa de apoio |

### Medidas que funcionaram

| Item | Vertical (1080×1920) | Quadrado (1080×1080) |
|---|---|---|
| Legenda (topo) | 1190 | 892 |
| Faixa de apoio (topo, escala) | 1330, 1 | 962, 0,62 |
| Escudo | na faixa | ao lado do rosto (x 112, y 332) |
| Print | em cima, câmera embaixo | em cima, câmera embaixo; na troca para o SSMS, lado a lado |
| Título sobre imagem | até 180 px para 8 letras ("NA NUVEM"), 205 px para "EVOLUIU." | os mesmos, com escala 0,8 |

- Em `TelaImagem` com fundo claro ou quente, usar `veu={0.86}`: o coral perde contraste sobre parede alaranjada.
- Nos dois formatos, etiqueta que cruza o caminho da câmera some e reaparece no lugar novo.

## Preparo, nesta ordem

1. Transcrição com tempo por palavra.
2. **Roteiro em tabela** para aprovar: tempo, fala, o que aparece na tela, animação e origem (código, arquivo do usuário, biblioteca ou imagem a gerar).
3. Conferir a [biblioteca](../projetos/_biblioteca/LEIA-ME.md) antes de pedir print ou gerar imagem.
4. Gerar o que faltar no Canva do usuário (2 a 3 imagens por vídeo).
5. Imagens paradas para aprovação, nos dois formatos. Só depois, o render.

### Print do Claude

Janela com cerca de 1000 px de largura e **letra grande**; resposta curta (até 5 linhas: diagnóstico em uma frase, depois um comando T-SQL). Mostrar só trechos: na largura do celular, cerca de 45 caracteres por linha.

**Claude Code com tabela:** janela o mais estreita possível, para as colunas ficarem próximas (aprovado no 010.ADv001aEd07: print de 957 px, tabela recortada em 660 px). Três trechos: pedido, "Executou … comandos" com marca-texto e tabela; cinco linhas no vertical, três no quadrado.

## Imagens geradas

Vertical 9:16, assunto no centro (o quadrado corta em cima e embaixo), terço superior limpo para o título, **sem texto, letras, números ou logotipos**, paleta grafite `#141413`, creme `#FAF9F5` e coral `#D97757`. No Canva: gerar em `PORTRAIT_9_16`, colocar num design auxiliar e exportar em PNG 1530×2720.

**Par antes e depois** (a virada mais forte do vídeo): a segunda imagem nasce **da primeira como referência**, para mesa, cadeira e luz ficarem no mesmo lugar.

> **Lugar, tom escuro:** Fotografia cinematográfica vertical 9:16 de [lugar], [composição levando ao centro], [elemento luminoso] em tom coral quente (#D97757). Fundo grafite quase preto (#141413), luz baixa, alto contraste, terço superior e centro limpos para receber título. Realista, lente 35 mm. Sem pessoas, sem texto, sem letras, sem números, sem logotipos.

> **Antes:** Fotografia cinematográfica vertical 9:16 de [ambiente] abandonado, vista de frente: [objetos centrais]. Uma única luz fria e fraca, poeira no ar, paleta grafite (#141413) e cinza quente, sensação de fim de uma era. Assunto no centro do quadro, terço superior escuro e limpo para título. Realista, lente 35 mm. Sem pessoas, sem texto, sem letras, sem números, sem logotipos.

> **Depois (com a anterior como referência):** Mantenha exatamente o mesmo enquadramento, os mesmos móveis, a mesma posição e a mesma perspectiva desta imagem. Transforme o ambiente: luz quente de fim de tarde em tom creme (#FAF9F5) e coral (#D97757), [versão moderna dos objetos], telas com gráficos abstratos desfocados e ilegíveis. Sensação de recomeço. Terço superior limpo para título. Realista. Sem pessoas, sem texto, sem letras, sem números, sem logotipos.
