# Bora Conta!

Arcade matemático offline, sem cadastro, desenvolvido com Expo + React Native + TypeScript para Android e iOS.

## Executar

```bash
npm ci
npm start
```

Use o Expo Go ou uma development build compatível com a versão do SDK. No terminal do Expo, escolha Android (emulador) ou iOS (simulador no macOS). Para prévia web: `npm run web`.

## Regras

- 30 segundos iniciais. O limite acumulado é 60 segundos.
- Acertos acrescentam 3 s nos níveis 1–20, 4,5 s nos níveis 21–35 e 6 s a partir do nível 36. Erros retiram 5 s.
- A cada dez respostas corretas, o nível avança. As perguntas são sorteadas entre operações desbloqueadas; as novas são mais frequentes.
- Pontuação cresce com nível e combo.
- O relógio usa um deadline real; minimizar ou colocar o aparelho em repouso não pausa a partida.
- Cada partida começa do zero. Somente a pontuação atual/última e o recorde pessoal, com suas assinaturas opcionais de três letras, são persistidos no AsyncStorage. Nenhum cadastro, servidor, ranking remoto ou analytics foi implementado. Ao apagar os dados do app ou desinstalar o aplicativo, os recordes podem desaparecer.

## Identidade

- Navy: #0B1020
- Painel: #151D32
- Verde elétrico: #38F5A7
- Violeta: #8F75FF
- Branco gelo: #F4F7FF
- Erro: #FF5875
- Combo: #FFC66B

## Validação

```bash
npm test
npm run typecheck
npx expo export --platform web
```

## Política de privacidade

O texto está centralizado em `src/privacy.ts` e é lido offline na tela inicial do jogo. Para gerar a página pública correspondente, execute `npm run privacy:generate`.

A página independente está em `public/apps/bora-conta/privacidade/index.html`. Hospede-a no endereço previsto `https://www.thiagoprogramador.com/apps/bora-conta/privacidade/`, sem login, e use a URL efetivamente publicada no Play Console. Antes da submissão, confirme o contato, revise o texto e valide as dependências e as permissões da build nativa final. Atualize a política e as declarações da loja quando houver mudanças no tratamento de dados.

## Distribuição

O código está preparado para Android/iOS, mas ainda precisa de build, testes em aparelhos e configuração das contas Apple/Google para publicação. O slug, o identificador provisório `com.mathclimb.game` e a chave de pontuação local foram mantidos durante a troca da marca para preservar a continuidade do projeto. Não é necessário cadastro para os jogadores.

## Direitos e licenças

O código original e os elementos de identidade visual próprios do Bora Conta! são disponibilizados para consulta neste repositório público, sem concessão de uma licença de código aberto para esses materiais. Permanecem reservados os direitos aplicáveis ao projeto, sem prejuízo dos direitos decorrentes dos termos do GitHub e das licenças de terceiros.

A licença MIT do template original do Expo está preservada em `LICENSE-EXPO` e continua aplicável aos componentes licenciados por seus respectivos titulares. As demais dependências mantêm suas licenças próprias.
