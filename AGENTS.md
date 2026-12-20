# Bora Conta! — instruções para agentes de desenvolvimento

## Produto e objetivo
Bora Conta! é um jogo arcade matemático de sobrevivência contra o relógio, para Android e iOS. O jogador evolui da adição até operações e equações avançadas. O produto precisa ser rápido, simples e divertido, nunca parecer uma atividade escolar. Idioma inicial: português brasileiro.

## Regras obrigatórias de escopo
- O jogador inicia diretamente, sem login, cadastro, identificação, e-mail ou perfil.
- Funciona offline. Não criar API, banco remoto, telemetria, analytics, anúncios, autenticação, ranking mundial ou compra sem solicitação expressa.
- Persistir no aparelho exclusivamente valores de pontuação: último resultado/partida em andamento e recorde pessoal, com assinaturas arcade opcionais de três letras associadas aos resultados. Não persistir perguntas, tempo, respostas, identificação pessoal ou histórico detalhado.
- Toda nova partida começa do zero; o recorde permanece.
- Não publicar, gerar release de produção, mudar identificadores definitivos, conectar contas externas nem instalar serviços pagos sem autorização.

## Stack e arquitetura
- React Native, Expo e TypeScript; dependências nativas instaladas com `npx expo install` para compatibilidade com o SDK.
- `App.tsx`: telas, interação, feedback visual, relógio e persistência local.
- `src/game.ts`: regras puras, progressão, geração de perguntas, pontuação e tempo.
- `assets/`: logotipo e ícone oficiais.
- `tests/`: testes automatizados da lógica.
- `design.md` é a referência da identidade e das mecânicas atuais.
- Preferir componentes nativos, lógica pura, dependências mínimas e alterações cirúrgicas. Manter o código strict, organizado e portável.

## Regras de implementação
- O tempo é baseado em prazo absoluto (deadline), não em número de ticks. Minimizar o app não concede tempo grátis.
- Garantir uma única resposta por questão, quatro opções únicas, exatamente uma opção correta, e que erros nunca aumentem a pontuação.
- Evitar condições de corrida no término da partida e nas gravações do AsyncStorage.
- Utilizar o sistema de pontuação e progressão existente; não rebalancear silenciosamente.
- Botões e textos devem funcionar em telas pequenas, com safe area, feedback de toque e contraste. Não usar apenas cor para comunicar acerto/erro.
- Preservar a identidade arcade, o logotipo, o ícone e a paleta definidos em design.md.

## Fluxo de trabalho
1. Ler este arquivo, design.md e os arquivos diretamente afetados.
2. Analisar impacto e implementar somente o escopo solicitado.
3. Manter compatibilidade Android/iOS; verificar documentação da versão do Expo quando necessário.
4. Rodar testes e typecheck. Quando a alteração afetar UI ou assets, exportar os bundles e testar em dispositivo/emulador sempre que disponível.
5. Relatar arquivos alterados, testes executados, limitações e problemas preexistentes; não declarar build ou publicação que não ocorreu.

## Comandos
- `npm ci` — instalar versões registradas.
- `npm start` — servidor de desenvolvimento.
- `npm test` — testes do motor (Node.js 22+).
- `npm run typecheck` — checagem TypeScript.
- `npx expo export --platform all` — exportação de bundles, não equivale a compilar APK/IPA.

## Critério de aceite
A partida inicia sem cadastro, tempo diminui, acertos pontuam e adicionam tempo, erros reduzem tempo e zeram combo, nível aumenta a cada dez acertos, partida acaba no zero, e placar local resiste a um novo acesso. Não modificar escopo, marca ou contratos de armazenamento sem solicitação explícita.
