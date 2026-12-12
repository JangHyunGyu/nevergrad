// Nevergrad SEO landing page generator.
// Run from the project root with: node seo/_generate.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;
const SITE = 'https://nevergrad.archerlab.dev';
const LASTMOD = '2026-10-01';
const ORIGIN_TRIAL_TOKEN = 'Agn9opFYdjvT/UqEIvt4RnCkmN8Kt+8/lzvg731pKSz7MpNoJkLvra/pLOIFgR9GZb39JbBGeJ+CDO++Tus3FggAAABmeyJvcmlnaW4iOiJodHRwczovL2FyY2hlcmxhYi5kZXY6NDQzIiwiZmVhdHVyZSI6IkhUTUxJbkNhbnZhcyIsImV4cGlyeSI6MTc5MjQ1NDQwMCwiaXNTdWJkb21haW4iOnRydWV9';

const HOME = {
  ko: '/',
  en: '/en/',
  ja: '/ja/',
  es: '/es/',
  fr: '/fr/',
  de: '/de/',
  pt: '/pt/',
  zh: '/zh/',
  'zh-tw': '/zh-tw/'
};

// Internal language code -> BCP 47 tag used for hreflang / <html lang> / JSON-LD inLanguage.
const LANG_TAGS = { zh: 'zh-CN', 'zh-tw': 'zh-TW' };
const OG_LOCALES = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', pt: 'pt_BR', zh: 'zh_CN', 'zh-tw': 'zh_TW' };
const tagOf = lang => LANG_TAGS[lang] || lang;

