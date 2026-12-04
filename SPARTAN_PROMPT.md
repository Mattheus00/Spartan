# SPARTAN — Desenvolvimento de aplicativo mobile fitness social

# 1. PAPEL E RESPONSABILIDADES

Atue como um engenheiro de software sênior, especialista em React Native, arquiteto de software, product designer e UI/UX designer, com experiência na construção de aplicativos mobile premium de alta qualidade.

Sua missão é projetar e implementar um aplicativo chamado **SPARTAN**, uma plataforma fitness social que combina conceitos do Strava, Gymrats, Nike Run Club e Apple Fitness, mas possui identidade visual própria.

O aplicativo deve apresentar qualidade visual compatível com produtos digitais desenvolvidos por grandes empresas de tecnologia.

Não quero um aplicativo com aparência de template genérico, projeto acadêmico ou dashboard administrativo adaptado para mobile.

Quero um produto moderno, sofisticado, rápido, esportivo, competitivo, social e comercialmente viável.

Antes de implementar:

1. Analise toda a estrutura existente do repositório.
2. Identifique dependências, componentes e funcionalidades já implementadas.
3. Preserve funcionalidades existentes que estejam funcionando corretamente.
4. Crie um plano de implementação em fases.
5. Organize a arquitetura e os componentes reutilizáveis.
6. Implemente as funcionalidades progressivamente.
7. Execute testes, lint e verificações de TypeScript.
8. Corrija erros identificados durante o desenvolvimento.

Não se limite a explicar o que deve ser feito. Implemente efetivamente os arquivos, componentes, telas e funcionalidades.

---

# 2. VISÃO DO PRODUTO

Nome: SPARTAN

Categoria: Fitness Social, Health & Fitness.

Plataformas: Android e iOS.

Idioma inicial: Português do Brasil.

Slogan principal:

**Built by discipline.**

Slogans complementares:

- Vença o dia.
- Cada treino conta.
- Ninguém evolui sozinho.
- Construa seu legado.
- Sua disciplina. Sua evolução. Sua comunidade.

O Spartan permite que usuários registrem atividades físicas, participem de desafios com amigos, acompanhem sua evolução, disputem rankings e compartilhem conquistas.

O objetivo não é construir apenas um aplicativo de academia, mas uma comunidade esportiva focada em disciplina, constância, competição saudável e pertencimento.

## Funcionalidades principais

- Cadastro e autenticação.
- Perfil social.
- Sistema de amigos e seguidores.
- Feed de atividades.
- Check-in de academia com fotografia.
- Registro de atividades físicas.
- Integração com Strava.
- Integração com Apple HealthKit.
- Integração com Android Health Connect.
- Criação de desafios privados e públicos.
- Convites por link.
- Ranking competitivo.
- Sistema de XP e níveis.
- Conquistas e medalhas.
- Sequências de constância.
- Estatísticas pessoais.
- Notificações push.
- Curtidas e comentários.
- Compartilhamento de resultados.
- Assinatura Spartan PRO.
- Temas claro e escuro.
- Privacidade e segurança.

O aplicativo não deve realizar gravação própria de GPS no MVP.

---

# 3. STACK TECNOLÓGICA

## Frontend mobile

Utilize:

- React Native.
- Expo.
- TypeScript com strict mode.
- Expo Router para navegação.
- React Native Reanimated para animações.
- React Native Gesture Handler.
- Lucide React Native para ícones.
- TanStack Query para estado remoto.
- Zustand para estado global local.
- React Hook Form para formulários.
- Zod para validação.
- Expo Secure Store para armazenamento seguro.
- Expo Image para carregamento otimizado de imagens.
- Expo Image Picker para seleção de fotos.
- Expo Camera para captura de fotos.
- Expo Haptics para feedback tátil.
- Expo Notifications para notificações.
- Expo Linking para deep links.
- React Native SVG para elementos vetoriais.
- AsyncStorage para preferências não sensíveis.
- Sentry para monitoramento de erros, mediante configuração.

Verifique a compatibilidade entre todas as dependências e a versão do Expo instalada antes de adicionar bibliotecas.

Evite dependências desnecessárias.

## Backend e infraestrutura

Prepare o frontend para comunicação com:

- Java 21 + Spring Boot + Spring Security (monólito modular), empacotado em Docker.
- PostgreSQL gerenciado e externo (Neon, Supabase ou equivalente), acessado por JDBC/HikariCP.
- Flyway para migrations.
- REST API com JWT Access Token e Refresh Token com rotação.
- Cloudflare R2 (API compatível com S3) para fotos e mídia, bucket privado, com URLs pré-assinadas de curta duração.
- Cloudflare na borda: DNS, CDN, WAF e rate limiting na frente da API.
- Cloudflare Workers somente para tarefas de borda, como servir a página de convite e os arquivos de Universal Links/App Links (apple-app-site-association e assetlinks.json).
- Cloudflare Cron Triggers e Queues para jobs agendados (sincronização Strava, fechamento de desafios), chamando endpoints internos autenticados da API.
- Cache: sem Redis no MVP. Utilizar cache em memória (Caffeine) e índices SQL para o ranking. Introduzir Redis gerenciado (ex.: Upstash) apenas quando houver mais de uma instância da API ou necessidade comprovada por métricas.
- RevenueCat para gerenciamento de assinaturas.
- FCM e APNs para notificações, via Expo Push Service no MVP.

A API Spring Boot não roda em Cloudflare Workers. Mantenha-a portável via Docker, sem dependência de recursos exclusivos de uma hospedagem, para permitir migração futura (inclusive para Cloudflare Containers).

A arquitetura do backend deverá ser um monólito modular.

Não substitua a stack de backend definida por Firebase ou por uma plataforma BaaS (autenticação, APIs ou storage de terceiros) sem uma justificativa técnica explícita. Provedores de PostgreSQL gerenciado são permitidos apenas como hospedagem do banco.

Caso o backend ainda não esteja implementado, desenvolva uma camada de serviços mockados substituível por chamadas HTTP reais.

Não espalhe dados fictícios diretamente pelos componentes.

Nunca apresente uma integração mockada como uma integração realmente conectada.

---

# 4. IDENTIDADE VISUAL

A identidade visual deve utilizar a imagem de referência anexada como inspiração artística.

A referência apresenta elementos clássicos da mitologia grega, ilustração branca sobre fundo preto texturizado, contraste intenso e uma faixa laranja atravessando a região dos olhos.

Utilize essas características para criar uma identidade esportiva original.

Não copie literalmente a composição, os textos ou a figura central da referência.

O Spartan deve transmitir:

- Disciplina.
- Resistência.
- Força.
- Comunidade.
- Evolução.
- Competição saudável.
- Exclusividade.
- Sofisticação.

## Referências estéticas

Utilize como inspiração:

- Nike Training Club.
- Nike Run Club.
- Apple Fitness.
- Strava.
- WHOOP.
- Gymshark.
- Revolut.
- Aplicativos esportivos premium.
- Design editorial contemporâneo.
- Identidades visuais de streetwear esportivo.

Não copie interfaces dessas marcas.

## Logotipo

Crie um símbolo original baseado em um capacete espartano estilizado.

Características:

- Minimalista.
- Vetorial.
- Simétrico ou visualmente equilibrado.
- Forte reconhecimento em tamanhos pequenos.
- Formas geométricas.
- Predominantemente branco.
- Faixa laranja horizontal na região dos olhos, inspirada na referência.
- Sem excesso de detalhes.
- Sem aparência de mascote infantil.
- Sem estética genérica de time de e-sports.

Crie variações:

1. Símbolo isolado.
2. Símbolo acompanhado da palavra SPARTAN.
3. Logotipo horizontal.
4. Logotipo vertical.
5. Versão monocromática branca.
6. Versão monocromática preta.
7. Versão laranja.
8. Ícone do aplicativo.
9. Ícone adaptativo Android.
10. Splash screen.
11. Versão para medalhas e conquistas.

