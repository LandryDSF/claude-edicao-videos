# Orientações iniciais: como começar uma nova edição

Guia rápido para quando você quiser editar um vídeo novo e não lembrar onde fica cada coisa.

---

## 1. Onde colocar os arquivos

Cada vídeo ganha uma pasta própria dentro de **`projetos/`**:

```text
projetos/
└─ 008.ENv032/          ← nome da pasta do vídeo (número + código)
   ├─ video/            ← AQUI vai o vídeo gravado (MP4 ou MOV), já cortado
   ├─ telas/            ← AQUI vão os vídeos ADICIONAIS que enriquecem a edição
   └─ prints/           ← AQUI vão as imagens: prints, selos, logos (PNG/JPG)
```

- **Vídeo principal → `projetos/<pasta do vídeo>/video/`** (só ele; é o que dá a duração e o áudio)
- **Vídeos adicionais → `projetos/<pasta do vídeo>/telas/`**: gravações de tela (SSMS, código), cenas de apoio, B-rolls. Você já usou, por exemplo, `SSMS IA.mp4`, `Programando.mp4`, `Volume de Dados.mp4` e `Certificacoes Landry.mp4`. Eles entram sem som, por cima ou ao lado da câmera (tela dividida, tela cheia), enquanto a sua fala continua.
- **Imagens → `projetos/<pasta do vídeo>/prints/`**
- Nome da pasta: três dígitos + ponto, depois o código do vídeo. Exemplos que você já usou: `001.ADv002`, `004.ENv006`, `007.ENv031`. O formato do guia original também vale: `008. nome-do-video`.
- Número novo = o maior número que já existe + 1. Hoje o maior é o **007**, então o próximo é **008**.
- Esqueceu de criar a pasta? Solte o vídeo direto em `projetos/` e peça "edita o vídeo novo". O Claude organiza.
- O resto (`frames/`, `transcricao/`, `plano.md`) o Claude cria sozinho. Não precisa mexer.

### Onde fica o resultado

O vídeo pronto sai em **`edicoes/<mesmo nome da pasta>/`**, por exemplo `edicoes/007.ENv024/`.

### Arquivos que você reaproveita sempre

| O quê | Onde |
|---|---|
| Selos, telas do SSMS, cenas de apoio, prints do Claude, imagens geradas e o final padrão | **Biblioteca:** `projetos/_biblioteca/`. Não copie para o projeto: cite o nome no prompt. Lista em [projetos/_biblioteca/LEIA-ME.md](projetos/_biblioteca/LEIA-ME.md) |
| Efeitos sonoros (whoosh, pop, impacto, check, riser, swish) | `projetos/_audio/efeitos/`. O Claude usa sozinho; basta pedir "com efeitos sonoros" |

> Pode apagar a pasta de um vídeo antigo sem perder os elementos comuns, mas **não apague `projetos/_biblioteca/` nem `projetos/_audio/`**.
>
> As pastas `projetos/` e `edicoes/` ficam fora do Git. Se você apagar um projeto, o código da edição continua em `src/videos/` e o plano some junto com a pasta.

---

## 2. Os seus estilos de edição

Você tem quatro estilos próprios, criados e aprovados aqui. Basta citar o nome no prompt.

### Chamada Azul (o "azul")

- **Para quê:** chamada ou anúncio curto (Reels, Stories, Meta Ads).
- **Visual:** fundo preto, **azul** `#2EA3F2` de destaque, CTA **amarelo**, fonte Montserrat.
- **Ritmo:** câmera cheia alternando com **tela dividida** (painel em cima, câmera embaixo), câmera mini no canto e tela cheia. Legenda palavra por palavra com a palavra falada em azul.
- **Estrutura típica:** selo MCT na abertura, gancho, conteúdo, datas e oferta, CTA amarelo, fecho com os selos DP-300/DP-800.
- **Vídeos feitos nele:** 001.ADv001 a 001.ADv005 e a divulgação da Live #147 (002.LIVE147).
- **Ficha completa:** [estilos/chamada-azul.md](estilos/chamada-azul.md)

### Lima Black (o "verde")

- **Para quê:** lançamento, oferta com data, contagem regressiva, live marcada.
- **Visual:** câmera cheia o tempo todo, cortada por **telas pretas com tipografia gigante**; **verde-lima** `#CFFD3A` como único destaque; fonte Poppins. Sem tela dividida.
- **Peças:** chips inclinados, número grande, checklist, selo com título, tela cheia de data em lima, CTA por comentário.
- **Regras suas:** nada de vermelho; a pílula de chamada é verde com letra branca.
- **Vídeos feitos nele:** 003.ENv005, 004.ENv006, 005.ENv001 a 005.ENv003, 006.ENv007 e 007.ENv021 a 007.ENv024 (a maioria com efeitos sonoros).
- **Ficha completa:** [estilos/lima-black.md](estilos/lima-black.md)

### Claude V01 (o "coral")