const LANG = {
  ko: {
    htmlLang: 'ko',
    cta: '지금 무료로 플레이',
    whyTitle: 'Nevergrad가 편한 이유',
    why: [
      '설치나 회원가입 없이 브라우저에서 바로 시작할 수 있습니다.',
      '5일 동안의 선택에 따라 다섯 히로인과의 관계와 일곱 가지 결말이 갈립니다.',
      '잔잔한 학원 로맨스로 시작해 미스터리와 심리 스릴러로 서서히 바뀝니다.',
      'PC와 휴대폰 브라우저에서 모두 플레이할 수 있습니다.'
    ],
    featureTitle: '게임 특징',
    features: [
      ['무료 플레이', '결제나 구독 없이 본편을 끝까지 플레이할 수 있습니다.'],
      ['다운로드 없음', '링크만 열면 바로 시작할 수 있으며 저장 기록은 브라우저에 남습니다.'],
      ['멀티 엔딩', '선택과 인물 관계에 따라 결말이 달라집니다.']
    ],
    howTitle: '30초 만에 시작하기',
    how: ['아래 플레이 버튼을 누르세요.', '이름을 입력하고 새 게임을 시작하세요.', '5일 동안 선택지를 골라 결말까지 가 보세요.'],
    faqTitle: '자주 묻는 질문',
    faqs: [
      ['정말 무료인가요?', '네. 결제나 구독, 회원가입 없이 브라우저에서 바로 플레이할 수 있습니다.'],
      ['모바일에서도 되나요?', '네. Chrome, Safari, Edge 같은 최신 휴대폰 브라우저에서 플레이할 수 있습니다.'],
      ['어떤 장르인가요?', '학원 로맨스로 시작해 미스터리와 심리 스릴러로 이어집니다. 선택에 따라 이야기가 갈립니다.'],
      ['진행 상황은 저장되나요?', '네. 진행 상황과 저장 기록은 같은 브라우저에 그대로 남습니다.']
    ],
    otherLangs: '다른 언어',
    footer: 'Nevergrad - 무료 브라우저 비주얼 노벨'
  },
  en: {
    htmlLang: 'en',
    cta: 'Play Free Now',
    whyTitle: 'Why Nevergrad',
    why: [
      'Start instantly in the browser with no install, no download, and no signup.',
      'Five days of choices branch into five heroines and seven endings.',
      'A gentle school romance gradually turns into mystery and psychological thriller.',
      'Playable on desktop and mobile browsers as the same web game.'
    ],
    featureTitle: 'What matches this search',
    features: [
      ['Free to play', 'Open the game and start the full story without payment or subscription.'],
      ['No download', 'Use the URL instead of an app install, with saves stored in your browser.'],
      ['Multiple endings', 'Your choices and relationships lead to different outcomes.']
    ],
    howTitle: 'Start in 30 seconds',
    how: ['Click the play button below.', 'Enter a name and begin a new game.', 'Make choices over five days and reach an ending.'],
    faqTitle: 'Frequently asked questions',
    faqs: [
      ['Is it really free?', 'Yes. Nevergrad is playable in the browser without payment, subscription, or signup.'],
      ['Does it work on mobile?', 'Yes. It runs in modern mobile browsers including Chrome, Safari, and Edge.'],
      ['What genre is it?', 'It starts as a romance visual novel and opens into a school mystery psychological thriller.'],
      ['Is progress saved?', 'On the same browser, progress and save slots are kept with localStorage.']
    ],
    otherLangs: 'Other languages',
    footer: 'Nevergrad - free browser visual novel'
  },
  ja: {
    htmlLang: 'ja',
    cta: '無料でプレイ',
    whyTitle: 'Nevergradを選ぶ理由',
    why: [
      'インストール、ダウンロード、登録なしでブラウザからすぐに開始できます。',
      '5日間の選択が5人のヒロインと7つのエンディングへ分岐します。',
      '序盤の学園ロマンスがミステリーと心理スリラーへ変化します。',
      'PCでもスマホでも同じWebゲームとして遊べます。'
    ],
    featureTitle: '検索意図に合うポイント',
    features: [
      ['無料プレイ', '支払いなしで本編をブラウザから開始できます。'],
      ['ダウンロード不要', 'アプリではなくURLを開くだけで、セーブもブラウザに保存されます。'],
      ['マルチエンディング', '選択と関係性によって異なる結末に進みます。']
    ],
    howTitle: '30秒で始める方法',
    how: ['下のプレイボタンを押します。', '名前を入力してニューゲームを開始します。', '5日間の選択を進めてエンディングを見ます。'],
    faqTitle: 'よくある質問',
    faqs: [
      ['本当に無料ですか？', 'はい。Nevergradは支払い、登録、サブスクなしでブラウザから遊べます。'],
      ['スマホでも遊べますか？', 'はい。Chrome、Safari、Edgeなどの最新モバイルブラウザに対応しています。'],
      ['どんなジャンルですか？', 'ロマンスビジュアルノベルから始まり、学園ミステリーと心理スリラーへ展開します。'],
      ['進行状況は保存されますか？', '同じブラウザではlocalStorageで進行状況とセーブが保持されます。']
    ],
    otherLangs: '他の言語',
    footer: 'Nevergrad - 無料ブラウザビジュアルノベル'
  },
  es: {
    htmlLang: 'es',
    cta: 'Jugar Gratis Ahora',
    whyTitle: 'Por qué Nevergrad',
    why: [
      'Empieza al instante en el navegador, sin instalación, descarga ni registro.',
      'Cinco días de decisiones se ramifican en cinco heroínas y siete finales.',
      'Un romance escolar suave se transforma en misterio y thriller psicológico.',
      'Se juega en navegadores de escritorio y móvil como el mismo juego web.'
    ],
    featureTitle: 'Qué encaja con esta búsqueda',
    features: [
      ['Gratis', 'Abre el juego y empieza la historia sin pago ni suscripción.'],
      ['Sin descarga', 'Usa la URL en lugar de instalar una app, con guardado en el navegador.'],
      ['Múltiples finales', 'Tus elecciones y relaciones llevan a desenlaces distintos.']
    ],
    howTitle: 'Empieza en 30 segundos',
    how: ['Pulsa el botón de jugar abajo.', 'Escribe un nombre y comienza una nueva partida.', 'Toma decisiones durante cinco días y alcanza un final.'],
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      ['¿Es realmente gratis?', 'Sí. Nevergrad se puede jugar en el navegador sin pago, suscripción ni registro.'],
      ['¿Funciona en móvil?', 'Sí. Funciona en navegadores móviles modernos como Chrome, Safari y Edge.'],
      ['¿Qué género es?', 'Empieza como visual novel romántica y se abre a misterio escolar y thriller psicológico.'],
      ['¿Se guarda el progreso?', 'En el mismo navegador, el progreso y las ranuras de guardado se conservan con localStorage.']
    ],
    otherLangs: 'Otros idiomas',
    footer: 'Nevergrad - visual novel gratis en navegador'
  },
  fr: {
    htmlLang: 'fr',
    cta: 'Jouer Gratuitement',
    whyTitle: 'Pourquoi Nevergrad',
    why: [
      'Commencez directement dans le navigateur, sans installation, téléchargement ni inscription.',
      'Cinq jours de choix mènent à cinq héroïnes et sept fins.',
      'Une romance scolaire douce bascule vers le mystère et le thriller psychologique.',
      'Le même jeu web fonctionne sur navigateur mobile et ordinateur.'
    ],
    featureTitle: 'Ce qui correspond à cette recherche',
    features: [
      ['Gratuit', 'Ouvrez le jeu et lancez l’histoire sans paiement ni abonnement.'],
      ['Sans téléchargement', 'Utilisez simplement l’URL, avec sauvegarde dans le navigateur.'],
      ['Fins multiples', 'Vos choix et relations conduisent à des issues différentes.']
    ],
    howTitle: 'Commencer en 30 secondes',
    how: ['Cliquez sur le bouton de jeu ci-dessous.', 'Entrez un nom et lancez une nouvelle partie.', 'Faites vos choix pendant cinq jours et atteignez une fin.'],
    faqTitle: 'Questions fréquentes',
    faqs: [
      ['Est-ce vraiment gratuit ?', 'Oui. Nevergrad se joue dans le navigateur sans paiement, abonnement ni inscription.'],
      ['Est-ce compatible mobile ?', 'Oui. Le jeu fonctionne dans les navigateurs mobiles récents comme Chrome, Safari et Edge.'],
      ['Quel est le genre ?', 'Le jeu commence comme un visual novel romantique, puis devient un mystère scolaire et thriller psychologique.'],
      ['La progression est-elle sauvegardée ?', 'Dans le même navigateur, la progression et les sauvegardes sont conservées avec localStorage.']
    ],
    otherLangs: 'Autres langues',
    footer: 'Nevergrad - visual novel gratuit en navigateur'
  },
  de: {
    htmlLang: 'de',
    cta: 'Jetzt Kostenlos Spielen',
    whyTitle: 'Warum Nevergrad',
    why: [
      'Starte direkt im Browser, ohne Installation, Download oder Registrierung.',
      'Fünf Tage voller Entscheidungen führen zu fünf Heldinnen und sieben Enden.',
      'Eine ruhige Schulromanze wird zu Mystery und psychologischem Thriller.',
      'Das gleiche Webspiel läuft auf Desktop- und Mobilbrowsern.'
    ],
    featureTitle: 'Was zu dieser Suche passt',
    features: [
      ['Kostenlos', 'Öffne das Spiel und starte die Story ohne Zahlung oder Abo.'],
      ['Ohne Download', 'Nutze die URL statt einer App-Installation, mit Spielständen im Browser.'],
      ['Mehrere Enden', 'Deine Entscheidungen und Beziehungen führen zu unterschiedlichen Ausgängen.']
    ],
    howTitle: 'In 30 Sekunden starten',
    how: ['Klicke unten auf den Spielen-Button.', 'Gib einen Namen ein und starte ein neues Spiel.', 'Triff fünf Tage lang Entscheidungen und erreiche ein Ende.'],
    faqTitle: 'Häufige Fragen',
    faqs: [
      ['Ist es wirklich kostenlos?', 'Ja. Nevergrad ist im Browser ohne Zahlung, Abo oder Registrierung spielbar.'],
      ['Läuft es mobil?', 'Ja. Es läuft in modernen mobilen Browsern wie Chrome, Safari und Edge.'],
      ['Welches Genre ist es?', 'Es beginnt als Romance Visual Novel und entwickelt sich zu Schulmystery und psychologischem Thriller.'],
      ['Wird der Fortschritt gespeichert?', 'Im selben Browser werden Fortschritt und Spielstände mit localStorage erhalten.']
    ],
    otherLangs: 'Andere Sprachen',
    footer: 'Nevergrad - kostenlose Browser Visual Novel'
  },
  pt: {
    htmlLang: 'pt',
    cta: 'Jogar Grátis Agora',
    whyTitle: 'Por que Nevergrad',
    why: [
      'Comece direto no navegador, sem instalação, download ou cadastro.',
      'Cinco dias de escolhas se ramificam em cinco heroínas e sete finais.',
      'Um romance escolar tranquilo vira mistério e thriller psicológico.',
      'O mesmo jogo web funciona em navegador de desktop e celular.'
    ],
    featureTitle: 'O que combina com esta busca',
    features: [
      ['Grátis', 'Abra o jogo e comece a história sem pagamento ou assinatura.'],
      ['Sem download', 'Use a URL em vez de instalar um app, com save no navegador.'],
      ['Múltiplos finais', 'Suas escolhas e relações levam a finais diferentes.']
    ],
    howTitle: 'Comece em 30 segundos',
    how: ['Clique no botão de jogar abaixo.', 'Digite um nome e inicie um novo jogo.', 'Faça escolhas por cinco dias e chegue a um final.'],
    faqTitle: 'Perguntas frequentes',
    faqs: [
      ['É grátis mesmo?', 'Sim. Nevergrad roda no navegador sem pagamento, assinatura ou cadastro.'],
      ['Funciona no celular?', 'Sim. Funciona em navegadores móveis modernos como Chrome, Safari e Edge.'],
      ['Qual é o gênero?', 'Começa como visual novel romântica e se abre para mistério escolar e thriller psicológico.'],
      ['O progresso é salvo?', 'No mesmo navegador, progresso e saves ficam preservados com localStorage.']
    ],
    otherLangs: 'Outros idiomas',
    footer: 'Nevergrad - visual novel grátis no navegador'
  },
  zh: {
    htmlLang: 'zh-CN',
    cta: '立即免费游玩',
    whyTitle: '为什么推荐 Nevergrad',
    why: [
      '无需安装，也不用注册，打开浏览器就能直接开始。',
      '五天里的每个选择，都会改变你与五位女主角的关系，以及最终的七种结局。',
      '从平静的校园恋爱起步，渐渐滑向悬疑与心理惊悚。',
      '同一款网页游戏，电脑和手机浏览器都能玩。'
    ],
    featureTitle: '游戏特色',
    features: [
      ['免费游玩', '不用付费，也不用订阅，打开就能玩完整主线。'],
      ['无需下载', '只要打开网址就能开始，存档保存在浏览器里。'],
      ['多结局', '你的选择和人物关系，会把故事带向不同的结局。']
    ],
    howTitle: '30 秒开始游戏',
    how: ['点击下方的“立即免费游玩”按钮。', '输入名字，开始新游戏。', '用五天时间做出选择，看看你会走到哪个结局。'],
    faqTitle: '常见问题',
    faqs: [
      ['真的免费吗？', '是的。无需付费、订阅或注册，直接在浏览器里就能玩。'],
      ['手机能玩吗？', '可以。支持 Chrome、Safari、Edge 等较新的手机浏览器。'],
      ['这是什么类型的游戏？', '以校园恋爱开场，逐步转向悬疑与心理惊悚的选择分支类剧情游戏。'],
      ['进度会保存吗？', '会。游戏进度和存档保存在同一个浏览器里。']
    ],
    otherLangs: '其他语言',
    footer: 'Nevergrad - 免费网页视觉小说'
  },
  'zh-tw': {
    htmlLang: 'zh-TW',
    cta: '立即免費遊玩',
    whyTitle: '為什麼推薦 Nevergrad',
    why: [
      '無需安裝，也不用註冊，打開瀏覽器就能直接開始。',
      '五天裡的每個選擇，都會改變你與五位女主角的關係，以及最終的七種結局。',
      '從平靜的校園戀愛起步，漸漸滑向懸疑與心理驚悚。',
      '同一款網頁遊戲，電腦和手機瀏覽器都能玩。'
    ],
    featureTitle: '遊戲特色',
    features: [
      ['免費遊玩', '不用付費，也不用訂閱，打開就能玩完整主線。'],
      ['無需下載', '只要打開網址就能開始，存檔儲存在瀏覽器裡。'],
      ['多結局', '你的選擇和人物關係，會把故事帶向不同的結局。']
    ],
    howTitle: '30 秒開始遊戲',
    how: ['點擊下方的「立即免費遊玩」按鈕。', '輸入名字，開始新遊戲。', '用五天時間做出選擇，看看你會走到哪個結局。'],
    faqTitle: '常見問題',
    faqs: [
      ['真的免費嗎？', '是的。無需付費、訂閱或註冊，直接在瀏覽器裡就能玩。'],
      ['手機也能玩嗎？', '可以。支援 Chrome、Safari、Edge 等較新的手機瀏覽器。'],
      ['這是什麼類型的遊戲？', '以校園戀愛開場，逐步轉向懸疑與心理驚悚的選擇分支類劇情遊戲。'],
      ['進度會儲存嗎？', '會。遊戲進度和存檔儲存在同一個瀏覽器裡。']
    ],
    otherLangs: '其他語言',
    footer: 'Nevergrad - 免費網頁視覺小說'
  }
};