O lettering SPARTAN deve utilizar letras maiúsculas, fortes, condensadas e levemente inclinadas.

A logo deve ser implementada em SVG e disponibilizada como componente reutilizável.

Não utilize emojis como logotipo.

---

# 5. PALETA DE CORES

## Dark mode — tema principal

```ts
export const darkColors = {
  primary: '#FF641C',
  primaryPressed: '#E8520B',
  primaryLight: '#FF8A52',

  background: '#0C0C0C',
  surface: '#191919',
  surfaceElevated: '#222222',
  surfaceSecondary: '#141414',

  textPrimary: '#F4F3EF',
  textSecondary: '#B4B4B4',
  textMuted: '#929292',

  border: '#2C2C2C',
  borderStrong: '#3D3D3D',

  success: '#B9FA73',
  warning: '#F3B65B',
  error: '#EF5350',
  info: '#79A9FF',

  gold: '#E7C361',
  silver: '#C4C8CE',
  bronze: '#B87D52',

  overlay: 'rgba(0, 0, 0, 0.65)',
  transparent: 'transparent',
};
```

## Light mode

```ts
export const lightColors = {
  primary: '#D94C0B',
  primaryPressed: '#B83C06',
  primaryLight: '#FFE7DA',

  background: '#F5F5F3',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSecondary: '#EEEEEC',

  textPrimary: '#101010',
  textSecondary: '#505050',
  textMuted: '#666666',

  border: '#E1E1DF',
  borderStrong: '#C9C9C7',

  success: '#267A34',
  warning: '#A66B12',
  error: '#C62828',
  info: '#2865C7',

  gold: '#A77813',
  silver: '#737D89',
  bronze: '#9A6038',

  overlay: 'rgba(0, 0, 0, 0.45)',
  transparent: 'transparent',
};
```

O dark mode será o tema visual principal do Spartan.

O usuário poderá alternar entre:

- Escuro.
- Claro.
- Seguir configuração do sistema.

Utilize o laranja de forma estratégica:

- Botões primários.
- Indicadores de progresso.
- Pontuação.
- Aba selecionada.
- Destaques competitivos.
- Elementos de marca.
- Conquistas especiais.

Não transforme toda a interface em laranja.

A maior parte da interface deve permanecer neutra.

Não utilize gradientes coloridos exagerados, sombras pesadas, neon excessivo ou efeitos de vidro em todos os componentes.

---

# 6. TIPOGRAFIA

Utilize:

## Fonte de interface

Inter.

Pesos:

- Regular 400.
- Medium 500.
- Semibold 600.
- Bold 700.
- ExtraBold 800.

## Fonte esportiva e editorial

Barlow Condensed.

Pesos:

- Semibold 600.
- Bold 700.
- ExtraBold 800.
- Black 900.
- Bold Italic, quando disponível.

Utilize Barlow Condensed em:

- Títulos de campanhas.
- Banners de desafios.
- Pontuações em destaque.
- Números esportivos.
- Conquistas.
- Telas promocionais.
- Paywall.
- Splash screen.

Utilize Inter na maior parte da interface, garantindo leitura confortável.

```ts
export const typography = {
  display: {
    fontSize: 48,
    lineHeight: 50,
    fontFamily: 'BarlowCondensed-ExtraBold',
  },
  hero: {
    fontSize: 40,
    lineHeight: 42,
    fontFamily: 'BarlowCondensed-Bold',
  },
  heading1: {
    fontSize: 30,
    lineHeight: 36,
    fontFamily: 'Inter-Bold',
  },
  heading2: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter-Bold',
  },
  heading3: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Inter-SemiBold',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Inter-Regular',
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter-Medium',
  },
  metric: {
    fontSize: 36,
    lineHeight: 40,
    fontFamily: 'BarlowCondensed-Bold',
  },
};
```

Não utilize SF Pro como fonte distribuída sem verificar sua licença.

A interface deve transmitir a organização visual e a qualidade tipográfica dos produtos Apple, mas manter sua identidade própria.

---

# 7. DESIGN SYSTEM

Crie um design system centralizado e reutilizável.

## Espaçamento

```ts
export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  section: 64,
};
```

## Bordas

```ts
export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};
```

## Regras visuais

- Margem horizontal padrão de 20 px.
- Cards com raio entre 12 e 20 px.
- Botões principais com altura entre 52 e 56 px.
- Ícones de 20 a 24 px.
- Áreas de toque com pelo menos 48 × 48 px.
- Bordas discretas com espessura de 1 px.
- Espaçamento entre seções de 24 a 32 px.
- Respeitar safe areas.
- Hierarquia visual clara.
- Não exagerar na quantidade de cards.
- Preferir agrupamentos naturais de informações.
- Não colocar todas as informações em caixas separadas.
- Evitar aparência excessivamente arredondada.
- Evitar componentes que pareçam aplicativos administrativos.

## Componentes reutilizáveis

Crie os seguintes componentes:

### Componentes fundamentais

- Button
- IconButton
- TextButton
- TextInput
- PasswordInput
- SearchInput
- TextArea
- Select
- Checkbox
- RadioButton
- Switch
- Badge
- Chip
- Avatar
- AvatarGroup
- Divider
- Card
- Surface
- BottomSheet
- Modal
- Dialog
- Toast
- Tooltip
- SegmentedControl
- ProgressBar
- ProgressRing
- Skeleton
- Spinner
- EmptyState
- ErrorState
- OfflineBanner
- ScreenContainer
- ScreenHeader
- SectionHeader

### Componentes esportivos

- ActivityCard
- ActivityPhoto
- ActivityTypeIcon
- WorkoutSummary
- MetricCard
- MetricValue
- ChallengeCard
- ChallengeBanner
- ChallengeProgress
- LeaderboardRow
- LeaderboardPodium
- RankingPosition
- RankingMovement
- StreakCalendar
- StreakCounter
- AchievementBadge
- AchievementCard
- LevelProgress
- XPIndicator
- PointsIndicator
- WeeklyActivityChart
- MonthlyActivityChart
- SportDistributionChart
- WorkoutCalendar
- AthleteProfileCard
- IntegrationCard
- PremiumCard
- ShareableAchievementCard

### Componentes sociais

- PostCard
- PostActions
- CommentItem
- CommentInput
- LikeButton
- FollowButton
- FriendCard
- FriendRequestCard
- NotificationItem
- InviteCard
- UserSearchResult
- UserMention
- ReportContentSheet

Todos os componentes devem possuir estados apropriados:

- Default.
- Pressed.
- Focused.
- Disabled.
- Loading.
- Error.
- Success.
- Selected.
- Empty.
- Offline.

---

# 8. ARQUITETURA DO FRONTEND

Organize o projeto com arquitetura modular orientada a funcionalidades.

```text
spartan/
├── apps/
│   └── mobile/
│       ├── app/
│       │   ├── _layout.tsx
│       │   ├── index.tsx
│       │   ├── (auth)/
│       │   ├── (onboarding)/
│       │   ├── (tabs)/
│       │   ├── challenges/
│       │   ├── activities/
│       │   ├── users/
│       │   ├── feed/
│       │   ├── achievements/
│       │   ├── integrations/
│       │   ├── notifications/
│       │   ├── premium/
│       │   └── settings/
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/
│       │   │   ├── sports/
│       │   │   ├── social/
│       │   │   └── navigation/
│       │   ├── features/
│       │   │   ├── auth/
│       │   │   ├── onboarding/
│       │   │   ├── home/
│       │   │   ├── challenges/
│       │   │   ├── activities/
│       │   │   ├── leaderboard/
│       │   │   ├── feed/
│       │   │   ├── friends/
│       │   │   ├── profile/
│       │   │   ├── achievements/
│       │   │   ├── integrations/
│       │   │   ├── notifications/
│       │   │   ├── subscriptions/
│       │   │   └── settings/
│       │   ├── hooks/
│       │   ├── services/
│       │   │   ├── api/
│       │   │   ├── mocks/
│       │   │   ├── storage/
│       │   │   ├── analytics/
│       │   │   └── notifications/
│       │   ├── stores/
│       │   ├── providers/
│       │   ├── theme/
│       │   │   ├── colors.ts
│       │   │   ├── typography.ts
│       │   │   ├── spacing.ts
│       │   │   ├── radius.ts
│       │   │   └── index.ts
│       │   ├── types/
│       │   ├── schemas/
│       │   ├── constants/
│       │   ├── utils/
│       │   └── config/
│       ├── assets/
│       │   ├── brand/
│       │   ├── fonts/
│       │   ├── illustrations/
│       │   ├── achievements/
│       │   ├── challenges/
│       │   └── images/
│       ├── tests/
│       ├── app.config.ts
│       ├── eas.json
│       └── package.json
├── api/
├── infra/
├── docs/
└── README.md
```

