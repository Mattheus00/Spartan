import { env } from '../config/env';

export type LegalDocumentKey = 'terms' | 'privacy';

type LegalSection = {
  title: string;
  paragraphs: string[];
  links?: { label: string; href: `https://${string}` }[];
};

type LegalDocument = {
  title: string;
  summary: string;
  sections: LegalSection[];
};

export const legalContact: { email: string; operator?: string; cnpj?: string } =
  {
    email: 'matheuspcsilva25@gmail.com',
    operator: env.legalOperator,
    cnpj: env.legalCnpj,
  };

export const legalDocuments: Record<LegalDocumentKey, LegalDocument> = {
  terms: {
    title: 'Termos de uso',
    summary: 'Condições para usar a versão de demonstração do Spartan.',
    sections: [
      {
        title: 'O que é o Spartan',
        paragraphs: [
          'O Spartan é um aplicativo para explorar registros de treino, desafios, rankings e interação esportiva. Esta versão é uma demonstração gratuita. Perfis, publicações e resultados de exemplo são simulados, e as fotos de exemplo são ilustrativas.',
          'Você pode entrar no modo demonstração sem criar um cadastro. O cadastro de teste cria um perfil no dispositivo ou navegador usado. Ele não cria uma conta em um servidor nem valida o endereço de e-mail informado.',
        ],
      },
      {
        title: 'Cadastro e uso responsável',
        paragraphs: [
          'Use informações fictícias e uma senha criada só para o teste. Não use a senha de outro serviço nem inclua documentos, localização precisa, informações de saúde, imagens de menores ou dados de outras pessoas.',
          'Use o Spartan de forma lícita. Não o utilize para assediar, discriminar, ameaçar, se passar por outra pessoa, fraudar desafios ou tentar acessar dados e sistemas sem autorização.',
        ],
      },
      {
        title: 'Fotos, publicações e direitos',
        paragraphs: [
          'Você conserva os direitos sobre o conteúdo que é seu. Adicione apenas fotos, textos e outros materiais que você tem autorização para usar. Respeite os direitos de imagem e de privacidade de quem aparecer no conteúdo.',
          'Os registros, comentários e publicações que você cria nesta demonstração servem para testar a exibição no próprio app. Para comunicar abuso, uso indevido de imagem ou violação de direitos relacionada ao Spartan, use o e-mail de contato desta página.',
        ],
      },
      {
        title: 'Treinos e saúde',
        paragraphs: [
          'O Spartan organiza registros e apresenta estimativas de progresso. Ele não oferece avaliação médica, prescrição de treino ou acompanhamento profissional. Pontos, níveis e rankings não medem sua condição clínica nem garantem resultados físicos.',
        ],
      },
      {
        title: 'Assinaturas, desafios e integrações',
        paragraphs: [
          'Os planos PRO, os preços exibidos e o cancelamento fazem parte da simulação. Esta versão não cobra pagamentos, não contrata assinaturas e não distribui dinheiro ou prêmios pelos rankings e desafios.',
          'As telas de Strava, Apple Saúde e Health Connect simulam a conexão e a sincronização. Esta versão não acessa suas contas ou históricos nesses serviços.',
        ],
      },
      {
        title: 'Disponibilidade e direitos previstos em lei',
        paragraphs: [
          'A demonstração pode receber atualizações, ficar temporariamente indisponível ou ser encerrada. Registros locais podem ser perdidos se você limpar os dados do app ou do site, desinstalar o app ou trocar de dispositivo. Não use a demonstração como arquivo único de informações importantes.',
          'Você pode parar de usar o Spartan a qualquer momento. Para limpar a sessão de teste e restaurar os exemplos, acesse Configurações e depois Excluir conta.',
          'Estes termos não limitam direitos, garantias nem responsabilidades previstos em lei. Se houver uma relação de consumo, continuam valendo os direitos aplicáveis do Código de Defesa do Consumidor.',
        ],
        links: [
          {
            label: 'Código de Defesa do Consumidor',
            href: 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm',
          },
        ],
      },
    ],
  },
  privacy: {
    title: 'Política de privacidade',
    summary:
      'Como os dados são usados na demonstração do Spartan e como exercer seus direitos.',
    sections: [
      {
        title: 'Dados informados no aplicativo',
        paragraphs: [
          'Ao testar o cadastro, o app usa o nome, o nome de usuário e o e-mail que você digitar para montar o perfil local. A senha é verificada no formulário de teste e não é guardada no perfil. Você também pode usar o modo demonstração sem preencher esses campos.',
          'Ao testar os outros recursos, você pode informar preferências, editar o perfil, registrar modalidade, duração e distância de treinos, escrever descrições e comentários ou selecionar fotos. As informações que você inserir no app de demonstração são usadas no próprio dispositivo ou navegador e não são enviadas para uma conta do Spartan em servidor.',
        ],
      },
      {
        title: 'Armazenamento local e permissões',
        paragraphs: [
          'O app guarda no navegador ou dispositivo os dados necessários para recuperar a sessão de teste, preferências, alguns estados de interação e registros que estejam na fila offline. No celular, a câmera, as fotos e os lembretes dependem da ação do usuário e das permissões do aparelho.',
          'Você pode gerenciar essas permissões no sistema ou nas configurações do navegador. Os lembretes do app são agendados no aparelho. As conexões com serviços de atividades e saúde são simuladas e não importam históricos.',
        ],
      },
      {
        title: 'Hospedagem e conteúdo de terceiros',
        paragraphs: [
          'O site é hospedado na Cloudflare. Ao abrir uma página, a infraestrutura recebe dados técnicos da requisição, que podem incluir IP, horário, página solicitada e informações do navegador, para entregar o site e manter a segurança e a estabilidade do serviço.',
          'Algumas imagens de exemplo são carregadas do Unsplash. Esse carregamento faz uma requisição ao serviço de imagens, que pode receber o IP e outros dados técnicos da conexão. O app não envia a senha, o perfil de teste ou as fotos que você selecionar para esses provedores como parte desse carregamento.',
          'Esses serviços operam infraestrutura em diferentes países e o tratamento pode ocorrer fora do Brasil. Você pode pedir informações sobre os fornecedores, as transferências internacionais e as garantias aplicáveis pelo contato desta página.',
        ],
        links: [
          {
            label: 'Política de privacidade da Cloudflare',
            href: 'https://www.cloudflare.com/privacypolicy/',
          },
          {
            label: 'Política de privacidade do Unsplash',
            href: 'https://unsplash.com/privacy',
          },
        ],
      },
      {
        title: 'Finalidades e bases legais',
        paragraphs: [
          'O tratamento necessário para operar os recursos de teste que você solicita pode se apoiar na execução do serviço. O tratamento de dados técnicos para segurança e prevenção de abusos pode se apoiar no legítimo interesse, observados os seus direitos. Dados também podem ser tratados para cumprir obrigações legais, quando aplicáveis.',
          'Quando um tratamento depender de seu consentimento, você pode retirá-lo. Ler esta política ou aceitar os Termos de Uso não equivale a autorizar todos os usos de dados. Esta demonstração não integra anúncios personalizados nem ferramentas de perfilamento publicitário.',
        ],
      },
      {
        title: 'Dados sensíveis e pessoas menores de idade',
        paragraphs: [
          'A demonstração não precisa de dados reais de saúde nem de informações de crianças ou adolescentes. Use exemplos fictícios e não insira diagnósticos, prontuários, medidas clínicas, localização precisa, documentos ou imagens identificáveis de menores.',
          'Se você é responsável por uma criança ou adolescente e acredita que dados dela foram informados, entre em contato para informar o ocorrido e solicitar as providências cabíveis.',
        ],
      },
      {
        title: 'Por quanto tempo os dados ficam guardados',
        paragraphs: [
          'Dados mantidos no navegador ou dispositivo podem permanecer entre sessões. A opção Excluir conta, em Configurações, encerra a sessão de teste, limpa a fila offline e restaura os registros de exemplo. Para remover preferências e outros dados locais que restarem, limpe os dados do site no navegador ou os dados do app no aparelho.',
          'Quando são mantidos pelo recurso Workers Logs da Cloudflare, os logs têm retenção de até sete dias. Outros registros do provedor seguem suas próprias regras de retenção. Prazos legais específicos podem se aplicar.',
          'Mensagens que você enviar por e-mail são usadas para atender à solicitação e podem ser mantidas pelo tempo necessário ao atendimento, ao cumprimento de obrigações legais ou ao exercício de direitos.',
        ],
      },
      {
        title: 'Seus direitos e como fazer um pedido',
        paragraphs: [
          'Conforme a LGPD e o caso, você pode pedir confirmação do tratamento, acesso, correção, informações sobre compartilhamento, anonimização, bloqueio ou eliminação, portabilidade e revisão de decisões tomadas exclusivamente por tratamento automatizado. Quando o tratamento depender de consentimento, você pode saber as consequências de recusá-lo, revogá-lo e pedir a eliminação dos dados, observadas as exceções legais.',
          'Você também pode se opor a tratamento realizado em desconformidade com a lei. Envie seu pedido para o e-mail indicado nesta página e informe o que deseja exercer. Pode ser necessário confirmar sua identidade de forma proporcional ao pedido. Evite anexar documentos ou informações sensíveis no primeiro contato.',
          'Você pode apresentar uma petição à Autoridade Nacional de Proteção de Dados e buscar os órgãos de defesa do consumidor, quando cabível.',
        ],
        links: [
          {
            label: 'Direitos dos titulares na ANPD',
            href: 'https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares',
          },
        ],
      },
    ],
  },
};