const CLUSTERS = [
  {
    id: 'free-browser-visual-novel',
    pages: {
      ko: {
        slug: 'muryo-visual-novel-browser',
        h1: '브라우저로 즐기는 무료 비주얼 노벨 - Nevergrad',
        title: '브라우저로 즐기는 무료 비주얼 노벨 | Nevergrad',
        meta: '무료 비주얼 노벨을 브라우저에서 바로 플레이해 보세요. Nevergrad는 다운로드 없이 즐기는 학원 미스터리 게임입니다.',
        intro: '무료 비주얼 노벨을 찾고 있다면 설치 없이 링크만 열어 시작할 수 있습니다. Nevergrad는 5일 동안의 선택이 일곱 가지 결말로 이어지는 학원 미스터리 비주얼 노벨입니다.',
        angleTitle: '브라우저에서 바로 시작하는 장점',
        angle: ['결제 없이 첫 장면부터 플레이할 수 있습니다.', '학원물의 일상과 미스터리, 선택에 따른 분기가 한 작품에 담겨 있습니다.', '휴대폰에서도 링크만 열면 같은 게임을 시작할 수 있습니다.']
      },
      en: {
        slug: 'free-browser-visual-novel',
        h1: 'Free Browser Visual Novel - Play Nevergrad Online',
        title: 'Free Browser Visual Novel | Play Nevergrad Online',
        meta: 'Play a free browser visual novel online. Nevergrad is a school mystery choice game with no download, five heroines, and seven endings.',
        intro: 'If you are looking for a free browser visual novel, the best path is a game that starts from a link. Nevergrad runs in the browser and turns five days of choices into a school mystery with seven endings.',
        angleTitle: 'Why this fits the keyword',
        angle: ['No payment wall before the story starts.', 'It matches visual novel, school story, mystery, and choice-game intent.', 'Desktop and mobile players can start from the same URL.']
      },
      ja: {
        slug: 'browser-visual-novel-muryo',
        h1: '無料ブラウザビジュアルノベル - Nevergrad',
        title: '無料ブラウザビジュアルノベル | Nevergrad',
        meta: '無料のブラウザビジュアルノベルを今すぐプレイ。Nevergradはダウンロード不要の学園ミステリー選択肢ゲームです。',
        intro: '無料のビジュアルノベルを探しているなら、インストール不要で開けるWebゲームが最短です。Nevergradはブラウザで始まり、5日間の選択と7つのエンディングへ進む学園ミステリーです。',
        angleTitle: '無料ブラウザVNとしての強み',
        angle: ['支払いなしで最初のシーンから遊べます。', 'ビジュアルノベル、学園、ミステリー、選択肢ゲームの検索意図に合います。', 'スマホでも同じURLから開始できます。']
      },
      es: {
        slug: 'visual-novel-gratis-navegador',
        h1: 'Visual Novel Gratis en Navegador - Nevergrad',
        title: 'Visual Novel Gratis en Navegador | Nevergrad',
        meta: 'Juega una visual novel gratis en navegador. Nevergrad es un misterio escolar con decisiones, sin descarga, cinco heroínas y siete finales.',
        intro: 'Si buscas una visual novel gratis en navegador, lo ideal es empezar desde un enlace. Nevergrad corre en el navegador y convierte cinco días de decisiones en un misterio escolar con siete finales.',
        angleTitle: 'Por qué encaja con la búsqueda',
        angle: ['No hay pago antes de empezar la historia.', 'Cubre intención de visual novel, historia escolar, misterio y decisiones.', 'Se puede iniciar desde la misma URL en PC o móvil.']
      },
      fr: {
        slug: 'visual-novel-gratuit-navigateur',
        h1: 'Visual Novel Gratuit en Navigateur - Nevergrad',
        title: 'Visual Novel Gratuit en Navigateur | Nevergrad',
        meta: 'Jouez à un visual novel gratuit en navigateur. Nevergrad est un mystère scolaire à choix, sans téléchargement, avec cinq héroïnes et sept fins.',
        intro: 'Pour trouver un visual novel gratuit en navigateur, le plus simple est un jeu qui démarre depuis un lien. Nevergrad se joue dans le navigateur et transforme cinq jours de choix en mystère scolaire à sept fins.',
        angleTitle: 'Pourquoi ce mot-clé fonctionne',
        angle: ['Aucun paiement avant le début de l’histoire.', 'Le jeu répond aux recherches visual novel, école, mystère et choix.', 'La même URL fonctionne sur ordinateur et mobile.']
      },
      de: {
        slug: 'kostenlose-browser-visual-novel',
        h1: 'Kostenlose Browser Visual Novel - Nevergrad',
        title: 'Kostenlose Browser Visual Novel | Nevergrad',
        meta: 'Spiele eine kostenlose Browser Visual Novel. Nevergrad ist ein Schulmystery mit Entscheidungen, ohne Download, fünf Heldinnen und sieben Enden.',
        intro: 'Wer eine kostenlose Browser Visual Novel sucht, will schnell aus einem Link starten. Nevergrad läuft im Browser und macht aus fünf Tagen voller Entscheidungen ein Schulmystery mit sieben Enden.',
        angleTitle: 'Warum dieses Keyword passt',
        angle: ['Keine Zahlung vor dem Story-Start.', 'Es trifft Suchintentionen rund um Visual Novel, Schule, Mystery und Entscheidungen.', 'Desktop und Mobilgeräte starten über dieselbe URL.']
      },
      pt: {
        slug: 'visual-novel-gratis-navegador-pt',
        h1: 'Visual Novel Grátis no Navegador - Nevergrad',
        title: 'Visual Novel Grátis no Navegador | Nevergrad',
        meta: 'Jogue uma visual novel grátis no navegador. Nevergrad é um mistério escolar com escolhas, sem download, cinco heroínas e sete finais.',
        intro: 'Se você procura uma visual novel grátis no navegador, o melhor é começar por um link. Nevergrad roda no navegador e transforma cinco dias de escolhas em um mistério escolar com sete finais.',
        angleTitle: 'Por que combina com a busca',
        angle: ['Não há pagamento antes do começo da história.', 'Atende buscas por visual novel, escola, mistério e jogo de escolhas.', 'A mesma URL funciona no computador e no celular.']
      },
      zh: {
        slug: 'mianfei-wangye-shijue-xiaoshuo',
        h1: '免费网页视觉小说 - 在线畅玩 Nevergrad',
        title: '免费网页视觉小说 | 在线玩 Nevergrad（简体中文）',
        meta: '在浏览器里免费玩视觉小说，无需下载。Nevergrad 是一款校园悬疑选择类游戏：五天、五位女主角、七种结局，支持简体中文。',
        intro: '想找一款免费的网页视觉小说？最省事的办法，就是挑一个点开链接就能玩的。Nevergrad 直接在浏览器里运行，把五天里的选择织成一个校园悬疑故事。',
        angleTitle: '为什么适合想玩免费网页视觉小说的你',
        angle: ['故事开始前没有任何付费门槛。', '校园、悬疑、选择分支，一次满足。', '电脑与手机浏览器都能顺畅游玩，并提供简体中文界面和剧情。']
      },
      'zh-tw': {
        slug: 'mianfei-wangye-shijue-xiaoshuo-zh-tw',
        h1: '免費網頁視覺小說 - 線上暢玩 Nevergrad',
        title: '免費網頁視覺小說 | 線上玩 Nevergrad（繁體中文）',
        meta: '在瀏覽器裡免費玩視覺小說，無需下載。Nevergrad 是一款校園懸疑選擇類遊戲：五天、五位女主角、七種結局，支援繁體中文。',
        intro: '想找一款免費的網頁視覺小說？最省事的辦法，就是挑一個點開連結就能玩的。Nevergrad 直接在瀏覽器裡運行，把五天裡的選擇織成一個校園懸疑故事。',
        angleTitle: '為什麼適合想玩免費網頁視覺小說的你',
        angle: ['故事開始前沒有任何付費門檻。', '校園、懸疑、選擇分支，一次滿足。', '電腦與手機瀏覽器都能順暢遊玩，並提供繁體中文介面與劇情。']
      }
    }
  },
  {
    id: 'no-download-visual-novel',
    pages: {
      ko: {
        slug: 'download-eopsi-visual-novel',
        h1: '다운로드 없이 즐기는 비주얼 노벨 - Nevergrad',
        title: '다운로드 없이 즐기는 비주얼 노벨 | Nevergrad',
        meta: '다운로드나 설치 없이 즐기는 무료 웹 비주얼 노벨입니다. Nevergrad는 브라우저에서 바로 시작하는 학원 미스터리 게임입니다.',
        intro: '실행 파일이나 앱을 깔지 않아도 Nevergrad를 시작할 수 있습니다. 링크만 열면 바로 플레이할 수 있는 무료 웹 비주얼 노벨입니다.',
        angleTitle: '설치 없이 바로 즐기는 방법',
        angle: ['최신 브라우저만 있으면 앱을 설치하지 않아도 플레이할 수 있습니다.', '저장 기록과 진행 상황은 같은 브라우저에 그대로 남습니다.', '짧은 체험판이 아니라 5일 분량의 이야기와 여러 결말을 볼 수 있습니다.']
      },
      en: {
        slug: 'visual-novel-no-download',
        h1: 'Visual Novel With No Download - Play Nevergrad',
        title: 'Visual Novel No Download | Play Nevergrad Free',
        meta: 'Play a visual novel with no download. Nevergrad is a free browser-based school mystery game with choices and multiple endings.',
        intro: 'A no-download visual novel should not require an installer, app store, or account before the story begins. Nevergrad starts from a browser link and keeps the experience lightweight.',
        angleTitle: 'Why it fits no-download intent',
        angle: ['No app install or desktop client is required.', 'Progress is stored on the same browser.', 'It offers a complete five-day structure with branching endings.']
      },
      ja: {
        slug: 'download-nashi-visual-novel',
        h1: 'ダウンロード不要のビジュアルノベル - Nevergrad',
        title: 'ダウンロード不要 ビジュアルノベル | Nevergrad',
        meta: 'ダウンロード不要で遊べる無料Webビジュアルノベル。Nevergradはブラウザで進む学園ミステリー選択肢ゲームです。',
        intro: 'ダウンロード不要のビジュアルノベルなら、インストーラーやアプリストアを通さずに物語を始められるべきです。Nevergradはブラウザのリンクからすぐに開始できます。',
        angleTitle: '無インストール検索に合う理由',
        angle: ['アプリを入れずに最新ブラウザで遊べます。', '同じブラウザに進行状況が保存されます。', '短い体験版ではなく、5日構成と分岐エンディングがあります。']
      },
      es: {
        slug: 'visual-novel-sin-descarga',
        h1: 'Visual Novel Sin Descarga - Juega Nevergrad',
        title: 'Visual Novel Sin Descarga | Nevergrad Gratis',
        meta: 'Juega una visual novel sin descarga. Nevergrad es un misterio escolar gratis en navegador, con decisiones y múltiples finales.',
        intro: 'Una visual novel sin descarga no debería pedir instalador, tienda de apps ni cuenta antes de empezar. Nevergrad se abre desde un enlace del navegador y mantiene la experiencia ligera.',
        angleTitle: 'Por qué encaja con sin descarga',
        angle: ['No requiere app ni cliente de escritorio.', 'El progreso se guarda en el mismo navegador.', 'Tiene estructura completa de cinco días y finales ramificados.']
      },
      fr: {
        slug: 'visual-novel-sans-telechargement',
        h1: 'Visual Novel Sans Téléchargement - Nevergrad',
        title: 'Visual Novel Sans Téléchargement | Nevergrad',
        meta: 'Jouez à un visual novel sans téléchargement. Nevergrad est un mystère scolaire gratuit en navigateur, avec choix et fins multiples.',
        intro: 'Un visual novel sans téléchargement ne doit pas imposer d’installateur, de boutique d’apps ou de compte avant le début. Nevergrad se lance depuis un simple lien de navigateur.',
        angleTitle: 'Pourquoi cela répond à la recherche',
        angle: ['Aucune application ou client de bureau nécessaire.', 'La progression reste dans le même navigateur.', 'Le jeu propose cinq jours complets et des fins ramifiées.']
      },
      de: {
        slug: 'visual-novel-ohne-download',
        h1: 'Visual Novel Ohne Download - Nevergrad Spielen',
        title: 'Visual Novel Ohne Download | Nevergrad Kostenlos',
        meta: 'Spiele eine Visual Novel ohne Download. Nevergrad ist ein kostenloses Browser-Schulmystery mit Entscheidungen und mehreren Enden.',
        intro: 'Eine Visual Novel ohne Download sollte keine Installation, keinen App Store und kein Konto vor dem Start verlangen. Nevergrad beginnt direkt über einen Browser-Link.',
        angleTitle: 'Warum es zu ohne Download passt',
        angle: ['Keine App und kein Desktop-Client nötig.', 'Der Fortschritt bleibt im selben Browser gespeichert.', 'Die Story bietet fünf Tage und verzweigte Enden.']
      },
      pt: {
        slug: 'visual-novel-sem-download',
        h1: 'Visual Novel Sem Download - Jogue Nevergrad',
        title: 'Visual Novel Sem Download | Nevergrad Grátis',
        meta: 'Jogue uma visual novel sem download. Nevergrad é um mistério escolar grátis no navegador, com escolhas e múltiplos finais.',
        intro: 'Uma visual novel sem download não deve exigir instalador, loja de apps ou conta antes da história. Nevergrad começa por um link do navegador e mantém tudo leve.',
        angleTitle: 'Por que atende a busca sem download',
        angle: ['Não precisa de app ou cliente de desktop.', 'O progresso fica salvo no mesmo navegador.', 'Oferece estrutura completa de cinco dias e finais ramificados.']
      },
      zh: {
        slug: 'wuxu-xiazai-galgame',
        h1: '无需下载的 Galgame - 直接在线玩 Nevergrad',
        title: '无需下载的 Galgame / 视觉小说 | Nevergrad 在线玩',
        meta: '想玩无需下载的视觉小说？Nevergrad 是浏览器里直接开玩的免费校园悬疑游戏，有选项分支和多个结局，支持简体中文。',
        intro: '无需下载的视觉小说，不该在开始之前就逼你装安装包、进应用商店或注册账号。Nevergrad 只要一个浏览器链接就能开始，体验轻巧。',
        angleTitle: '为什么说它真的“无需下载”',
        angle: ['不用装应用，也不用桌面客户端。', '进度保存在同一个浏览器里。', '完整的五天剧情和分支结局都在里面。']
      },
      'zh-tw': {
        slug: 'wuxu-xiazai-galgame-zh-tw',
        h1: '無需下載的 Galgame - 直接線上玩 Nevergrad',
        title: '無需下載的 Galgame / 視覺小說 | Nevergrad 線上玩（繁體中文）',
        meta: '想玩無需下載的視覺小說？Nevergrad 是瀏覽器裡直接開玩的免費校園懸疑遊戲，有選項分支與多個結局，支援繁體中文。',
        intro: '無需下載的視覺小說，不該在開始之前就逼你裝安裝包、進應用程式商店或註冊帳號。Nevergrad 只要一個瀏覽器連結就能開始，體驗輕巧。',
        angleTitle: '為什麼說它真的「無需下載」',
        angle: ['不用裝應用程式，也不用桌面用戶端。', '進度儲存在同一個瀏覽器裡。', '完整的五天劇情與分支結局都在裡面。']
      }
    }
  },
  {
    id: 'school-mystery-visual-novel',
    pages: {
      ko: {
        slug: 'hakgyo-mystery-game-muryo',
        h1: '무료 학교 미스터리 게임 - Nevergrad',
        title: '무료 학교 미스터리 게임 | Nevergrad 비주얼 노벨',
        meta: '무료 학교 미스터리 게임을 브라우저에서 플레이해 보세요. Nevergrad는 선택에 따라 관계와 결말이 갈리는 학원 스릴러 비주얼 노벨입니다.',
        intro: '익숙한 교실에서 낯선 규칙이 하나씩 드러납니다. Nevergrad는 평범한 전학 첫날부터 5일 동안 학교의 비밀을 추적하는 무료 비주얼 노벨입니다.',
        angleTitle: '학원 미스터리의 매력',
        angle: ['교실과 복도, 옥상, 기록실 같은 익숙한 학교 공간이 주요 무대입니다.', '선택에 따라 히로인과의 관계도, 진실에 다가가는 방식도 달라집니다.', '잔잔한 로맨스로 시작해 서서히 미스터리의 긴장감이 짙어집니다.']
      },
      en: {
        slug: 'school-mystery-visual-novel',
        h1: 'School Mystery Visual Novel - Nevergrad',
        title: 'School Mystery Visual Novel | Play Nevergrad Free',
        meta: 'Play a free school mystery visual novel in your browser. Nevergrad blends choices, heroines, hidden records, and seven endings.',
        intro: 'A school mystery works when familiar classrooms start feeling controlled by hidden rules. Nevergrad begins with a transfer day and follows five days of choices toward the secret beneath the school.',
        angleTitle: 'Why it matches school mystery intent',
        angle: ['Classrooms, hallways, rooftops, and records rooms carry the story.', 'Choices change relationships and how close you get to the truth.', 'The route shifts from romance into mystery as the week unfolds.']
      },
      ja: {
        slug: 'gakuen-mystery-game-muryo',
        h1: '無料の学園ミステリーゲーム - Nevergrad',
        title: '学園ミステリーゲーム 無料 | Nevergrad',
        meta: '無料の学園ミステリーゲームをブラウザでプレイ。Nevergradは選択肢と分岐エンディングを備えたビジュアルノベルです。',
        intro: '学園ミステリーは、見慣れた教室に不自然なルールが混ざった瞬間に強くなります。Nevergradは転校初日から始まり、5日間の選択で学校の秘密へ近づきます。',
        angleTitle: '学園ミステリー検索に合う理由',
        angle: ['教室、廊下、屋上、記録室が物語の中心です。', '選択によって関係性と真実への近づき方が変わります。', 'ロマンスからミステリーへ移行する構成です。']
      },
      es: {
        slug: 'juego-misterio-escolar-gratis',
        h1: 'Juego de Misterio Escolar Gratis - Nevergrad',
        title: 'Juego de Misterio Escolar Gratis | Nevergrad',
        meta: 'Juega un misterio escolar gratis en navegador. Nevergrad combina visual novel, decisiones, registros ocultos y siete finales.',
        intro: 'Un misterio escolar funciona cuando aulas familiares empiezan a obedecer reglas ocultas. Nevergrad empieza con un día de transferencia y sigue cinco días de elecciones hacia el secreto de la escuela.',
        angleTitle: 'Por qué encaja con misterio escolar',
        angle: ['Aulas, pasillos, azoteas y salas de registros sostienen la historia.', 'Las decisiones cambian relaciones y acceso a la verdad.', 'La ruta pasa de romance a misterio durante la semana.']
      },
      fr: {
        slug: 'jeu-mystere-scolaire-gratuit',
        h1: 'Jeu de Mystère Scolaire Gratuit - Nevergrad',
        title: 'Jeu de Mystère Scolaire Gratuit | Nevergrad',
        meta: 'Jouez à un mystère scolaire gratuit en navigateur. Nevergrad mélange visual novel, choix, dossiers cachés et sept fins.',
        intro: 'Un mystère scolaire devient fort quand des salles familières semblent suivre des règles cachées. Nevergrad commence par un transfert et suit cinq jours de choix vers le secret de l’école.',
        angleTitle: 'Pourquoi cela correspond au mystère scolaire',
        angle: ['Salles de classe, couloirs, toit et archives portent l’histoire.', 'Les choix changent les relations et l’accès à la vérité.', 'Le récit passe de la romance au mystère au fil de la semaine.']
      },
      de: {
        slug: 'schulmystery-spiel-kostenlos',
        h1: 'Kostenloses Schulmystery-Spiel - Nevergrad',
        title: 'Schulmystery-Spiel Kostenlos | Nevergrad',
        meta: 'Spiele ein kostenloses Schulmystery im Browser. Nevergrad verbindet Visual Novel, Entscheidungen, versteckte Akten und sieben Enden.',
        intro: 'Ein Schulmystery funktioniert, wenn vertraute Klassenzimmer plötzlich geheimen Regeln folgen. Nevergrad beginnt mit einem Schulwechsel und führt fünf Tage lang durch Entscheidungen zum Geheimnis der Schule.',
        angleTitle: 'Warum es zu Schulmystery passt',
        angle: ['Klassenzimmer, Flure, Dach und Archivräume tragen die Handlung.', 'Entscheidungen verändern Beziehungen und den Weg zur Wahrheit.', 'Die Route wechselt im Verlauf der Woche von Romance zu Mystery.']
      },
      pt: {
        slug: 'jogo-misterio-escolar-gratis',
        h1: 'Jogo de Mistério Escolar Grátis - Nevergrad',
        title: 'Jogo de Mistério Escolar Grátis | Nevergrad',
        meta: 'Jogue um mistério escolar grátis no navegador. Nevergrad mistura visual novel, escolhas, registros ocultos e sete finais.',
        intro: 'Um mistério escolar ganha força quando salas familiares parecem seguir regras escondidas. Nevergrad começa em um dia de transferência e segue cinco dias de escolhas até o segredo da escola.',
        angleTitle: 'Por que combina com mistério escolar',
        angle: ['Salas, corredores, terraço e arquivos sustentam a história.', 'As escolhas mudam relações e o acesso à verdade.', 'A rota passa de romance para mistério ao longo da semana.']
      },
      zh: {
        slug: 'xiaoyuan-xuanyi-youxi-mianfei',
        h1: '免费校园悬疑游戏 - Nevergrad',
        title: '免费校园悬疑游戏 | Nevergrad 视觉小说',
        meta: '在浏览器里免费玩校园悬疑游戏。Nevergrad 把选择、女主角、隐藏的记录和七种结局融为一体，是一款校园悬疑视觉小说。',
        intro: '熟悉的教室里，一条条陌生的规则慢慢浮出水面，校园悬疑才真正有味道。Nevergrad 从转学第一天开始，用五天的选择带你追查学校深处的秘密。',
        angleTitle: '校园悬疑的魅力',
        angle: ['教室、走廊、天台和档案室，都是故事的舞台。', '你的选择会改变人物关系，也决定你离真相有多近。', '随着一周推进，故事从恋爱慢慢转入悬疑。']
      },
      'zh-tw': {
        slug: 'xiaoyuan-xuanyi-youxi-mianfei-zh-tw',
        h1: '免費校園懸疑遊戲 - Nevergrad',
        title: '免費校園懸疑遊戲 | Nevergrad 視覺小說（繁體中文）',
        meta: '在瀏覽器裡免費玩校園懸疑遊戲。Nevergrad 把選擇、女主角、隱藏的紀錄與七種結局融為一體，是一款校園懸疑視覺小說，支援繁體中文。',
        intro: '熟悉的教室裡，一條條陌生的規則慢慢浮出水面，校園懸疑才真正有味道。Nevergrad 從轉學第一天開始，用五天的選擇帶你追查學校深處的秘密。',
        angleTitle: '校園懸疑的魅力',
        angle: ['教室、走廊、頂樓與檔案室，都是故事的舞台。', '你的選擇會改變人物關係，也決定你離真相有多近。', '隨著一週推進，故事從戀愛慢慢轉入懸疑。']
      }
    }
  },
  {
    id: 'psychological-horror-visual-novel',
    pages: {
      ko: {
        slug: 'horror-visual-novel-muryo',
        h1: '무료 호러 비주얼 노벨 - Nevergrad 심리 스릴러',
        title: '무료 호러 비주얼 노벨 | Nevergrad 심리 스릴러',
        meta: '무료 호러 비주얼 노벨을 브라우저에서 플레이해 보세요. Nevergrad는 학원 로맨스로 시작해 심리 스릴러로 바뀌는 미스터리 게임입니다.',
        intro: '호러 비주얼 노벨은 갑자기 튀어나오는 연출보다 익숙한 장면이 조금씩 어긋날 때 더 섬뜩합니다. Nevergrad는 평온한 학원 로맨스로 시작해 심리 스릴러로 바뀌는 무료 웹 게임입니다.',
        angleTitle: '심리 호러의 매력',
        angle: ['초반에는 평범한 학원 로맨스처럼 보이지만 점차 위화감이 짙어집니다.', '기억과 반복, 관찰이 공포를 키웁니다.', '선택과 기록이 쌓일수록 공포도 커집니다.']
      },
      en: {
        slug: 'psychological-horror-visual-novel',
        h1: 'Psychological Horror Visual Novel - Nevergrad',
        title: 'Psychological Horror Visual Novel | Play Nevergrad',
        meta: 'Play a free psychological horror visual novel in your browser. Nevergrad begins as school romance and turns into a mystery thriller.',
        intro: 'The best psychological horror visual novels do not rely only on sudden scares. Nevergrad starts with a gentle school romance, then lets repetition, memory, and observation make the world feel wrong.',
        angleTitle: 'Why it fits psychological horror',
        angle: ['The early story feels safe before unease slowly grows.', 'Memory, repetition, and observation carry the horror premise.', 'The fear accumulates through choices, records, and school routines.']
      },
      ja: {
        slug: 'horror-visual-novel-muryo-ja',
        h1: '無料ホラービジュアルノベル - Nevergrad',
        title: 'ホラービジュアルノベル 無料 | Nevergrad',
        meta: '無料のホラービジュアルノベルをブラウザでプレイ。Nevergradは学園ロマンスから心理スリラーへ変化するミステリーゲームです。',
        intro: 'ホラービジュアルノベルの強さは、突然の驚きだけではありません。Nevergradは穏やかな学園ロマンスから始まり、記憶、反復、観察によって世界が歪んでいきます。',
        angleTitle: '心理ホラー検索に合う理由',
        angle: ['序盤は安全な学園ロマンスに見え、少しずつ違和感が増します。', '記憶、反復、観察が恐怖の軸になります。', '選択、記録、学校の日常を通じて恐怖が蓄積します。']
      },
      es: {
        slug: 'visual-novel-terror-psicologico',
        h1: 'Visual Novel de Terror Psicológico - Nevergrad',
        title: 'Visual Novel Terror Psicológico | Nevergrad',
        meta: 'Juega una visual novel de terror psicológico gratis en navegador. Nevergrad empieza como romance escolar y cambia a thriller de misterio.',
        intro: 'Las mejores visual novels de terror psicológico no dependen solo de sustos. Nevergrad empieza como romance escolar tranquilo y deja que memoria, repetición y observación vuelvan extraño el mundo.',
        angleTitle: 'Por qué encaja con terror psicológico',
        angle: ['La historia inicial parece segura antes de que crezca la incomodidad.', 'Memoria, repetición y observación sostienen la premisa de horror.', 'El miedo se acumula por decisiones, registros y rutinas escolares.']
      },
      fr: {
        slug: 'visual-novel-horreur-psychologique',
        h1: 'Visual Novel Horreur Psychologique - Nevergrad',
        title: 'Visual Novel Horreur Psychologique | Nevergrad',
        meta: 'Jouez à un visual novel d’horreur psychologique gratuit en navigateur. Nevergrad commence comme romance scolaire et devient thriller mystère.',
        intro: 'Les meilleurs visual novels d’horreur psychologique ne reposent pas seulement sur les sursauts. Nevergrad commence comme une romance scolaire douce, puis mémoire, répétition et observation rendent le monde étrange.',
        angleTitle: 'Pourquoi cela correspond à l’horreur psychologique',
        angle: ['Le début paraît sûr avant que le malaise grandisse.', 'Mémoire, répétition et observation portent la prémisse horrifique.', 'La peur s’accumule par les choix, les dossiers et les routines scolaires.']
      },
      de: {
        slug: 'psychologische-horror-visual-novel',
        h1: 'Psychologische Horror Visual Novel - Nevergrad',
        title: 'Psychologische Horror Visual Novel | Nevergrad',
        meta: 'Spiele eine kostenlose psychologische Horror Visual Novel im Browser. Nevergrad beginnt als Schulromanze und wird zum Mystery-Thriller.',
        intro: 'Starke psychologische Horror Visual Novels leben nicht nur von Schreckmomenten. Nevergrad beginnt als ruhige Schulromanze und lässt Erinnerung, Wiederholung und Beobachtung die Welt falsch wirken.',
        angleTitle: 'Warum es zu psychologischem Horror passt',
        angle: ['Der Anfang wirkt sicher, bevor das Unbehagen wächst.', 'Erinnerung, Wiederholung und Beobachtung tragen die Horroridee.', 'Die Angst entsteht durch Entscheidungen, Akten und Schulroutinen.']
      },
      pt: {
        slug: 'visual-novel-terror-psicologico-pt',
        h1: 'Visual Novel de Terror Psicológico - Nevergrad',
        title: 'Visual Novel Terror Psicológico | Nevergrad',
        meta: 'Jogue uma visual novel de terror psicológico grátis no navegador. Nevergrad começa como romance escolar e vira thriller de mistério.',
        intro: 'As melhores visual novels de terror psicológico não dependem só de sustos. Nevergrad começa como romance escolar tranquilo e deixa memória, repetição e observação tornarem o mundo estranho.',
        angleTitle: 'Por que combina com terror psicológico',
        angle: ['A história inicial parece segura antes do desconforto crescer.', 'Memória, repetição e observação sustentam a premissa de horror.', 'O medo acumula por escolhas, registros e rotinas escolares.']
      },
      zh: {
        slug: 'xinli-kongbu-shijue-xiaoshuo',
        h1: '心理恐怖视觉小说 - Nevergrad 免费在线玩',
        title: '心理恐怖视觉小说 | 免费玩 Nevergrad',
        meta: '在浏览器里免费玩心理恐怖视觉小说。Nevergrad 以校园恋爱开场，逐渐转为悬疑惊悚，支持简体中文。',
        intro: '好的心理恐怖视觉小说，靠的不只是突然吓你一跳。Nevergrad 从安静的校园恋爱开始，让重复、记忆和被注视的感觉一点点把世界变得不对劲。',
        angleTitle: '为什么它算得上心理恐怖',
        angle: ['开头像一段安全的校园恋爱，不安却在悄悄变浓。', '记忆、重复与观察，构成恐怖的核心。', '恐惧随着选择、记录和校园日常层层累积。']
      },
      'zh-tw': {
        slug: 'xinli-kongbu-shijue-xiaoshuo-zh-tw',
        h1: '心理恐怖視覺小說 - Nevergrad 免費線上玩',
        title: '心理恐怖視覺小說 | 免費玩 Nevergrad（繁體中文）',
        meta: '在瀏覽器裡免費玩心理恐怖視覺小說。Nevergrad 以校園戀愛開場，逐漸轉為懸疑驚悚，支援繁體中文。',
        intro: '好的心理恐怖視覺小說，靠的不只是突然嚇你一跳。Nevergrad 從安靜的校園戀愛開始，讓重複、記憶與被注視的感覺一點點把世界變得不對勁。',
        angleTitle: '為什麼它算得上心理恐怖',
        angle: ['開頭像一段安全的校園戀愛，不安卻在悄悄變濃。', '記憶、重複與觀察，構成恐怖的核心。', '恐懼隨著選擇、紀錄與校園日常層層累積。']
      }
    }
  }
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function urlFor(page) {
  return `${SITE}/seo/${page.slug}`;
}

function buildAlternates(cluster, currentLang) {
  const links = Object.entries(cluster.pages)
    .map(([lang, page]) => `  <link rel="alternate" hreflang="${tagOf(lang)}" href="${urlFor(page)}">`);
  links.push(`  <link rel="alternate" hreflang="x-default" href="${urlFor(cluster.pages.en || cluster.pages[currentLang])}">`);
  return links.join('\n');
}

function listItems(items) {
  return items.map(item => `<li>${escapeHtml(item)}</li>`).join('');
}

function featureCards(features) {
  return features
    .map(([title, text]) => `<div class="card"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div>`)
    .join('');
}

function faqDetails(faqs) {
  return faqs
    .map(([q, a]) => `<details class="faq"><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`)
    .join('');
}

function languageLinks(cluster, currentLang, label) {
  const links = Object.entries(cluster.pages)
    .filter(([lang]) => lang !== currentLang)
    .map(([lang, page]) => `<a href="/seo/${page.slug}" hreflang="${tagOf(lang)}" lang="${tagOf(lang)}">${tagOf(lang).toUpperCase()}</a>`);
  return `<span>${escapeHtml(label)}:</span> ${links.join(' · ')}`;
}

function structuredData(langData, page, lang) {
  const faq = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Nevergrad',
        alternateName: ['The Classroom That Never Graduates', '졸업하지 못한 교실', '네버그라드'],
        description: page.meta,
        genre: ['Visual Novel', 'School Mystery', 'Psychological Thriller', 'Interactive Fiction'],
        gamePlatform: 'Web Browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        url: SITE,
        inLanguage: tagOf(lang),
        image: `${SITE}/assets/images/social/nevergrad-representative.png`,
        author: { '@type': 'Organization', name: 'Archerlab' }
      },
      {
        '@type': 'FAQPage',
        inLanguage: tagOf(lang),
        mainEntity: langData.faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a }
        }))
      }
    ]
  };
  return JSON.stringify(faq);
}