Caso o projeto existente já possua uma estrutura adequada, adapte esta proposta sem realizar migrações desnecessárias.

Evite arquivos com centenas de linhas que misturem lógica de negócio, serviços e apresentação.

---

# 9. NAVEGAÇÃO PRINCIPAL

Crie uma tab bar inferior personalizada com cinco posições.

```text
Início | Desafios | Treinar | Ranking | Perfil
```

Ícones:

- Início: House.
- Desafios: Trophy.
- Treinar: Plus.
- Ranking: ChartNoAxesColumnIncreasing.
- Perfil: UserRound.

O botão central Treinar deve ser destacado.

Características:

- Fundo laranja.
- Ícone preto.
- Formato quadrado com bordas moderadamente arredondadas.
- Tamanho aproximado de 52 a 56 px.
- Levemente elevado em relação à barra.
- Feedback háptico ao tocar.
- Animação suave de escala.

As outras abas devem utilizar ícones cinza quando inativas e laranja quando selecionadas.

A tab bar deve respeitar a safe area inferior.

Não permita que a barra cubra conteúdos roláveis.

Em telas de formulários completos, autenticação, câmera, onboarding e paywall, a tab bar deve ficar oculta quando necessário.

---

# 10. TELAS DE AUTENTICAÇÃO

## Tela 01 — Splash Screen

Tela inteiramente preta.

No centro:

- Símbolo Spartan branco.
- Faixa laranja na região dos olhos.
- Palavra SPARTAN abaixo do símbolo.
- Slogan Built by discipline.

Animação:

- Fade-in.
- Revelação progressiva do símbolo.
- Pequeno movimento da faixa laranja.
- Transição suave para a próxima rota.

Não adicione uma espera artificial depois que os recursos e a sessão estiverem carregados.

## Tela 02 — Boas-vindas

Utilize fotografia esportiva de alta qualidade ocupando grande parte da tela.

Preferência por fotografia editorial em preto e branco, com iluminação dramática e atletas reais.

Aplique um overlay escuro para garantir legibilidade.

Conteúdo:

- Logotipo Spartan.
- Headline: SUA EVOLUÇÃO COMEÇA AQUI.
- Descrição: Treine, desafie seus amigos e construa seu legado.
- Botão primário: Criar minha conta.
- Botão secundário: Já tenho uma conta.
- Links discretos para termos e privacidade.

A fotografia deve valorizar diferentes perfis esportivos e corporais.

## Tela 03 — Login

Elementos:

- Logotipo.
- Título: De volta à arena.
- Campo de e-mail.
- Campo de senha.
- Botão de visualização da senha.
- Esqueci minha senha.
- Botão Entrar.
- Separador.
- Continuar com Google.
- Continuar com Apple, conforme plataforma.
- Link para cadastro.

Validação em tempo real sem excesso de mensagens.

Implementar estado de carregamento e tratamento de credenciais inválidas.

## Tela 04 — Cadastro

Campos:

- Nome.
- Nome de usuário.
- E-mail.
- Senha.
- Confirmação de senha.
- Aceite dos termos.

Apresente requisitos de senha de maneira clara.

Valide disponibilidade do nome de usuário.

## Tela 05 — Recuperação de senha

Fluxo:

1. Informar e-mail.
2. Solicitar recuperação.
3. Exibir confirmação genérica de envio.
4. Abrir link de redefinição.
5. Definir nova senha.
6. Confirmar alteração.

Não permita enumeração de usuários por meio das mensagens.

---

# 11. ONBOARDING

Crie um onboarding moderno com indicadores de progresso.

O usuário pode pular etapas opcionais.

## Tela 06 — Objetivos

Título: O que te move?

Opções:

- Criar uma rotina de treino.
- Melhorar minha saúde.
- Competir com amigos.
- Ganhar condicionamento.
- Acompanhar minha evolução.
- Manter a constância.

Permitir seleção múltipla.

## Tela 07 — Modalidades

Título: Escolha sua arena.

Cards para:

- Musculação.
- Corrida.
- Caminhada.
- Ciclismo.
- Funcional.
- Cross training.
- Natação.
- Outros esportes.

Cada card deve possuir ícone, nome e estado selecionado.

## Tela 08 — Configuração do perfil

- Foto de perfil.
- Nome.
- Nome de usuário.
- Biografia opcional.
- Preferência de privacidade.

## Tela 09 — Encontrar amigos

- Campo de busca.
- Sugestões de usuários.
- Convidar por WhatsApp.
- Compartilhar link.
- Pular etapa.

Não solicitar acesso aos contatos automaticamente.

## Tela 10 — Permissões

Explique os benefícios antes de solicitar permissões do sistema.

Permissões possíveis:

- Notificações.
- Câmera.
- Galeria.
- Dados de atividades físicas.

Solicite apenas quando necessário e mediante ação do usuário.

Permita utilizar o aplicativo sem autorizar integrações opcionais.

---

# 12. HOME — TELA PRINCIPAL

A Home deve ser uma das telas mais bem trabalhadas visualmente.

Não utilize um dashboard administrativo.

## Cabeçalho

- Wordmark SPARTAN.
- Ícone de notificações.
- Pequeno indicador de notificações não lidas.
- Avatar do usuário quando apropriado.

## Saudação

Exibir uma saudação contextual:

Bom dia, guerreiro.

O nome do usuário pode ser exibido quando disponível.

## Hero principal

Criar um card esportivo editorial com fotografia, textura sutil ou símbolo Spartan em marca-d'água.

Texto:

DISCIPLINA DIÁRIA

VENÇA
O DIA.

Descrição:

Seu próximo nível começa agora.

Botão:

Registrar treino.

Evite que o banner ocupe espaço excessivo.

## Resumo semanal

Apresente três métricas principais:

- Pontos.
- Sequência atual.
- Treinos da semana.

Exemplo:

1.240 pontos.
7 dias de constância.
4 treinos na semana.

Utilize números grandes, pequenos ícones e labels discretas.

## Desafio ativo

Exibir o desafio principal do usuário.

Exemplo:

Projeto 30 dias.

- 8 participantes.
- 18 dias restantes.
- Progresso: 12 de 30.
- Posição: 3º lugar.
- Avatares sobrepostos.
- Barra de progresso laranja.
- Botão Ver desafio.

## Atividade semanal

Exibir uma representação compacta de segunda a domingo.

Dias ativos devem ser destacados em laranja.

Dias de descanso planejados devem possuir representação diferente de dias perdidos.

## Feed social

Título: Atividade dos amigos.

Cada publicação deverá exibir:

- Avatar.
- Nome.
- Horário da publicação.
- Tipo de atividade.
- Duração.
- Distância, quando aplicável.
- Foto, quando disponível.
- Pontos conquistados.
- Desafio associado.
- Curtidas.
- Comentários.
- Compartilhar.
- Menu de ações.

Utilize carregamento paginado e otimização de imagens.

A Home deve ter pull-to-refresh.

---

# 13. FEED SOCIAL

## Tela 12 — Feed completo

O feed deve possuir uma experiência social moderna.

Filtros:

- Amigos.
- Meus grupos.
- Todas as atividades permitidas.

