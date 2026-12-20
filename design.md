# Bora Conta! — Design system e mecânica v1

## Identidade
- Nome oficial: Bora Conta! (B e C maiúsculos, com exclamação).
- Conceito: escalada de conhecimento contra o tempo.
- Personalidade: arcade, esportiva, competitiva, precisa, acessível, moderna.
- Frase principal: Suba mais alto.
- Logo: `assets/logo.png` — montanha, seta ascendente, sinal de adição e lettering Bora Conta!; fundo transparente.
- Ícone: `assets/icon.png` — símbolo de montanha e seta em fundo navy, sem texto.
- Não distorcer ou substituir a identidade. Garantir contraste sobre fundos escuros.

## Paleta e tokens
| Token | Hex | Aplicação |
| --- | --- | --- |
| background | #0B1020 | Fundo principal |
| panel | #151D32 | Cards, área da pergunta |
| tile | #1B263F | Botões de resposta e trilhas |
| border | #303C57 | Contorno |
| text | #F4F7FF | Texto primário |
| muted | #A0ADC6 | Texto secundário |
| mint | #38F5A7 | Marca, CTA, acerto, tempo |
| violet | #8F75FF | Nível, progressão |
| error | #FF5875 | Erro, relógio urgente |
| gold | #FFC66B | Combo |

Tipografia inicial: fonte nativa do sistema, títulos com peso 900, números tabulares nos placares e no cronômetro. Não carregar fontes remotas. Raio de 16–20 px nos cards; espaçamento consistente; respostas com alvos grandes, de fácil toque. Layout portrait, responsivo, áreas seguras e escala de fonte quando possível.

## Telas
### Início
- Logo e indicação offline.
- Símbolo da marca, chamada principal curta, recorde e última partida.
- Ação principal imediatamente visível: Jogar agora.
- Sem onboarding, menus complexos ou cadastro.
- Ações secundárias Recordes e Como jogar, sem iniciar ou alterar a partida.
- Link Política de Privacidade no rodapé, com conteúdo integral disponível offline.

### Recordes
- Placar local acessível pelo início, com melhor pontuação e última pontuação e suas assinaturas opcionais.
- Sem ranking remoto, lista de partidas ou alterações nos dados existentes.

### Como jogar
- Tela opcional com rolagem, acessível a partir do início, com retorno pelo botão Voltar.
- Explica cronômetro, acertos, erros, avanço de nível, pontuação, combo e armazenamento local.
- Lista as faixas de níveis, novos conteúdos e total de acertos necessários para desbloqueá-los, sem alterar o balanceamento.

### Partida
- Marca compacta e botão de encerrar.
- Pontuação e nível.
- Cronômetro grande, barra de tempo e barra de progresso para o próximo nível.
- Multiplicador de combo.
- Pergunta em destaque e quatro respostas em grade 2×2.
- Feedback de acerto/erro com texto, cor, vibração suportada e animação leve. Relógio vermelho nos últimos cinco segundos.

### Fim de jogo
- Pontuação, nível, acertos e recorde.
- Assinatura opcional de três letras A–Z em estilo arcade, com botão Salvar.
- Jogar novamente e Voltar ao início.
- Nova rodada começa com score zero.

## Mecânica
- Cada rodada inicia com 30 segundos. Tempo máximo: 60 segundos.
- Acerto acrescenta 3 s (níveis 1–20), 4,5 s (21–35) ou 6 s (36+).
- Erro retira 5 segundos, zera combo, não incrementa score ou nível.
- Nível = 1 + piso(total de acertos / 10).
- Pontos por acerto = (100 + 20 × (nível − 1)) × multiplicador.
- Combo: 1x (0–4), 2x (5–9), 3x (10–14), 4x (15–19), 5x (20–29), 10x (30+).
- Após responder, breve feedback de 200 ms (acerto) ou 380 ms (erro), com tempo ainda correndo.
- As alternativas são variadas, sem duplicatas; equações de segundo grau indicam raiz positiva para ter resposta única.
- O relógio continua em segundo plano; chegar a zero encerra a partida.
- O balanceamento inicial está sujeito a testes de dificuldade e ajustes aprovados.

## Progressão
| Faixa | Novo conteúdo |
| --- | --- |
| 1–5 | Adição |
| 6–10 | Subtração |
| 11–15 | Multiplicação |
| 16–20 | Divisão exata |
| 21–25 | Operações combinadas |
| 26–30 | Potenciação |
| 31–35 | Frações e radiciação |
| 36–40 | Expressões numéricas |
| 41–45 | Equações de 1º grau |
| 46–50 | Equações de 2º grau |
| 51+ | Funções |
As operações anteriores permanecem no sorteio. A dificuldade e o score aumentam com a progressão.

## Dados e privacidade
Somente duas pontuações são gravadas localmente: último resultado (atualizado durante a partida) e melhor resultado, com suas assinaturas opcionais de três letras. No empate, a assinatura do recorde anterior é preservada. Não há contas, servidor, sincronização, analytics ou permissões de acesso a dados pessoais. Dados podem ser apagados com a remoção do app ou limpeza do armazenamento.

## Estado da primeira versão
MVP jogável em Expo/React Native: motor, telas, persistência, feedback visual e tátil. Sons, partículas, outros idiomas, ranking, anúncios e publicação nas lojas não integram a implementação atual. Não adicionar sem definir escopo com o responsável.