- **Para quê:** venda de ingressos do workshop, várias versões do mesmo anúncio.
- **Visual:** estrutura do Lima Black com grafite, creme e o **coral do Claude** `#D97757`; fontes Inter e JetBrains Mono; efeitos sonoros bem baixos.
- **Fecho:** final padrão do lançamento, inteiro e sem edição.
- **Vídeos feitos nele:** 009.ADv004aEd07, 009.ADv004bEd07 e 009.ADv004cEd07.
- **Ficha completa:** [estilos/claude-v01.md](estilos/claude-v01.md)

### Claude Motion V1

- **Para quê:** o vídeo principal da campanha, ou um teste contra a versão simples.
- **Visual:** o Claude V01 com uma animação em cada ponto-chave: dias riscados, linha do tempo, barra, calendário, curva, escudo, print do Claude com marca-texto e imagens geradas.
- **Pede:** roteiro em tabela para aprovar, um print real do Claude com letra grande e 2 a 3 imagens (o Claude gera no seu Canva).
- **Vídeo feito nele:** 009.ADv004cEd07 motion.
- **Ficha completa:** [estilos/claude-motion-v1.md](estilos/claude-motion-v1.md)

### Outras opções

- **Galeria geral** com estilos prontos (Minimal suíço, Terminal técnico, Papel recortado, Legenda dinâmica etc.): [estilos/README.md](estilos/README.md).
- **Estilo novo a partir de um vídeo que você gostou:** cole o link (por exemplo, da Biblioteca de Anúncios da Meta) e peça "cria um modelo a partir desta referência". Foi assim que nasceu o Lima Black.

### Padrões que o Claude já aplica sem você pedir

- Entrega em **vertical 9:16** + **quadrado 1:1** (para campanha no Meta Ads).
- Algo novo na tela a cada 1,5 a 3 s.
- Sem legenda por cima da tela do SSMS; o SSMS é cortado sempre rente à aba da query.
- Selo **MCT só na abertura**, nunca no CTA. No fecho, selos DP-300/DP-800.
- Logos e selos sem cartão branco atrás.
- Nada de seta apontando para o vazio.

---

## 3. Modelo de prompt para começar

Copie, troque o que está entre `< >` e apague as linhas que não se aplicam:

```text
Nova edição, Nível 1 (Remotion), ativar acesso remoto.

Vídeo para venda de ingressos de um lançamento pago método W, este método indica ter uma parte final padrão em todos os vídeos de venda, dando um tempinho para decisão de clicar no link, antes de encerrar o vídeo.

Projeto: projetos/009.ADv004cEd07/
- Vídeo: video/ADv 004c Profissão de DBA vai acabar Ed07.mp4
- Material adicional em projetos/_biblioteca/:
  - Acrescentar no final este vídeo integralmente, sem edição: /finais/ADv Final Ed7 09-16.mp4
  - Em /imagens você pode gerar novas se precisar usando o meu Canva, salvando nesta pasta, já existem imagens lá, pode usar se precisar.
  - Acrescentei outros vídeo em /telas para vc avaliar o uso ou não na edição: 
    - SSMS Servidor.mp4
    - SSMS IA.mp4
    - notebook-maos.mp4
    - notebook-codigo.mp4
    - volume-de-dados.mp4
- Imagens em /prints: 
    - Logo Microsoft Certified Trainer: MCT.png
    - Tela do Claude claude-backup-erro-112.png, se precisar de mais telas do Claude é só orientar e pedir print.

Estilo: "Claude Motion V1"

Entregas: vertical 9:16 e quadrado 1:1.
Objetivo do vídeo: venda de ingressos para um lançamento pago método W
Público: DBAs, devs e leads buscando transição de carreira
```

### Versão curta (quando tiver pressa)

```text
Edita o vídeo novo em projetos/<008.ENv032>/ no estilo Lima Black,
com efeitos sonoros, vertical + quadrado, igual ao 007.ENv024.
Da biblioteca: <selo MCT, SSMS IA, final Ed7>. Me mostra o plano antes.
```

### Por que esse prompt funciona

- **Pasta e arquivo** evitam o Claude procurar ou adivinhar.
- **Cada vídeo de `telas/` ligado a um assunto** diz onde ele entra; sem isso, o Claude escolhe pelo conteúdo.
- **Estilo pelo nome** carrega a ficha inteira (cores, ritmo, regras).
- **Objetivo e CTA** definem o que é destaque e como o vídeo termina.
- **Destaques ligados à fala** ("quando eu falar X") dizem o momento certo da animação.
- **Vídeo anterior como referência** reaproveita o código e o ritmo já aprovados.
- **Plano e stills antes do render** são os dois pontos de aprovação: nada vai para o render final sem você ver.

---

## 4. O que acontece depois do prompt

1. O Claude assiste o vídeo e transcreve com o tempo de cada palavra.
2. Mostra o **plano** (`plano.md`): o que entra na tela e em que momento. Você aprova ou corrige.
3. Programa a edição e mostra **imagens de revisão** (stills). Você aprova ou corrige.
4. Faz o render final em `edicoes/<pasta>/`.
5. No fim, você pode pedir para salvar no Git ("faz o commit").

O vídeo gravado nunca é alterado: a edição é sempre uma camada por cima.