Não exponha atividades privadas.

Tipos de publicação:

1. Check-in de academia.
2. Corrida.
3. Ciclismo.
4. Caminhada.
5. Conquista desbloqueada.
6. Desafio concluído.
7. Resultado de competição.

Cards de academia devem priorizar fotografia.

Cards de corrida e ciclismo devem priorizar dados esportivos.

Exemplo:

Lucas Costa

Corrida matinal

5,24 km | 28:40 | 5:28/km

+100 pontos

Os valores devem ser derivados de dados reais ou fixtures claramente identificadas.

Não exibir mapas de trajeto sem possuir dados, autorização e permissões correspondentes.

## Tela 13 — Publicação individual

Exibir detalhes completos da atividade, fotografia, métricas, comentários e ações permitidas.

## Tela 14 — Comentários

- Lista de comentários.
- Avatar.
- Nome.
- Texto.
- Horário.
- Responder.
- Curtir.
- Denunciar.
- Excluir comentário próprio.
- Campo de escrita fixo próximo ao teclado.

## Tela 15 — Notificações

Agrupar por:

- Hoje.
- Esta semana.
- Anteriores.

Exemplos:

- Lucas curtiu seu treino.
- Ana convidou você para um desafio.
- Você subiu duas posições no ranking.
- Sua atividade foi sincronizada.
- Nova conquista desbloqueada.

Implementar leitura individual e Marcar todas como lidas.

---

# 14. MÓDULO DE DESAFIOS

## Tela 16 — Meus desafios

Título: Seus desafios.

Tabs:

- Ativos.
- Explorar.
- Finalizados.

Botão destacado: Criar desafio.

Cada card deve conter:

- Capa esportiva.
- Nome.
- Modalidade.
- Participantes.
- Data de encerramento.
- Progresso individual.
- Posição atual.
- Status.
- Avatares.

## Tela 17 — Explorar desafios

- Campo de busca.
- Filtros por modalidade.
- Desafios oficiais.
- Desafios públicos.
- Desafios populares.
- Desafios recomendados.

Crie quatro identidades iniciais para desafios oficiais:

### THE 30

30 dias de constância.

Identidade laranja e preta.

### CENTURY

100 km em um mês.

Identidade branca e preta.

### ENDURANCE

Desafio de resistência e distância.

Identidade escura com fotografia de ciclismo.

### BROTHERHOOD

Desafios em equipe.

Identidade esportiva com fotografia de grupo.

## Tela 18 — Criar desafio

Crie um formulário em etapas.

Etapa 1 — Informações:

- Nome.
- Descrição.
- Capa.
- Ícone.

Etapa 2 — Modalidade:

- Todos os esportes.
- Musculação.
- Corrida.
- Caminhada.
- Ciclismo.
- Modalidade específica.

Etapa 3 — Objetivo:

- Número de treinos.
- Distância acumulada.
- Tempo acumulado.
- Pontos.
- Dias ativos.

Etapa 4 — Período:

- 7 dias.
- 15 dias.
- 30 dias.
- 60 dias.
- Personalizado.

Etapa 5 — Participantes e privacidade:

- Público.
- Privado por convite.
- Individual.
- Em equipes.
- Limite de participantes.

Etapa 6 — Regras e revisão.

Apresente uma prévia antes da confirmação.

## Tela 19 — Configurar regras

Permitir configuração de:

- Modalidades aceitas.
- Duração mínima.
- Limite diário.
- Exigência de foto.
- Origem dos treinos.
- Pontuação.
- Critério de desempate.
- Critérios de contestação.
- Fuso horário do desafio.

As regras competitivas devem ficar bloqueadas após o início ou seguir um fluxo formal de alteração com registro e consentimento adequado.

## Tela 20 — Detalhes do desafio

Cabeçalho com fotografia e título esportivo.

Informações:

- Nome.
- Período.
- Status.
- Participantes.
- Progresso individual.
- Posição atual.
- Tempo restante.
- Objetivo.
- Regras.

Tabs internas:

- Visão geral.
- Ranking.
- Atividades.
- Participantes.

Botões:

- Registrar treino.
- Convidar amigos.
- Compartilhar.

Administradores podem gerenciar participantes e ações permitidas.

## Tela 21 — Participantes

- Lista de membros.
- Avatar.
- Nome.
- Pontuação.
- Status.
- Papel no grupo.
- Busca.
- Perfil do participante.

## Tela 22 — Convites

Headline:

NINGUÉM
EVOLUI SOZINHO.

Exibir:

- Código de convite.
- Link compartilhável.
- QR Code.
- Copiar link.
- Compartilhar no WhatsApp.
- Compartilhamento nativo.

Utilizar deep links e Universal Links/App Links quando configurados.

## Tela 23 — Resultado final

Apresentar:

- Vencedor.
- Pódio.
- Classificação final.
- Estatísticas do grupo.
- Desempenho individual.
- Medalhas conquistadas.
- Compartilhamento de resultado.
- Criar revanche.

Animação de confete moderada e acessível.

---

# 15. CHECK-IN E ATIVIDADES

O fluxo de registro é central para o produto.

O usuário deve conseguir registrar um treino manual em poucos passos.

## Tela 24 — Selecionar atividade

Abrir um bottom sheet ao tocar no botão central.

Opções:

- Musculação.
- Corrida.
- Caminhada.
- Ciclismo.
- Funcional.
- Outros.
- Importar atividade.

Cada opção terá um ícone vetorial.

## Tela 25 — Check-in

Elementos:

- Modalidade selecionada.
- Área de captura de foto.
- Data e horário.
- Duração.
- Distância, quando aplicável.
- Descrição opcional.
- Desafios elegíveis.
- Visibilidade.
- Pontuação estimada.

Botão primário:

Publicar treino.

Para musculação, a fotografia deverá ser obrigatória quando exigida pelo desafio.

Para atividades importadas, a fotografia será opcional.

Valide campos de acordo com a modalidade.

## Tela 26 — Câmera

- Captura.
- Alternar câmera.
- Flash, quando suportado.
- Selecionar da galeria.
- Fechar.
- Prévia da foto.

Não solicite acesso à câmera até que o usuário escolha utilizá-la.

## Tela 27 — Revisar atividade

Apresente:

- Foto.
- Tipo de treino.
- Duração.
- Métricas.
- Desafios associados.
- Pontos estimados.
- Visibilidade.

Permitir edição antes da publicação.

## Tela 28 — Confirmação de treino

Tela animada com símbolo Spartan.

Texto:

MAIS UM
DIA VENCIDO.

Exibir:

- Pontos concedidos.
- XP conquistado.
- Progresso do desafio.
- Alteração de posição, quando confirmada.
- Conquista desbloqueada, quando aplicável.

Botões:

- Ver ranking.
- Compartilhar.
- Voltar ao início.

Se o treino estiver offline, exibir claramente que está aguardando sincronização, sem confirmar pontos competitivos antes da resposta do servidor.

## Tela 29 — Histórico

- Calendário.
- Filtros por esporte.
- Filtros por período.
- Lista de atividades.
- Busca.
- Resumo de métricas.

## Tela 30 — Detalhes da atividade

Exibir todos os dados autorizados.

Identificar origem:

- Manual.
- Strava.
- Apple Saúde.
- Health Connect.

Exibir status:

- Validada.
- Pendente.
- Em análise.
- Contestada.
- Rejeitada.

Permitir edição ou exclusão dentro das regras do desafio.

---

# 16. RANKING

## Tela 31 — Ranking principal

Título: A elite.

Permitir seleção de desafio ativo.

Filtros:

- Desafio.
- Semana.
- Período.
- Equipes, quando aplicável.

O ranking deve possuir um pódio visual.

Disposição:

Segundo | Primeiro | Terceiro

Primeiro lugar:

- Avatar maior.
- Destaque dourado ou laranja.
- Pequena coroa vetorial.
- Plataforma mais alta.
- Pontuação.

Segundo lugar:

- Prata.

