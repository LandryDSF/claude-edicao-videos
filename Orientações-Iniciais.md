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
| Selos DP-300, DP-800 e MCT | Já estão em `projetos/007.ENv031/prints/` (`DP-800.png`, `Dp-300.png`, `MCT.png`). Copie para o `prints/` do vídeo novo |
| Vídeos de apoio (SSMS IA, Programando, Volume de Dados, Certificações) | Ficavam em `projetos/001.ADv00X/telas/`, que foram apagadas. Guarde os originais num lugar fixo seu e copie para o `telas/` do vídeo novo |
| Efeitos sonoros (whoosh, pop, impacto, check, riser, swish) | `projetos/_audio/efeitos/`. O Claude usa sozinho; basta pedir "com efeitos sonoros" |

> As pastas `projetos/` e `edicoes/` ficam fora do Git. Se você apagar um projeto, o código da edição continua em `src/videos/` e o plano some junto com a pasta.

---

## 2. Os seus estilos de edição

Você tem dois estilos próprios, criados e aprovados aqui. Basta citar o nome no prompt.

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

Projeto: projetos/<008.ENv032>/
- Vídeo: video/<nome do arquivo>.mp4
- Vídeos adicionais em telas/: <SSMS IA.mp4 → quando eu falar de IA no SQL Server;
  Programando.mp4 → quando eu falar de desenvolvimento>
- Imagens em prints/: <DP-800.png, Dp-300.png, MCT.png, print-do-site.png>

Estilo: <Lima Black | Chamada Azul>, com efeitos sonoros.
Entregas: vertical 9:16 e quadrado 1:1.
Objetivo do vídeo: <ex.: chamada para a turma DP-800 que começa dia 10/12>.
Público: <ex.: DBAs e devs que querem a certificação>.

Destaques que quero na tela:
- <ex.: "SQL Server 2025" quando eu falar da versão>
- <ex.: data e horário da live em tela cheia>
- <ex.: checklist com os 3 benefícios que cito>

CTA final: <ex.: "COMENTE DP-800" | "LINK NA BIO">.

Siga o vídeo anterior <007.ENv024> como referência de ritmo.
Assista o vídeo, me mostre o plano para aprovar e depois os stills antes do render.
```

### Versão curta (quando tiver pressa)

```text
Edita o vídeo novo em projetos/<008.ENv032>/ no estilo Lima Black,
com efeitos sonoros, vertical + quadrado, igual ao 007.ENv024.
Os selos estão em prints/. Me mostra o plano antes.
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
