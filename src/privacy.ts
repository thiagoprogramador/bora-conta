export const PRIVACY_TITLE = 'Política de Privacidade — Bora Conta!';
export const PRIVACY_UPDATED = '20 de dezembro de 2026';
export const PRIVACY_CONTACT = 'contato@thiagoprogramador.com';

export const privacySections = [
  {title:'1. Sobre o aplicativo', paragraphs:[
    'Bora Conta! é um jogo de matemática desenvolvido por Thiago Martins (Thiago Programador). Esta política descreve como a versão atual do aplicativo trata informações dos jogadores. O jogo funciona offline, sem criação de conta, login ou cadastro.',
  ]},
  {title:'2. Informações utilizadas', paragraphs:[
    'O jogo guarda no dispositivo apenas a última pontuação, inclusive durante a partida, o recorde e as assinaturas opcionais de três letras associadas a esses resultados. Recomenda-se escolher letras fictícias, sem usar nome completo ou outras informações pessoais.',
    'O aplicativo não solicita e-mail, telefone, endereço, localização, data de nascimento, acesso à câmera, microfone ou contatos. O tempo, as perguntas e as respostas são usados durante a partida e não são mantidos como histórico.',
  ]},
  {title:'3. Armazenamento e finalidade', paragraphs:[
    'As pontuações e assinaturas são usadas exclusivamente para exibir o placar local. Elas são guardadas no armazenamento do aplicativo (AsyncStorage), sujeito às proteções de acesso do sistema operacional. O aplicativo não oferece criptografia própria para esses registros e não é destinado ao armazenamento de dados sensíveis.',
    'Não há servidor de jogo, sincronização de placar, ranking online, anúncios, ferramentas de análise de comportamento ou rastreamento implementados pelo aplicativo. O feedback de vibração utiliza recursos do dispositivo. O jogo não envia os placares a servidores do desenvolvedor ou anunciantes.',
    'O sistema operacional pode realizar cópias de segurança ou restaurar dados conforme as configurações do aparelho e do serviço de backup escolhido pelo usuário. Essas operações são independentes do jogo.',
  ]},
  {title:'4. Retenção e exclusão', paragraphs:[
    'A última pontuação é substituída ao iniciar uma nova partida e o recorde é mantido até ser superado ou os dados locais serem removidos. Para apagar os registros locais, utilize a opção de limpar dados do aplicativo, quando disponível no sistema, ou desinstale o jogo. Na versão web, limpe os dados do site no navegador. Caso existam cópias de segurança do sistema, gerencie-as nas configurações do aparelho.',
    'Como o jogo não cria contas, não há conta de jogador a excluir nem placar remoto sob controle do desenvolvedor.',
  ]},
  {title:'5. Privacidade de crianças e adolescentes', paragraphs:[
    'O jogo pode ser utilizado por crianças e adolescentes. A experiência não exige dados cadastrais, publicidade, compras internas ou comunicação com outros jogadores. Pais e responsáveis podem consultar esta política e entrar em contato caso tenham dúvidas sobre o tratamento de informações.',
  ]},
  {title:'6. Contato e página pública', paragraphs:[
    `Para dúvidas ou solicitações relacionadas à privacidade, entre em contato com Thiago Martins (Thiago Programador) pelo e-mail ${PRIVACY_CONTACT}. Se você enviar uma mensagem voluntariamente, os dados fornecidos serão usados para responder e tratar a solicitação, com retenção limitada ao necessário para esse fim e ao cumprimento de obrigações legais.`,
    'A hospedagem da página pública desta política pode processar informações técnicas de conexão para o funcionamento e a segurança do serviço. Isso não implica envio dos placares ou acompanhamento de partidas pelo jogo.',
  ]},
  {title:'7. Alterações nesta política', paragraphs:[
    'Esta política será revisada quando houver mudanças relevantes no funcionamento ou no tratamento de informações, incluindo eventual introdução de serviços online, publicidade ou compras. A data de atualização será indicada no documento.',
  ]},
] as const;