Terceiro lugar:

- Bronze.

Abaixo, lista completa de participantes.

Cada linha deve apresentar:

- Posição.
- Avatar.
- Nome.
- Pontos.
- Variação de posição.
- Indicador de tendência.

A linha do usuário atual deve ser destacada.

Se estiver fora da área visível, apresentar sua posição em uma área fixa ou acessível rapidamente.

Exemplo:

1. Lucas Costa — 1.580 pts.
2. Bruno Martins — 1.410 pts.
3. Você — 1.240 pts.
4. Ana Ribeiro — 1.120 pts.
5. João Pedro — 980 pts.

A lista deve ser ordenada dinamicamente conforme os dados.

Não utilize posição fixa de ranking.

Não incremente pontos apenas visualmente sem atualizar o estado e recalcular as posições.

## Tela 32 — Pódio

Tela de visualização especial do resultado competitivo.

- Três primeiros colocados.
- Medalhas.
- Total de pontos.
- Estatísticas.
- Compartilhar resultado.

Utilize animações discretas na alteração de posições.

Para o MVP, utilize atualização periódica do ranking enquanto a tela estiver ativa, invalidação após atividades e atualização ao recuperar foco. Prepare a abstração para receber eventos em tempo real futuramente.

---

# 17. GAMIFICAÇÃO

Separe dois conceitos:

1. Pontos competitivos de cada desafio.
2. XP permanente da conta.

Os pontos de desafio reiniciam em novas competições.

O XP representa a trajetória do usuário.

## Níveis

| Nível | Nome | XP |
|---|---|---|
| 01 | Recruta | 0–499 |
| 02 | Soldado | 500–1.499 |
| 03 | Guerreiro | 1.500–3.499 |
| 04 | Hoplita | 3.500–6.999 |
| 05 | Elite | 7.000–14.999 |
| 06 | Lenda | 15.000+ |

Crie ícones vetoriais originais para cada nível.

Os níveis devem evoluir em complexidade visual, mantendo consistência.

## Conquistas

- Primeiro treino.
- Primeira vitória.
- Inabalável: 7 dias de constância.
- Imparável: 30 dias de constância.
- Forjado: 50 treinos.
- Maratonista: 100 km acumulados.
- Campeão: primeiro lugar em desafio.
- Irmandade: participação em desafio em equipe.
- Veterano: 100 treinos.
- Lendário: 500 treinos.
- Madrugador: atividades realizadas cedo, conforme regra.
- Retorno: retomada de uma rotina de atividades.

As medalhas devem possuir identidade própria.

Utilize formatos geométricos inspirados em:

- Escudos gregos.
- Elmos.
- Louros.
- Espadas estilizadas.
- Chamas.
- Coroas.
- Medalhas olímpicas.

Não utilize emojis como arte final.

## Tela 33 — Conquistas

Exibir:

- Medalhas desbloqueadas.
- Medalhas bloqueadas.
- Progresso.
- Raridade.
- Data de desbloqueio.
- Descrição.

Permitir compartilhar uma conquista.

## Tela 34 — Estatísticas

- Treinos por semana.
- Treinos por mês.
- Minutos ativos.
- Distância.
- Modalidades.
- Evolução do XP.
- Frequência.
- Histórico de desafios.
- Vitórias.
- Recordes pessoais.

Utilize gráficos simples e visualmente sofisticados.

## Tela 35 — Sequências

Calendário de constância.

Mostrar:

- Sequência atual.
- Maior sequência.
- Dias ativos.
- Descanso planejado.
- Meta semanal.

Não incentive excesso de exercícios.

Dias de recuperação podem fazer parte de metas de constância planejadas.

## Pontuação inicial sugerida

Implemente a pontuação por estratégia configurável, nunca espalhada pelos componentes.

Para desafios mistos, utilize inicialmente minutos de atividade válida como base comum.

Exemplo de política inicial:

- 2 pontos por minuto de atividade válida.
- Limite de 100 pontos-base por dia.
- Duração mínima configurável por modalidade.
- Atividades duplicadas não pontuam.
- Desafios específicos podem utilizar distância ou número de treinos.
- Bônus e critérios devem ser versionados.
- Assinantes PRO não recebem vantagens competitivas.

O backend deve ser a autoridade sobre a pontuação final.

O aplicativo poderá calcular apenas uma estimativa.

A fórmula inicial deverá ser documentada como hipótese de produto sujeita a validação.

---

# 18. PERFIL

## Tela 36 — Meu perfil

Cabeçalho:

- Avatar grande.
- Nome.
- Nome de usuário.
- Biografia.
- Nível.
- Editar perfil.
- Configurações.

Identidade:

SEU LEGADO.

Exibir:

- XP total.
- Pontos atuais em desafios.
- Treinos realizados.
- Amigos.
- Conquistas.
- Barra de progresso para o próximo nível.
- Sequência atual.
- Calendário de atividades.
- Estatísticas recentes.
- Histórico de desafios.

Tabs:

- Atividades.
- Conquistas.
- Estatísticas.

Inclua acesso ao Spartan PRO.

## Tela 37 — Perfil de outro usuário

- Avatar.
- Nome.
- Biografia.
- Nível.
- Estatísticas permitidas.
- Conquistas públicas.
- Atividades visíveis.
- Seguir.
- Adicionar amigo, conforme modelo social.
- Compartilhar perfil.
- Bloquear.
- Denunciar.

Respeitar perfis privados.

## Tela 38 — Amigos e seguidores

- Amigos.
- Seguidores.
- Seguindo.
- Solicitações.
- Busca.
- Remover amigo.
- Deixar de seguir.

## Tela 39 — Editar perfil

- Foto.
- Nome.
- Nome de usuário.
- Biografia.
- Modalidades favoritas.
- Preferências de perfil.

---

# 19. INTEGRAÇÕES

## Tela 40 — Aplicativos conectados

Título:

Tudo conectado.

Cards:

- Strava.
- Apple Saúde.
- Health Connect.

Cada card deve apresentar:

- Identidade do serviço.
- Descrição.
- Status.
- Última sincronização.
- Conectar.
- Desconectar.
- Sincronizar novamente.

Exibir somente integrações compatíveis com o sistema operacional.

## Tela 41 — Strava

Apresente:

- Benefícios.
- Dados importados.
- Permissões necessárias.
- Política de utilização.
- Botão Conectar com Strava.
- Status da conexão.
- Última sincronização.
- Desconectar.

Implementar OAuth por fluxo seguro intermediado pelo backend.

Nunca incluir client secret do Strava no aplicativo.

Não exibir atividades importadas para terceiros sem confirmar que o uso e a visibilidade são permitidos pelos termos aplicáveis da integração.

## Tela 42 — Apple Saúde

Disponível no iOS.

Explicar:

- Quais dados serão lidos.
- Finalidade da leitura.
- Como revogar permissões.
- Status da integração.

## Tela 43 — Health Connect

Disponível no Android compatível.

Explicar:

- Permissões.
- Dados importados.
- Sincronização.
- Gerenciamento de acesso.

As integrações HealthKit e Health Connect devem ser implementadas por módulos nativos compatíveis com Expo Development Build.

Não assumir que estarão disponíveis no Expo Go.

## Deduplicação

Prepare a lógica para identificar o mesmo treino importado por fontes diferentes.

Considerar:

- Identificador externo.
- Modalidade.
- Horário inicial.
- Horário final.
- Duração.
- Distância.
- Origem.
- Sobreposição temporal.

Não conceder pontuação duplicada.

---

# 20. SPARTAN PRO

## Tela 44 — Paywall

O paywall deve possuir aparência premium.

Fundo preto.

Símbolo Spartan em destaque.

Headline:

NÃO EXISTE
LIMITE.

Subtítulo:

Mais liberdade. Mais evolução. Mais Spartan.

Benefícios:

- Desafios ilimitados.
- Grupos maiores.
- Estatísticas avançadas.
- Temas exclusivos.
- Relatórios de evolução.
- Personalização de perfil.
- Conquistas cosméticas especiais.