function renderPage(cluster, lang, page) {
  const langData = LANG[lang];
  const canonical = urlFor(page);
  const home = HOME[lang] || '/';

  return `<!DOCTYPE html>
<html lang="${langData.htmlLang}">
<head>
  <script src="../assets/js/error-reporter.js?v=20261115-script-teardown-guard"></script>
  <script src="../assets/js/browser-check.js?v=20261009-ko" defer></script>
  <meta charset="UTF-8">
  <meta http-equiv="origin-trial" content="${ORIGIN_TRIAL_TOKEN}">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.meta)}">
  <link rel="canonical" href="${canonical}">
${buildAlternates(cluster, lang)}
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.meta)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${SITE}/assets/images/social/nevergrad-representative.png">
  <meta property="og:site_name" content="Nevergrad">
  <meta property="og:locale" content="${OG_LOCALES[lang]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.meta)}">
  <meta name="twitter:image" content="${SITE}/assets/images/social/nevergrad-representative.png">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PT92D5P8E7"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-PT92D5P8E7');</script>
  <style>
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Arial,"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif;line-height:1.65;color:#201e2b;background:#fff7fa;min-height:100vh}
html[lang="zh-CN"] body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Noto Sans SC","Hiragino Sans GB","Helvetica Neue",Arial,sans-serif}
html[lang="zh-TW"] body{font-family:-apple-system,BlinkMacSystemFont,"PingFang TC","Microsoft JhengHei","Noto Sans TC","Helvetica Neue",Arial,sans-serif}
.wrap{max-width:800px;margin:0 auto;padding:34px 20px 84px}
header{padding:26px 0 12px;text-align:center}
.eyebrow{font-size:13px;font-weight:700;letter-spacing:0;text-transform:uppercase;color:#8d1b43;margin-bottom:10px}
h1{font-size:34px;line-height:1.2;color:#251829;margin-bottom:16px}
h2{font-size:21px;margin:38px 0 13px;color:#4b1730;border-bottom:2px solid #f2cad8;padding-bottom:7px}
h3{font-size:17px;margin-bottom:6px;color:#6b1740}
p{margin-bottom:14px}
.intro{font-size:17px;background:#fff;border:1px solid #f1d4df;border-left:5px solid #b9235c;border-radius:8px;padding:16px 18px;color:#3e3540}
.cta-box{text-align:center;margin:34px 0;padding:26px 18px;background:#5d1236;border-radius:10px;box-shadow:0 10px 24px rgba(93,18,54,.18)}
.cta{display:inline-block;background:#fff;color:#5d1236;text-decoration:none;font-weight:800;font-size:18px;padding:13px 30px;border-radius:999px}
.cta:hover{transform:translateY(-1px)}
ul{margin:12px 0 20px 22px}
li{margin-bottom:8px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0 20px}
.card{background:#fff;border:1px solid #f1d4df;border-radius:8px;padding:16px}
.card p{font-size:14px;color:#5a505b;margin:0}
.faq{background:#fff;border:1px solid #f1d4df;border-radius:8px;margin-bottom:10px;padding:0 14px}
.faq summary{cursor:pointer;font-weight:700;padding:12px 0;color:#332535}
.faq p{padding:0 0 12px;color:#5a505b}
footer{margin-top:48px;padding-top:20px;border-top:1px solid #f1d4df;text-align:center;font-size:13px;color:#766b73}
.langs{margin-top:12px}
.langs a{color:#8d1b43;text-decoration:none;margin:0 4px;font-weight:700}
@media(max-width:680px){h1{font-size:27px}.grid{grid-template-columns:1fr}.wrap{padding-left:18px;padding-right:18px}.cta{font-size:16px;padding:12px 24px}}
  </style>
  <script type="application/ld+json">${structuredData(langData, page, lang)}</script>
<script src="../assets/js/ga-engagement.js?v=20260618-engagement" defer></script>
</head>
<body>
  <main class="wrap">
    <header>
      <div class="eyebrow">Nevergrad</div>
      <h1>${escapeHtml(page.h1)}</h1>
    </header>

    <p class="intro">${escapeHtml(page.intro)}</p>

    <div class="cta-box"><a class="cta" href="${home}">${escapeHtml(langData.cta)}</a></div>

    <h2>${escapeHtml(page.angleTitle)}</h2>
    <ul>${listItems(page.angle)}</ul>

    <h2>${escapeHtml(langData.whyTitle)}</h2>
    <ul>${listItems(langData.why)}</ul>

    <h2>${escapeHtml(langData.featureTitle)}</h2>
    <div class="grid">${featureCards(langData.features)}</div>

    <h2>${escapeHtml(langData.howTitle)}</h2>
    <ul>${listItems(langData.how)}</ul>

    <div class="cta-box"><a class="cta" href="${home}">${escapeHtml(langData.cta)}</a></div>

    <h2>${escapeHtml(langData.faqTitle)}</h2>
    ${faqDetails(langData.faqs)}

    <footer>
      <div>${escapeHtml(langData.footer)}</div>
      <div class="langs">${languageLinks(cluster, lang, langData.otherLangs)}</div>
    </footer>
  </main>
</body>
</html>
`;
}

