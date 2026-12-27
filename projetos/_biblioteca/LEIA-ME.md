# Biblioteca de elementos

Um arquivo só de cada elemento que se repete nos vídeos. **Não copie para o projeto:** cite o nome no prompt e o Claude usa direto daqui.
O `prints/` e o `telas/` de cada projeto ficam só para o que é exclusivo daquele vídeo.

| Nome no prompt | Arquivo | O que é | Quando usar |
|---|---|---|---|
| **selo MCT** | `selos/mct.png` | Selo Microsoft Certified Trainer | Só na apresentação, nunca no CTA |
| **selo DP-300** | `selos/dp-300.png` | Azure Database Administrator | Vídeos de certificação e fecho |
| **selo DP-800** | `selos/dp-800.png` | SQL AI Developer | Vídeos de certificação e fecho |
| **SSMS IA** | `telas/ssms-ia.mp4` | SSMS com código de modelos de embedding, 23 s, vertical | IA no SQL Server |
| **SSMS Servidor** | `telas/ssms-servidor.mp4` | SSMS com propriedades do servidor, 37 s, vertical | Administração, dia a dia do DBA |
| **Notebook mãos** | `telas/notebook-maos.mp4` | Mãos digitando no notebook, 17 s, vertical | Trabalho, estudo |
| **Notebook código** | `telas/notebook-codigo.mp4` | Mãos digitando, código verde na tela, 10 s, vertical 4K | Programação, desenvolvimento |
| **Certificações Landry** | `telas/certificacoes-landry.mp4` | Certificados Microsoft sobre a mesa, 6 s, vertical | Apresentação, autoridade; nunca no CTA |
| **Volume de Dados** | `telas/volume-de-dados.mp4` | Números subindo na tela, 22 s, vertical | Dados, monitoramento |
| **final Ed7** | `finais/final-ed7-vertical.mp4` | Final padrão do Workshop 7ª Edição, 10 s, com áudio | Fim dos vídeos de venda da 7ª edição, inteiro e sem edição |
| **print backup** | `prints/claude-backup-erro-112.png` | Claude explica o erro 112 e dá o comando de backup | Diagnóstico com IA |
| **print índice** | `prints/claude-indice-clusterizado.png` | Claude explica o que é um índice clusterizado e dá o script (957×808) | Tirar dúvidas, gerar scripts com IA |
| **print diagnóstico** | `prints/claude-code-diagnostico.png` | Claude Code aponta 3 problemas do servidor de laboratório, com a correção de cada um (957×992) | Diagnóstico direto no SQL Server; recortes prontos em `RECORTES_DIAG`, no 010.ADv001cEd07 |
| **print últimos backups** | `prints/claude-code-ultimos-backups.png` | Claude Code executa 2 comandos e lista o último backup de 5 bancos (957×992) | Execução direta no SQL Server |
| **print documentação** | `prints/claude-code-documentacao.png` | Claude Code documenta a tabela SalesOrderHeader (957×808) | Documentação de banco |
| **print procedure** | `prints/claude-code-procedure.png` | Claude Code revisa uma procedure: 3 pontos e melhorias (957×1018) | Revisão de stored procedures |
| **print bloqueio** | `prints/claude-code-bloqueio.png` | Atenção: mostra a criação da tabela **permitida**, não bloqueada (957×1018) | Não usar como prova de bloqueio |
| **chat da live 1** | `prints/live2-chat-1.png` | Comentários do público na Live 2 | Prova social |
| **chat da live 2** | `prints/live2-chat-2.png` | Comentários do público na Live 2 | Prova social |
| **imagem nuvem** | `imagens/nuvem-data-center.png` | Data center com névoa coral (gerada no Canva) | Banco na nuvem |
| **sala vazia** | `imagens/sala-ti-vazia.png` | Sala de TI abandonada (gerada no Canva) | Fim de uma era |
| **sala renovada** | `imagens/sala-ti-renovada.png` | A mesma sala, renovada (gerada no Canva) | Evolução; usar junto com a sala vazia |
| **mesa de madrugada** | `imagens/mesa-madrugada.png` | Mesa de TI vazia à noite, monitores acesos (gerada no Canva) | Horas de trabalho, cansaço |
| **camadas de segurança** | `imagens/camadas-seguranca.png` | Banco de dados sob cinco arcos de vidro (gerada no Canva); contornos animados em `CincoArcos` | Segurança em camadas |
| **cofre aberto** | `imagens/cofre-aberto.png` | Porta de cofre entreaberta com luz coral (gerada no Canva) | Risco, acesso ao banco |

Efeitos sonoros continuam em `projetos/_audio/efeitos/`.

## Para acrescentar

Solte o arquivo na pasta certa e peça "atualiza a biblioteca": o Claude dá um nome claro e completa a tabela. Não edite nem salve por cima de um arquivo daqui; para uma versão nova, use outro nome (`-v2`).

## No código (para o Claude)

`staticFile('_biblioteca/selos/mct.png')`. Na pasta pública mínima do render, incluir `_biblioteca` junto com o projeto e `_audio`.