Planos iniciais sugeridos:

Mensal: R$ 19,90.

Anual: R$ 149,90.

Os preços são hipóteses iniciais.

Em produção, utilizar os valores localizados fornecidos pelas lojas por meio do SDK de assinaturas.

Botão principal:

Desbloqueie seu potencial.

Incluir:

- Restaurar compras.
- Termos.
- Política de privacidade.
- Informações de cobrança recorrente.
- Cancelamento.
- Fechar paywall.

Não utilizar padrões enganosos de assinatura.

## Comparação dos planos

| Funcionalidade | Free | PRO |
|---|---|---|
| Registro de treinos | Sim | Sim |
| Feed | Sim | Sim |
| Ranking | Sim | Sim |
| Integrações | Sim | Sim |
| Desafios ativos criados | 2 | Ilimitados |
| Participantes por grupo criado | 10 | Até 100 |
| Estatísticas básicas | Sim | Sim |
| Estatísticas avançadas | Não | Sim |
| Temas exclusivos | Não | Sim |
| Relatórios avançados | Não | Sim |

## Tela 45 — Gerenciar assinatura

- Plano atual.
- Status.
- Data de renovação.
- Benefícios.
- Alterar plano.
- Gerenciar assinatura na loja.
- Restaurar compras.

A assinatura deve ser gerenciada inicialmente com RevenueCat, após configuração das contas e produtos nas lojas.

---

# 21. CONFIGURAÇÕES

## Tela 46 — Preferências

- Tema.
- Idioma.
- Unidade de medida.
- Preferência de notificações.
- Feedback háptico.
- Movimento reduzido.

## Tela 47 — Privacidade

- Perfil público ou privado.
- Visibilidade de atividades.
- Visibilidade de fotos.
- Visibilidade de estatísticas.
- Configuração de seguidores.
- Usuários bloqueados.
- Consentimentos.
- Exportar dados.

Utilizar configurações de privacidade conservadoras por padrão.

## Tela 48 — Segurança

- Alterar senha.
- Sessões ativas.
- Dispositivos conectados.
- Encerrar outras sessões.
- Autenticação adicional, quando disponível.

## Tela 49 — Ajuda e suporte

- Perguntas frequentes.
- Central de ajuda.
- Reportar problema.
- Contato.
- Termos de uso.
- Política de privacidade.
- Versão do aplicativo.

## Tela 50 — Exclusão da conta

Apresente:

- Consequências da exclusão.
- Dados afetados.
- Opção de exportação.
- Confirmação de identidade.
- Confirmação final.

Não simule a exclusão definitiva se o backend não estiver disponível.

---

# 22. MICROINTERAÇÕES E ANIMAÇÕES

Utilize React Native Reanimated e Expo Haptics.

As animações devem ser sofisticadas, discretas e funcionais.

## Animações esperadas

- Entrada de tela com fade e movimento vertical de poucos pixels.
- Transições fluidas entre páginas.
- Press feedback com escala aproximada de 0,97.
- Abertura de bottom sheets com movimento natural.
- Animação numérica de pontos.
- Animação de preenchimento das barras de progresso.
- Movimento de posição no ranking.
- Animação do coração ao curtir.
- Revelação de medalhas.
- Confete ao concluir desafios.
- Feedback de check-in concluído.
- Skeleton durante carregamento.
- Animação sutil no botão central de treino.
- Transição entre temas.

Durações sugeridas:

```ts
export const motion = {
  fast: 120,
  normal: 200,
  slow: 300,
  celebration: 800,
};
```

Respeite a configuração de movimento reduzido do sistema.

Evite animações que bloqueiem interações.

Não anime continuamente elementos que não precisam de movimento.

---

# 23. NOTIFICAÇÕES

Crie uma estratégia de notificações não invasiva.

Categorias:

- Interações sociais.
- Convites.
- Desafios.
- Ranking.
- Conquistas.
- Lembretes.
- Sincronização.
- Segurança.
- Assinatura.

Exemplos de microcopy:

- Lucas acabou de registrar um treino.
- Você subiu para o 2º lugar.
- Seu desafio termina amanhã.
- Uma nova conquista faz parte do seu legado.
- Hoje é uma nova oportunidade.
- Seus treinos foram sincronizados.
- Recuperação também faz parte da evolução.

Permitir ativação e desativação por categoria.

Para notificações de engajamento:

- Limite inicial de duas notificações por dia.
- Evitar repetição da mesma mensagem.
- Agrupar interações semelhantes.
- Respeitar horário silencioso.
- Permitir personalizar horários.
- Não utilizar culpa ou pressão excessiva.

Notificações essenciais de segurança e ações explicitamente solicitadas devem possuir tratamento separado.

---

# 24. ACESSIBILIDADE

Implemente:

- Contraste compatível com WCAG AA, quando aplicável.
- Suporte a VoiceOver.
- Suporte a TalkBack.
- Accessibility labels.
- Accessibility roles.
- Estados acessíveis.
- Fontes dinâmicas.
- Áreas de toque adequadas.
- Movimento reduzido.
- Navegação consistente.
- Formulários com labels identificáveis.
- Mensagens de erro compreensíveis.
- Gráficos acompanhados de alternativas textuais.

Não utilize apenas a cor para representar sucesso, erro ou posição no ranking.

Evite truncamento de textos essenciais quando o tamanho da fonte estiver ampliado.

---

# 25. PERFORMANCE

O aplicativo deverá funcionar bem em dispositivos intermediários Android e iOS.

Implemente:

- FlatList ou lista virtualizada apropriada para feeds.
- Paginação por cursor.
- Cache de imagens.
- Compressão de fotografias.
- Lazy loading.
- Memoização quando necessária.
- Cancelamento de requisições obsoletas.
- Deduplicação de requisições.
- Cache com TanStack Query.
- Prefetch de dados relevantes.
- Atualização otimista para curtidas com rollback.
- Estados de carregamento progressivo.
- Controle de re-renderizações.
- Persistência de rascunhos.

As fotos devem ser comprimidas antes do upload.

Configuração inicial sugerida:

- Dimensão máxima: 1600 px no lado maior.
- JPEG ou WebP quando suportado.
- Qualidade aproximada: 75–85%.
- Remoção de metadados de localização quando não necessários.
- Limite de tamanho validado no backend.
- Thumbnail para o feed.

Não carregar imagens em resolução original em listas.

M�dia:

- Upload direto do app para o Cloudflare R2 via URL pré-assinada (rota /media/presigned-upload), seguido de confirmação (/media/{id}/confirm).
- Bucket privado. Fotos de atividades privadas ou restritas a amigos só são acessíveis por URL assinada de curta duração.
- Thumbnails gerados no backend ou via serviço de imagens da Cloudflare, nunca carregando a imagem original no feed.
- Validação de tipo, tamanho e dimensões no backend.

---

# 26. FUNCIONAMENTO OFFLINE

O usuário deve conseguir preparar e registrar treinos mesmo em conexão instável.

Implementar:

- Cache do último conteúdo disponível.
- Banner de indisponibilidade de conexão.
- Rascunhos persistidos localmente.
- Fila de atividades pendentes.
- Identificador único de idempotência por registro.
- Sincronização ao recuperar conexão.
- Retentativa controlada.
- Estado de erro recuperável.

Status possíveis:

```ts
type SyncStatus =
  | 'LOCAL_DRAFT'
  | 'PENDING'
  | 'UPLOADING'
  | 'SYNCED'
  | 'FAILED';
```

Não conceder posição oficial no ranking antes da confirmação do backend.

---

# 27. CAMADA DE SERVIÇOS E API

Crie um cliente HTTP centralizado.

```text
services/api/
├── client.ts
├── auth.service.ts
├── user.service.ts
├── activity.service.ts
├── challenge.service.ts
├── leaderboard.service.ts
├── feed.service.ts
├── friend.service.ts
├── achievement.service.ts
├── integration.service.ts
├── notification.service.ts
└── subscription.service.ts
```