function sitemapUrl(page) {
  return `    <url>
        <loc>${urlFor(page)}</loc>
        <lastmod>${LASTMOD}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.65</priority>
    </url>`;
}

function updateRootSitemap(fragment) {
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return;

  let sitemap = fs.readFileSync(sitemapPath, 'utf-8');
  const trafficBlock = sitemap.match(/<!-- traffic-pages:start -->[\s\S]*?<!-- traffic-pages:end -->/)?.[0] || '';
  const aboutBlock = sitemap.match(/<!-- about-pages:start -->[\s\S]*?<!-- about-pages:end -->/)?.[0] || '';
  if (trafficBlock) sitemap = sitemap.replace(trafficBlock, '');
  if (aboutBlock) sitemap = sitemap.replace(aboutBlock, '');
  sitemap = sitemap.replace(/\s*<url>\s*<loc>https:\/\/nevergrad\.archerlab\.dev\/seo\/[\s\S]*?<\/url>/g, '');
  const additions = [fragment, trafficBlock, aboutBlock].filter(Boolean).join('\n');
  sitemap = sitemap.replace(/\s*<\/urlset>\s*$/m, `\n${additions}\n</urlset>\n`);
  fs.writeFileSync(sitemapPath, sitemap, 'utf-8');
}

const sitemapEntries = [];

for (const cluster of CLUSTERS) {
  for (const [lang, page] of Object.entries(cluster.pages)) {
    const html = renderPage(cluster, lang, page);
    const outPath = path.join(OUT, `${page.slug}.html`);
    fs.writeFileSync(outPath, html, 'utf-8');
    sitemapEntries.push(sitemapUrl(page));
    console.log(`  created seo/${page.slug}.html`);
  }
}

const fragment = sitemapEntries.join('\n');
fs.writeFileSync(path.join(OUT, '_sitemap_fragment.xml'), fragment, 'utf-8');
updateRootSitemap(fragment);

console.log(`Done. Generated ${sitemapEntries.length} SEO pages.`);