Utilize a variável:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080/api/v1
EXPO_PUBLIC_USE_MOCKS=true
```

Variáveis do backend (nunca com prefixo EXPO_PUBLIC): R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, DATABASE_URL, JWT_SECRET, STRAVA_CLIENT_SECRET.

Adapte o endereço da API para execução em emuladores e dispositivos físicos.

Não inclua segredos em variáveis EXPO_PUBLIC.

O cliente HTTP deve suportar:

- Authorization Bearer.
- Access Token.
- Refresh Token.
- Rotação de refresh.
- Timeout.
- Cancelamento.
- Tratamento centralizado de erros.
- Renovação de sessão sem múltiplas solicitações concorrentes.
- Logout em caso de sessão inválida.
- Identificação de erros de rede.
- Idempotency-Key.

Formato sugerido de erro:

```json
{
  "code": "ACTIVITY_ALREADY_REGISTERED",
  "message": "Esta atividade já foi registrada.",
  "details": {},
  "traceId": "request-identifier"
}
```

## Rotas esperadas

```text
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
POST   /auth/oauth/google
POST   /auth/oauth/apple
POST   /auth/password/forgot
POST   /auth/password/reset

GET    /users/me
PATCH  /users/me
GET    /users/{id}
GET    /users/search
GET    /users/me/stats
GET    /users/me/achievements
GET    /users/me/streak
GET    /users/me/sessions
DELETE /users/me/sessions/{id}
POST   /users/me/data-export
DELETE /users/me

GET    /friends
POST   /friends/requests
GET    /friends/requests
PATCH  /friends/requests/{id}
DELETE /friends/{id}

POST   /users/{id}/follow
DELETE /users/{id}/follow
POST   /users/{id}/block
DELETE /users/{id}/block

GET    /challenges
POST   /challenges
GET    /challenges/{id}
PATCH  /challenges/{id}
POST   /challenges/{id}/join
POST   /challenges/{id}/leave
GET    /challenges/{id}/members
GET    /challenges/{id}/leaderboard
GET    /challenges/{id}/activities
GET    /challenges/{id}/results
POST   /challenges/{id}/invites
POST   /challenges/join-by-code

GET    /activities
POST   /activities
GET    /activities/{id}
PATCH  /activities/{id}
DELETE /activities/{id}
POST   /activities/{id}/report

GET    /feed
GET    /posts/{id}
POST   /posts/{id}/likes
DELETE /posts/{id}/likes
GET    /posts/{id}/comments
POST   /posts/{id}/comments
DELETE /comments/{id}
POST   /posts/{id}/report

GET    /notifications
PATCH  /notifications/{id}/read
POST   /notifications/read-all
POST   /devices/push-token
DELETE /devices/{id}

GET    /integrations
POST   /integrations/strava/connect
DELETE /integrations/strava
POST   /integrations/strava/sync
POST   /integrations/health/activities

POST   /media/presigned-upload
POST   /media/{id}/confirm

GET    /subscriptions/me
GET    /subscriptions/entitlements
```

As rotas são contratos iniciais propostos.

Caso o backend já possua contratos diferentes, utilize adapters e documente as divergências.

---

# 28. MODELOS TYPESCRIPT

Crie modelos tipados.

Exemplo:

```ts
export type ActivityType =
  | 'STRENGTH'
  | 'RUNNING'
  | 'WALKING'
  | 'CYCLING'
  | 'FUNCTIONAL'
  | 'SWIMMING'
  | 'OTHER';

export type ActivitySource =
  | 'MANUAL'
  | 'STRAVA'
  | 'HEALTH_KIT'
  | 'HEALTH_CONNECT';

export type ActivityStatus =
  | 'PENDING'
  | 'VALIDATED'
  | 'UNDER_REVIEW'
  | 'REJECTED';

export interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  source: ActivitySource;
  status: ActivityStatus;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  distanceMeters?: number;
  photoUrl?: string;
  description?: string;
  xpAwarded?: number;
  visibility: 'PUBLIC' | 'FRIENDS' | 'PRIVATE';
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  timezone: string;
  goalType: 'POINTS' | 'WORKOUTS' | 'DISTANCE' | 'DURATION';
  goalValue: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'FINISHED';
  participantCount: number;
  participantLimit: number;
  allowedActivityTypes: ActivityType[];
  requirePhoto: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  position: number;
  points: number;
  completedActivities: number;
  positionChange: number;
  isCurrentUser: boolean;
}
```

Implemente os demais modelos necessários:

- User.
- UserProfile.
- UserStats.
- Friend.
- FriendRequest.
- Post.
- Comment.
- Achievement.
- ChallengeMember.
- ChallengeRules.
- ChallengeInvite.
- Notification.
- Integration.
- Subscription.
- Entitlements.
- PaginatedResponse.
- ApiError.

Não utilize any para contornar erros de tipagem.

---

# 29. DADOS MOCKADOS E MODO DEMONSTRAÇÃO

Se o backend não estiver pronto, o aplicativo deverá possuir um modo demonstração funcional.

Crie fixtures centralizadas.

Inclua:

- 12 usuários fictícios.
- 20 atividades.
- 5 desafios.
- 15 publicações.
- 12 conquistas.
- Histórico de 30 dias.
- Notificações variadas.
- Ranking com diferentes posições.
- Usuários públicos e privados.
- Atividades pendentes e sincronizadas.

Permita no modo demonstração:

- Fazer login fictício.
- Navegar entre todas as telas implementadas.
- Criar desafio.
- Participar de desafio.
- Registrar treino.
- Selecionar foto.
- Atualizar pontuação.
- Atualizar XP.
- Recalcular ranking.
- Curtir publicações.
- Comentar.
- Editar perfil.
- Alterar tema.
- Visualizar conquistas.
- Simular estados das integrações.
- Visualizar paywall.

Mantenha os estados coerentes entre as telas.

Não permita que uma atividade adicionada desapareça ao navegar para outra tela.

Utilize um repositório mock persistido localmente e uma interface compartilhada com a implementação HTTP.

Não simule pagamentos reais nem conexões OAuth como se tivessem sido concluídos.

---

# 30. SEGURANÇA E PRIVACIDADE

Implemente práticas compatíveis com a LGPD e requisitos de segurança mobile.

- Tokens no SecureStore.
- Nunca armazenar tokens sensíveis no AsyncStorage.
- Comunicação HTTPS em produção.
- Nenhum segredo no código.
- Validação de entradas.
- Controle de visibilidade das atividades.
- Fluxos de bloqueio e denúncia.
- Consentimento específico para dados de saúde.
- Solicitação mínima de permissões.
- Exportação de dados.
- Exclusão da conta.
- Revogação de integrações.
- Proteção de fotografias privadas.
- URLs de mídia autorizadas.
- Remoção de metadados desnecessários.
- Logs sem tokens ou dados de saúde.
- Não utilizar dados de saúde para segmentação publicitária.
- Não publicar localização precisa por padrão.

Implemente os recursos de denúncia e bloqueio necessários para uma plataforma com conteúdo gerado por usuários.

O backend deverá validar todas as permissões e regras competitivas.

O frontend não deve ser considerado uma barreira de segurança.

---

# 31. ESTADOS DE INTERFACE

Todas as telas que dependem de dados devem implementar:

## Loading

Skeleton compatível com o conteúdo esperado.

## Empty

Ilustração ou ícone vetorial minimalista.

Exemplo:

Sua primeira batalha começa aqui.

## Error

Mensagem compreensível.

Exemplo:

Não foi possível carregar seus desafios.

Botão:

Tentar novamente.

## Offline

Mensagem:

Sem conexão. Seus registros pendentes serão sincronizados quando possível.

## Success

Feedback visual breve e contextual.

## Permission denied

Explique por que a funcionalidade depende da permissão e ofereça alternativa ou acesso às configurações do sistema quando apropriado.

## Session expired

Solicite nova autenticação sem perder rascunhos que possam ser preservados de forma segura.

---

# 32. ANALYTICS

Crie uma interface de analytics independente de fornecedor.

Eventos iniciais:

```text
app_opened
onboarding_started
onboarding_completed
signup_completed
login_completed
challenge_created
challenge_joined
challenge_invite_shared
challenge_completed
activity_started
activity_submitted
activity_synced
activity_failed
feed_post_liked
feed_comment_created
friend_request_sent
leaderboard_viewed
achievement_unlocked
integration_connection_started
integration_connected
integration_disconnected
paywall_viewed
subscription_started
subscription_cancelled
```

Utilize propriedades não sensíveis.

Não envie fotografias, tokens, descrições privadas, informações médicas ou dados detalhados de saúde para serviços de analytics.

---

# 33. TESTES E QUALIDADE

Implemente testes para:

- Formulários.
- Validação de entrada.
- Cálculo estimado de pontos.
- Sistema de níveis.
- Ordenação do ranking.
- Deduplicação de atividades.
- Fila offline.
- Renovação de sessão.
- Troca de tema.
- Componentes essenciais.
- Fluxo de login.
- Criação de desafios.
- Registro de atividades.
- Curtidas.
- Comentários.
- Privacidade.

Utilize ferramentas compatíveis:

- Jest.
- React Native Testing Library.
- Maestro para E2E mobile.
- ESLint.
- Prettier.
- TypeScript.

Crie testes especialmente para regras de negócio.

Execute, conforme os scripts configurados:

```bash
npm run lint
npm run typecheck
npm run test
```

Utilize o gerenciador de pacotes já adotado pelo repositório.

Não altere lockfiles ou versões principais de dependências sem necessidade.

Corrija os erros encontrados.

Não declare que testes foram aprovados quando não tiver executado os testes.

---

# 34. PADRÕES VISUAIS OBRIGATÓRIOS

O aplicativo não pode apresentar:

- Aparência de template genérico.
- Aparência de dashboard web adaptado para celular.
- Uso exagerado de cards.
- Excesso de gradientes.
- Excesso de sombras.
- Botões com proporções inconsistentes.
- Fontes aleatórias.
- Ícones de bibliotecas diferentes sem padronização.
- Emojis como ícones principais.
- Elementos apertados.
- Hierarquia tipográfica confusa.
- Espaçamentos arbitrários.
- Textos cortados.
- Navegação sem safe area.
- Botões sem funcionamento.
- Telas sem estado vazio.
- Imagens distorcidas.
- Dados mockados espalhados nos componentes.
- Experiências artificiais de pagamento.
- Integrações falsas apresentadas como reais.
- Cópias diretas da interface do Strava ou Gymrats.
- Estética de jogo infantil.
- Linguagem agressiva ou humilhante.

O resultado deve ser minimalista, esportivo e premium.

A identidade visual deve lembrar uma marca esportiva de alto padrão, não um jogo de fantasia medieval.

---

# 35. ORDEM DE IMPLEMENTAÇÃO

## Fase 1 — Fundação

- Analisar repositório.
- Configurar dependências.
- Organizar arquitetura.
- Configurar TypeScript.
- Configurar Expo Router.
- Implementar design tokens.
- Implementar temas.
- Configurar fontes.
- Criar logo.
- Criar componentes fundamentais.
- Criar camada de serviços.
- Criar dados mockados.
- Implementar navegação.

## Fase 2 — Entrada no produto

- Splash screen.
- Boas-vindas.
- Login.
- Cadastro.
- Recuperação de senha.
- Onboarding.

## Fase 3 — Experiência principal

Prioridade visual máxima.

- Home.
- Tab bar personalizada.
- Feed.
- Meus desafios.
- Detalhes do desafio.
- Ranking.
- Perfil.
- Check-in.

Essas telas devem estar visualmente consistentes antes de expandir o restante.

## Fase 4 — Fluxos sociais

- Criação de desafio.
- Convites.
- Participantes.
- Amigos.
- Curtidas.
- Comentários.
- Notificações.
- Compartilhamento.
- Denúncias.
- Bloqueios.

## Fase 5 — Gamificação

- XP.
- Níveis.
- Medalhas.
- Estatísticas.
- Sequências.
- Resultados.
- Pódio.
- Animações de conquistas.

## Fase 6 — Monetização e integrações

- Spartan PRO.
- Gerenciamento de assinatura.
- Telas de integração.
- Strava.
- HealthKit.
- Health Connect.
- RevenueCat.

Implemente conexões reais somente quando as credenciais e configurações necessárias estiverem disponíveis.

## Fase 7 — Qualidade e publicação

- Offline.
- Acessibilidade.
- Performance.
- Segurança.
- Testes.
- Revisão visual.
- Configuração EAS.
- Ícones Android e iOS.
- Documentação.
- Preparação para publicação.

---

# 36. CRITÉRIOS DE ACEITE

O produto será considerado visualmente satisfatório quando:

1. Possuir identidade visual reconhecível como Spartan.
2. Possuir logotipo original e consistente.
3. Utilizar a paleta preta, branca e laranja definida.
4. Possuir dark mode e light mode funcionais.
5. Possuir navegação inferior consistente.
6. Possuir fluxo completo de registro de treino.
7. Possuir fluxo completo de criação de desafio.
8. Possuir ranking ordenado dinamicamente.
9. Possuir feed com interações funcionais.
10. Possuir gamificação visual.
11. Possuir perfil com estatísticas.
12. Possuir estados vazios, loading, erro e offline.
13. Possuir componentes reutilizáveis.
14. Possuir animações discretas e consistentes.
15. Possuir layouts adaptáveis a diferentes dispositivos.
16. Possuir acessibilidade básica implementada.
17. Não apresentar erros de TypeScript.
18. Não apresentar rotas quebradas.
19. Não apresentar informações incoerentes entre telas.
20. Possuir documentação para execução local.

---

# 37. ENTREGÁVEIS FINAIS

Entregue:

- Código-fonte organizado.
- Aplicativo mobile executável.
- Design system.
- Logotipo em SVG.
- Assets de marca.
- Ícones.
- Telas implementadas.
- Navegação funcional.
- Modo demonstração.
- Serviços preparados para backend.
- Modelos TypeScript.
- Testes.
- Configuração de ambientes.
- Arquivo .env.example.
- README com instruções.
- Documentação de arquitetura.
- Documentação dos fluxos.
- Lista de pendências reais.

Crie os documentos:

```text
docs/
├── PRODUCT.md
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md
├── SCREEN_MAP.md
├── API_CONTRACTS.md
├── GAMIFICATION.md
├── INTEGRATIONS.md
├── SECURITY.md
├── TESTING.md
└── ROADMAP.md
```

No final de cada fase, informe:

- Arquivos criados.
- Arquivos modificados.
- Funcionalidades implementadas.
- Testes executados.
- Erros encontrados.
- Decisões arquiteturais.
- Pendências.
- Como executar e validar.

---

# 38. INSTRUÇÃO FINAL

Comece agora analisando o repositório existente.

Implemente primeiro a fundação visual e as principais telas do Spartan.

Utilize a imagem anexada como referência artística para a marca.

Dê prioridade absoluta à qualidade visual da Home, dos desafios, do ranking, do check-in e do perfil.

Quero que o Spartan tenha personalidade própria.

O aplicativo deve ser suficientemente sofisticado para ser apresentado como uma startup fitness real, publicado nas lojas e demonstrado para potenciais usuários e investidores.

Não entregue somente textos, explicações ou imagens conceituais.

Implemente o produto.

Não declare funcionalidades concluídas quando estiverem apenas parcialmente implementadas.

Quando uma integração externa exigir credenciais ainda não disponíveis, implemente a arquitetura, os estados visuais e os contratos necessários, documentando claramente o que falta.

Não sacrifique qualidade visual, organização do código ou segurança para implementar uma quantidade maior de funcionalidades.

**SPARTAN — Built by discipline. United by competition.**
