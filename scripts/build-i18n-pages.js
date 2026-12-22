/**
 * build-i18n-pages.js
 * 언어별 정적 HTML 페이지 생성 — SEO 크롤러가 각 언어 콘텐츠를 인식하도록
 *
 * 사용: node scripts/build-i18n-pages.js
 * 결과: /en/, /ja/, /es/, /fr/, /de/, /pt/, /zh/ 의 index.html (+ sitemap.xml, 루트 index.html 갱신)
 *
 * 루트 index.html 은 gzip+base64 로더이므로, 템플릿은 디코드한 게임 문서를 사용하고
 * 루트 갱신은 디코드 → 수정 → 재인코딩(updateRootDocument)으로 처리한다.
 * `--pages-only` 로 실행하면 언어 페이지만 생성한다.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://nevergrad.archerlab.dev';

const LANGS = {
    en: {
        locale: 'en_US',
        title: 'The Classroom That Never Graduates',
        metaTitle: 'Nevergrad - Free Browser Visual Novel, No Download',
        metaDesc: 'Play Nevergrad, a free school mystery visual novel in your browser with no download. Five days of choices, five heroines, seven endings, and multilingual support.',
        ogTitle: 'Nevergrad | Free Browser Visual Novel',
        subtitle: 'Five-Day Record',
        newGame: 'New Game', continue: 'Continue', gallery: 'Gallery',
        namePrompt: 'What is your name?', namePlaceholder: 'Enter your name', start: 'Start',
        save: 'Save', load: 'Load', settings: 'Settings', toTitle: 'Title Screen', resume: 'Resume',
        settingsBgm: 'BGM Volume', settingsSfx: 'SFX Volume', settingsTextSpeed: 'Text Speed',
        settingsFullscreen: 'Fullscreen', settingsReset: 'Reset', settingsOff: 'OFF',
        ftPlaceholder: 'Type a message...', ftSend: 'Send',
        dayDisplay: 'Day 1 - Morning',
        keywords: 'free visual novel, browser visual novel, no download visual novel, free school mystery game, psychological horror visual novel, choice based story game, multiple endings game, online interactive novel, anime school game, Nevergrad',
        twitterTitle: 'Nevergrad: Free Browser Visual Novel',
        twitterDesc: 'Play a free school mystery visual novel in your browser with no download. Five days, five heroines, seven endings.',
        schemaName: 'Nevergrad: The Classroom That Never Graduates',
        schemaDesc: 'Play Nevergrad, a free school mystery visual novel in your browser with no download. Five days of choices, five heroines, seven endings, and multilingual support.',
        galleryTitle: 'Ending Gallery',
        galleryProgress: 'Completion',
        galleryBack: 'Back',
        backlogTitle: 'Dialogue History',
        slotTitle: 'Save',
        loadingText: 'Loading...',
        rotateText: 'Rotate your device<br>to landscape mode',
        languageLabel: 'Language', menuLabel: 'Menu', closeLabel: 'Close', advanceDialogue: 'Advance dialogue',
        archerlabLabel: 'ArcherLab Home',
        koOptionLabel: '한국어'
    },
    ja: {
        locale: 'ja_JP',
        title: '卒業できない教室',
        metaTitle: 'Nevergrad - 無料ブラウザビジュアルノベル',
        metaDesc: 'ダウンロード不要でブラウザからすぐ遊べる無料の学園ミステリー・ビジュアルノベル。5日間の選択、5人のヒロイン、7つのエンディング、9言語に対応。',
        keywords: '無料ビジュアルノベル, ブラウザ ビジュアルノベル, ダウンロード不要 ノベルゲーム, 学園ミステリー ゲーム, ホラー ビジュアルノベル 無料, 選択肢 ノベルゲーム, マルチエンディング, Nevergrad',
        ogTitle: 'Nevergrad | 無料ブラウザビジュアルノベル',
        twitterTitle: 'Nevergrad: 無料ブラウザビジュアルノベル',
        twitterDesc: 'ダウンロード不要で遊べる無料の学園ミステリー・ビジュアルノベル。5日間、5人のヒロイン、7つのエンディング。9言語対応。',
        schemaName: 'Nevergrad: 卒業できない教室',
        schemaDesc: 'ダウンロード不要でブラウザからすぐ遊べる無料の学園ミステリー・ビジュアルノベル。5日間の選択、5人のヒロイン、7つのエンディング、9言語に対応。',
        subtitle: '5日間の記録',
        newGame: 'ニューゲーム', continue: 'つづきから', gallery: 'ギャラリー',
        namePrompt: 'あなたの名前は？', namePlaceholder: '名前を入力してください', start: 'スタート',
        save: 'セーブ', load: 'ロード', settings: '設定', toTitle: 'タイトルへ', resume: '戻る',
        settingsBgm: 'BGM 音量', settingsSfx: '効果音 音量', settingsTextSpeed: 'テキスト速度',
        settingsFullscreen: 'フルスクリーン', settingsReset: 'リセット', settingsOff: 'OFF',
        ftPlaceholder: 'メッセージを入力...', ftSend: '送信',
        dayDisplay: '1日目 - 朝',
        galleryTitle: 'エンディングギャラリー', galleryProgress: '達成率', galleryBack: '戻る',
        backlogTitle: '会話ログ',
        slotTitle: 'セーブ',
        loadingText: '読み込み中...',
        rotateText: '端末を横向きにしてください',
        languageLabel: '言語', menuLabel: 'メニュー', closeLabel: '閉じる', advanceDialogue: '台詞を進める',
        archerlabLabel: 'ArcherLab ホーム',
        koOptionLabel: '韓国語',
        qmMenu: 'メニュー', saveSlotTitle: 'セーブデータ',
        fontHref: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&display=swap',
        fontOverride: ":root{--font-main:'Noto Sans JP','Noto Sans KR',sans-serif;}"
    },
    es: {
        locale: 'es_ES',
        title: 'El Aula Sin Graduación',
        metaTitle: 'Nevergrad - Visual Novel Gratis en Navegador',
        metaDesc: 'Juega Nevergrad, una visual novel escolar de misterio gratis y sin descarga. Cinco días de decisiones, cinco heroínas, siete finales y soporte multilingüe.',
        keywords: 'visual novel gratis, visual novel en navegador, visual novel sin descarga, juego de misterio escolar gratis, novela visual de terror psicológico, juego narrativo con decisiones, juego con múltiples finales, Nevergrad',
        ogTitle: 'Nevergrad | Visual Novel Gratis en Navegador',
        twitterTitle: 'Nevergrad: Visual Novel Gratis en Navegador',
        twitterDesc: 'Una visual novel escolar de misterio gratis, sin descarga. Cinco días, cinco heroínas y siete finales.',
        schemaName: 'Nevergrad: El Aula Sin Graduación',
        schemaDesc: 'Juega Nevergrad, una visual novel escolar de misterio gratis y sin descarga. Cinco días de decisiones, cinco heroínas, siete finales y soporte multilingüe.',
        subtitle: 'Registro de 5 Días',
        newGame: 'Nueva Partida', continue: 'Continuar', gallery: 'Galería',
        namePrompt: '¿Cuál es tu nombre?', namePlaceholder: 'Ingresa tu nombre', start: 'Iniciar',
        save: 'Guardar', load: 'Cargar', settings: 'Ajustes', toTitle: 'Título', resume: 'Volver',
        settingsBgm: 'Volumen BGM', settingsSfx: 'Volumen efectos', settingsTextSpeed: 'Velocidad de texto',
        settingsFullscreen: 'Pantalla completa', settingsReset: 'Restablecer', settingsOff: 'OFF',
        ftPlaceholder: 'Escribe un mensaje...', ftSend: 'Enviar',
        dayDisplay: 'Día 1 - Mañana',
        galleryTitle: 'Galería de finales', galleryProgress: 'Progreso', galleryBack: 'Volver',
        backlogTitle: 'Registro de diálogo',
        slotTitle: 'Guardar',
        loadingText: 'Cargando...',
        rotateText: 'Gira el dispositivo<br>al modo horizontal',
        languageLabel: 'Idioma', menuLabel: 'Menú', closeLabel: 'Cerrar', advanceDialogue: 'Avanzar diálogo',
        archerlabLabel: 'Inicio de ArcherLab',
        koOptionLabel: 'Coreano'
    },
    fr: {
        locale: 'fr_FR',
        title: 'La classe sans diplôme',
        metaTitle: 'Nevergrad : visual novel gratuit sur navigateur',
        metaDesc: 'Jouez à Nevergrad, un visual novel scolaire mystérieux gratuit, sans téléchargement. Cinq jours de choix, cinq héroïnes, sept fins et une prise en charge multilingue.',
        keywords: "visual novel gratuit, visual novel navigateur, visual novel sans téléchargement, jeu de mystère scolaire gratuit, visual novel d'horreur psychologique, histoire interactive à choix, jeu à fins multiples, Nevergrad",
        ogTitle: 'Nevergrad | visual novel gratuit sur navigateur',
        twitterTitle: 'Nevergrad : visual novel gratuit sur navigateur',
        twitterDesc: 'Un visual novel scolaire mystérieux gratuit, sans téléchargement. Cinq jours, cinq héroïnes et sept fins.',
        schemaName: 'Nevergrad: La classe sans diplôme',
        schemaDesc: 'Jouez à Nevergrad, un visual novel scolaire mystérieux gratuit, sans téléchargement. Cinq jours de choix, cinq héroïnes, sept fins et une prise en charge multilingue.',
        subtitle: 'Journal de cinq jours',
        newGame: 'Nouvelle partie', continue: 'Continuer', gallery: 'Galerie',
        namePrompt: 'Quel est votre nom ?', namePlaceholder: 'Entrez votre nom', start: 'Commencer',
        save: 'Sauvegarder', load: 'Charger', settings: 'Paramètres', toTitle: 'Écran titre', resume: 'Reprendre',
        settingsBgm: 'Volume musique', settingsSfx: 'Volume des effets', settingsTextSpeed: 'Vitesse du texte',
        settingsFullscreen: 'Plein écran', settingsReset: 'Réinitialiser', settingsOff: 'OFF',
        ftPlaceholder: 'Écrivez un message...', ftSend: 'Envoyer',
        dayDisplay: 'Jour 1 - matin',
        galleryTitle: 'Galerie des fins', galleryProgress: 'Progression', galleryBack: 'Retour',
        backlogTitle: 'Historique des dialogues',
        slotTitle: 'Sauvegarder',
        loadingText: 'Chargement...',
        rotateText: 'Tournez votre appareil<br>en mode paysage',
        languageLabel: 'Langue', menuLabel: 'Menu', closeLabel: 'Fermer', advanceDialogue: 'Continuer le dialogue',
        archerlabLabel: 'Accueil ArcherLab',
        koOptionLabel: 'Coréen',
        fontHref: 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@300;400;500;700&display=swap',
        fontOverride: ":root{--font-main:'Noto Sans','Noto Sans KR',sans-serif;}"
    },
    de: {
        locale: 'de_DE',
        title: 'Das Klassenzimmer ohne Abschluss',
        metaTitle: 'Nevergrad - Kostenlose Visual Novel im Browser',
        metaDesc: 'Spiele Nevergrad, eine kostenlose Schulmystery-Visual-Novel ohne Download. Fünf Tage voller Entscheidungen, fünf Heldinnen, sieben Enden und Mehrsprachigkeit.',
        ogTitle: 'Nevergrad | Kostenlose Visual Novel im Browser',
        subtitle: 'Fünf-Tage-Protokoll',
        newGame: 'Neues Spiel', continue: 'Fortsetzen', gallery: 'Galerie',
        namePrompt: 'Wie heißt du?', namePlaceholder: 'Namen eingeben', start: 'Start',
        save: 'Speichern', load: 'Laden', settings: 'Einstellungen', toTitle: 'Titelbildschirm', resume: 'Zurück',
        settingsBgm: 'BGM-Lautstärke', settingsSfx: 'Soundeffekte', settingsTextSpeed: 'Textgeschwindigkeit',
        settingsFullscreen: 'Vollbild', settingsReset: 'Zurücksetzen', settingsOff: 'AUS',
        ftPlaceholder: 'Nachricht eingeben...', ftSend: 'Senden',
        dayDisplay: 'Tag 1 - Morgen',
        keywords: 'kostenlose Visual Novel, Visual Novel im Browser, Visual Novel ohne Download, kostenloses Schulmystery-Spiel, psychologische Horror-Visual-Novel, Entscheidungsgeschichte online, Spiel mit mehreren Enden, Nevergrad',
        twitterTitle: 'Nevergrad: Kostenlose Visual Novel im Browser',
        twitterDesc: 'Eine kostenlose Schulmystery-Visual-Novel ohne Download. Fünf Tage, fünf Heldinnen und sieben Enden.',
        schemaName: 'Nevergrad: Das Klassenzimmer ohne Abschluss',
        schemaDesc: 'Spiele Nevergrad, eine kostenlose Schulmystery-Visual-Novel ohne Download. Fünf Tage voller Entscheidungen, fünf Heldinnen, sieben Enden und Mehrsprachigkeit.',
        galleryTitle: 'Galerie der Enden',
        galleryProgress: 'Fortschritt',
        galleryBack: 'Zurück',
        backlogTitle: 'Dialogverlauf',
        slotTitle: 'Speichern',
        loadingText: 'Lädt...',
        rotateText: 'Drehe dein Gerät<br>ins Querformat',
        languageLabel: 'Sprache', menuLabel: 'Menü', closeLabel: 'Schließen', advanceDialogue: 'Dialog fortsetzen',
        archerlabLabel: 'ArcherLab-Startseite',
        koOptionLabel: 'Koreanisch'
    },
    pt: {
        locale: 'pt',
        title: 'A Sala de Aula Sem Formatura',
        metaTitle: 'Nevergrad - Visual Novel Grátis no Navegador',
        metaDesc: 'Jogue Nevergrad, uma visual novel escolar de mistério grátis e sem download. Cinco dias de escolhas, cinco heroínas, sete finais e suporte multilíngue.',
        ogTitle: 'Nevergrad | Visual Novel Grátis no Navegador',
        subtitle: 'Registro de 5 Dias',
        newGame: 'Novo Jogo', continue: 'Continuar', gallery: 'Galeria',
        namePrompt: 'Qual é o seu nome?', namePlaceholder: 'Digite seu nome', start: 'Começar',
        save: 'Salvar', load: 'Carregar', settings: 'Configurações', toTitle: 'Título', resume: 'Voltar',
        settingsBgm: 'Volume BGM', settingsSfx: 'Volume efeitos', settingsTextSpeed: 'Velocidade do texto',
        settingsFullscreen: 'Tela cheia', settingsReset: 'Redefinir', settingsOff: 'OFF',
        ftPlaceholder: 'Digite uma mensagem...', ftSend: 'Enviar',
        dayDisplay: 'Dia 1 - Manhã',
        keywords: 'visual novel grátis, visual novel no navegador, visual novel sem download, jogo de mistério escolar grátis, visual novel de terror psicológico, jogo narrativo com escolhas, jogo com múltiplos finais, Nevergrad',
        twitterTitle: 'Nevergrad: Visual Novel Grátis no Navegador',
        twitterDesc: 'Uma visual novel escolar de mistério grátis, sem download. Cinco dias, cinco heroínas e sete finais.',
        schemaName: 'Nevergrad: A Sala de Aula Sem Formatura',
        schemaDesc: 'Jogue Nevergrad, uma visual novel escolar de mistério grátis e sem download. Cinco dias de escolhas, cinco heroínas, sete finais e suporte multilíngue.',
        galleryTitle: 'Galeria de Finais',
        galleryProgress: 'Progresso',
        galleryBack: 'Voltar',
        backlogTitle: 'Histórico de Diálogos',
        slotTitle: 'Salvar',
        loadingText: 'Carregando...',
        rotateText: 'Gire a tela para<br>o modo paisagem',
        languageLabel: 'Idioma', menuLabel: 'Menu', closeLabel: 'Fechar', advanceDialogue: 'Avançar diálogo',
        archerlabLabel: 'Página inicial da ArcherLab',
        koOptionLabel: 'Coreano',
        fontHref: 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@300;400;500;700&display=swap',
        fontOverride: ":root{--font-main:'Noto Sans','Noto Sans KR',sans-serif;}"
    },
    zh: {
        locale: 'zh_CN',
        htmlLang: 'zh-CN',
        title: '无法毕业的教室',
        metaTitle: 'Nevergrad - 免费网页视觉小说，无需下载',
        metaDesc: '免费学园悬疑视觉小说《Nevergrad：无法毕业的教室》，打开浏览器即可游玩，无需下载。五天的选择，五位女主角，七种结局，支持简体中文等九种语言。',
        ogTitle: 'Nevergrad | 免费网页视觉小说',
        subtitle: '五天的记录',
        newGame: '新游戏', continue: '继续', gallery: '图鉴',
        namePrompt: '你的名字是？', namePlaceholder: '请输入名字', start: '开始',
        save: '保存', load: '读取', settings: '设置', toTitle: '返回标题', resume: '返回游戏',
        settingsBgm: 'BGM 音量', settingsSfx: '音效音量', settingsTextSpeed: '文字速度',
        settingsFullscreen: '全屏', settingsReset: '重置', settingsOff: 'OFF',
        ftPlaceholder: '请输入对话……', ftSend: '发送',
        dayDisplay: '第1天 - 早上',
        keywords: '免费视觉小说, 网页视觉小说, 无需下载的视觉小说, 免费学园悬疑游戏, 心理恐怖视觉小说, 选择分支剧情游戏, 多结局游戏, 在线互动小说, 恋爱养成悬疑, Nevergrad, 无法毕业的教室',
        twitterTitle: 'Nevergrad：免费网页视觉小说',
        twitterDesc: '无需下载、浏览器即点即玩的免费学园悬疑视觉小说。五天、五位女主角、七种结局，支持简体中文。',
        schemaName: 'Nevergrad：无法毕业的教室',
        schemaDesc: '免费学园悬疑视觉小说《Nevergrad：无法毕业的教室》，打开浏览器即可游玩，无需下载。五天的选择，五位女主角，七种结局，支持简体中文等九种语言。',
        galleryTitle: '结局图鉴',
        galleryProgress: '达成率',
        galleryBack: '返回',
        backlogTitle: '对话记录',
        slotTitle: '存档',
        loadingText: '加载中……',
        rotateText: '请将屏幕横过来',
        languageLabel: '语言', menuLabel: '菜单', closeLabel: '关闭', advanceDialogue: '推进对话',
        archerlabLabel: 'ArcherLab 首页',
        koOptionLabel: '한국어',
        qmMenu: '菜单', saveSlotTitle: '存档',
        alternateName: ['无法毕业的教室', 'Nevergrad', '졸업하지 못한 교실', '네버그라드', 'The Classroom That Never Graduates'],
        fontOverride: ":root{--font-main:'PingFang SC','Microsoft YaHei','Noto Sans SC','Noto Sans KR',sans-serif;}"
    },
    'zh-tw': {
        locale: 'zh_TW',
        htmlLang: 'zh-TW',
        title: '無法畢業的教室',
        metaTitle: 'Nevergrad - 免費網頁視覺小說，無需下載',
        metaDesc: '免費學園懸疑視覺小說《Nevergrad：無法畢業的教室》，打開瀏覽器即可遊玩，無需下載。五天的選擇，五位女主角，七種結局，支援繁體中文等九種語言。',
        ogTitle: 'Nevergrad | 免費網頁視覺小說',
        subtitle: '五天的紀錄',
        newGame: '新遊戲', continue: '繼續', gallery: '圖鑑',
        namePrompt: '你的名字是？', namePlaceholder: '請輸入名字', start: '開始',
        save: '儲存', load: '讀取', settings: '設定', toTitle: '返回標題', resume: '返回遊戲',
        settingsBgm: 'BGM 音量', settingsSfx: '音效音量', settingsTextSpeed: '文字速度',
        settingsFullscreen: '全螢幕', settingsReset: '重設', settingsOff: 'OFF',
        ftPlaceholder: '請輸入對話……', ftSend: '傳送',
        dayDisplay: '第1天 - 早上',
        keywords: '免費視覺小說, 網頁視覺小說, 無需下載的視覺小說, 免費學園懸疑遊戲, 心理恐怖視覺小說, 選擇分支劇情遊戲, 多結局遊戲, 線上互動小說, 戀愛養成懸疑, Nevergrad, 無法畢業的教室',
        twitterTitle: 'Nevergrad：免費網頁視覺小說',
        twitterDesc: '無需下載、瀏覽器即點即玩的免費學園懸疑視覺小說。五天、五位女主角、七種結局，支援繁體中文。',
        schemaName: 'Nevergrad：無法畢業的教室',
        schemaDesc: '免費學園懸疑視覺小說《Nevergrad：無法畢業的教室》，打開瀏覽器即可遊玩，無需下載。五天的選擇，五位女主角，七種結局，支援繁體中文等九種語言。',
        galleryTitle: '結局圖鑑',
        galleryProgress: '達成率',
        galleryBack: '返回',
        backlogTitle: '對話紀錄',
        slotTitle: '存檔',
        loadingText: '載入中……',
        rotateText: '請將螢幕橫過來',
        languageLabel: '語言', menuLabel: '選單', closeLabel: '關閉', advanceDialogue: '推進對話',
        archerlabLabel: 'ArcherLab 首頁',
        koOptionLabel: '한국어',
        qmMenu: '選單', saveSlotTitle: '存檔',
        alternateName: ['無法畢業的教室', 'Nevergrad', '졸업하지 못한 교실', '네버그라드', 'The Classroom That Never Graduates'],
        fontOverride: ":root{--font-main:'PingFang TC','Microsoft JhengHei','Noto Sans TC','Noto Sans KR',sans-serif;}"
    }
};

// hreflang 블록 생성 (경로 기반)
// hreflang tag for each internal language code (zh pages are Simplified Chinese: zh-CN)
function hreflangOf(lang) {
    return (LANGS[lang] && LANGS[lang].htmlLang) || lang;
}

function buildHreflangBlock() {
    const lines = [];
    lines.push(`    <link rel="alternate" hreflang="ko" href="${BASE_URL}/">`);
    for (const lang of Object.keys(LANGS)) {
        lines.push(`    <link rel="alternate" hreflang="${hreflangOf(lang)}" href="${BASE_URL}/${lang}/">`);
    }
    lines.push(`    <link rel="alternate" hreflang="x-default" href="${BASE_URL}/">`);
    return lines.join('\n');
}

function readSeoSitemapFragment() {
    const fragmentPath = path.join(ROOT, 'seo', '_sitemap_fragment.xml');
    if (!fs.existsSync(fragmentPath)) return '';
    return fs.readFileSync(fragmentPath, 'utf-8').replace(/\s+$/g, '');
}

// The root serves the game as static HTML so styles block the first paint.
// Accept legacy packed documents as well when updating an older checkout.
function loadTemplate() {
    const loader = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
    const m = loader.match(/var b64 = "([A-Za-z0-9+/=]+)"/);
    if (!m) return loader; // plain HTML template
    return require('zlib').gunzipSync(Buffer.from(m[1], 'base64')).toString('utf-8');
}

function buildPage(lang, data) {
    const template = loadTemplate();
    const hreflangBlock = buildHreflangBlock();

    let html = template;

    // <html lang>
    const htmlLang = data.htmlLang || lang;
    html = html.replace(/<html lang="[^"]*">/, `<html lang="${htmlLang}">`);
    html = html.replace(
        /(<select class="lang-switcher" aria-label=")[^"]*(")/,
        `$1${data.languageLabel}$2`
    );

    // <title>
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${data.metaTitle}</title>`);

    // <meta name="description">
    html = html.replace(
        /<meta name="description" content="[^"]*">/,
        `<meta name="description" content="${data.metaDesc}">`
    );
    if (data.keywords) {
        html = html.replace(
            /<meta name="keywords" content="[^"]*">/,
            `<meta name="keywords" content="${data.keywords}">`
        );
    }

    // canonical
    html = html.replace(
        /<link rel="canonical" href="[^"]*">/,
        `<link rel="canonical" href="${BASE_URL}/${lang}/">`
    );

    // hreflang 블록 교체
    html = html.replace(
        /    <link rel="alternate" hreflang="ko"[\s\S]*?<link rel="alternate" hreflang="x-default"[^>]*>/,
        hreflangBlock
    );

    // OG tags
    html = html.replace(
        /<meta property="og:title" content="[^"]*">/,
        `<meta property="og:title" content="${data.ogTitle}">`
    );
    html = html.replace(
        /<meta property="og:description" content="[^"]*">/,
        `<meta property="og:description" content="${data.metaDesc}">`
    );
    html = html.replace(
        /<meta property="og:url" content="[^"]*">/,
        `<meta property="og:url" content="${BASE_URL}/${lang}/">`
    );
    html = html.replace(
        /<meta property="og:locale" content="[^"]*">/,
        `<meta property="og:locale" content="${data.locale}">`
    );
    if (data.twitterTitle) {
        html = html.replace(
            /<meta name="twitter:title" content="[^"]*">/,
            `<meta name="twitter:title" content="${data.twitterTitle}">`
        );
    }
    if (data.twitterDesc) {
        html = html.replace(
            /<meta name="twitter:description" content="[^"]*">/,
            `<meta name="twitter:description" content="${data.twitterDesc}">`
        );
    }
    if (data.schemaName) {
        html = html.replace(
            /"name": "[^"]*"/,
            `"name": "${data.schemaName}"`
        );
    }
    if (data.schemaDesc) {
        html = html.replace(
            /"description": "[^"]*"/,
            `"description": "${data.schemaDesc}"`
        );
    }
    if (data.alternateName) {
        html = html.replace(/"alternateName": \[[^\]]*\]/, `"alternateName": ${JSON.stringify(data.alternateName)}`);
    }
    if (data.fontHref) {
        html = html.replace(
            /<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=[^"]+" rel="stylesheet">/,
            `<link href="${data.fontHref}" rel="stylesheet">`
        );
    }

    // 정적 HTML 텍스트를 해당 언어로 교체
    html = html.replace(
        /<h1 class="title-text">[^<]*<\/h1>/,
        `<h1 class="title-text">${data.title}</h1>`
    );
    html = html.replace(
        /<p class="title-subtitle">[^<]*<\/p>/,
        `<p class="title-subtitle">${data.subtitle}</p>`
    );
    html = html.replace(
        /(<button id="btn-new-game"[^>]*class="menu-btn"[^>]*>)[^<]*(<\/button>)/,
        `$1${data.newGame}$2`
    );
    html = html.replace(
        /(<button id="btn-continue"[^>]*class="menu-btn"[^>]*>)[^<]*(<\/button>)/,
        `$1${data.continue}$2`
    );
    html = html.replace(
        /(<button id="btn-gallery" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.gallery}$2`
    );
    html = html.replace(
        /(<p class="name-prompt">)[^<]*(<\/p>)/,
        `$1${data.namePrompt}$2`
    );
    html = html.replace(
        /(<input type="text" id="player-name-input"[^>]*) placeholder="[^"]*"/,
        `$1 placeholder="${data.namePlaceholder}"`
    );
    html = html.replace(
        /(<button id="btn-start"[^>]*class="menu-btn"[^>]*>)[^<]*(<\/button>)/,
        `$1${data.start}$2`
    );
    html = html.replace(
        /(<button id="btn-save" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.save}$2`
    );
    html = html.replace(
        /(<button id="btn-load" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.load}$2`
    );
    html = html.replace(
        /(<button id="btn-backlog" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.backlogTitle}$2`
    );
    html = html.replace(
        /(<div id="dialogue-box"[^>]*class="dialogue-box" role="button" tabindex="0" aria-label=")[^"]*(")/,
        `$1${data.advanceDialogue}$2`
    );
    html = html.replace(
        /(<div id="pause-menu" class="screen overlay hidden" role="dialog" aria-modal="true" aria-label=")[^"]*(")/,
        `$1${data.menuLabel}$2`
    );
    html = html.replace(
        /(<button id="(?:settings-close|backlog-close|sl-close)" class="[^"]+" aria-label=")[^"]*(")/g,
        `$1${data.closeLabel}$2`
    );
    html = html.replace(
        /(<button id="btn-settings" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.settings}$2`
    );
    html = html.replace(
        /(<button id="btn-title" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.toTitle}$2`
    );
    html = html.replace(
        /(<button id="btn-resume" class="menu-btn">)[^<]*(<\/button>)/,
        `$1${data.resume}$2`
    );
    // ===== Settings Overlay =====
    if (data.settings) {
        html = html.replace(
            /(<span id="settings-title" class="settings-title">)[^<]*(<\/span>)/,
            `$1${data.settings}$2`
        );
    }
    if (data.settingsBgm) {
        html = html.replace(
            /(<label id="settings-bgm-label" class="settings-label" for="settings-bgm">)[^<]*(<\/label>)/,
            `$1${data.settingsBgm}$2`
        );
    }
    if (data.settingsSfx) {
        html = html.replace(
            /(<label id="settings-sfx-label" class="settings-label" for="settings-sfx">)[^<]*(<\/label>)/,
            `$1${data.settingsSfx}$2`
        );
    }
    if (data.settingsTextSpeed) {
        html = html.replace(
            /(<label id="settings-text-speed-label" class="settings-label" for="settings-text-speed">)[^<]*(<\/label>)/,
            `$1${data.settingsTextSpeed}$2`
        );
    }
    if (data.settingsFullscreen) {
        html = html.replace(
            /(<span id="settings-fullscreen-label" class="settings-label">)[^<]*(<\/span>)/,
            `$1${data.settingsFullscreen}$2`
        );
    }
    if (data.settingsOff) {
        html = html.replace(
            /(<button id="settings-fullscreen-toggle" class="settings-toggle">)[^<]*(<\/button>)/,
            `$1${data.settingsOff}$2`
        );
    }
    if (data.settingsReset) {
        html = html.replace(
            /(<button id="settings-reset" class="menu-btn settings-reset-btn">)[^<]*(<\/button>)/,
            `$1${data.settingsReset}$2`
        );
    }
    html = html.replace(
        /(<input type="text" id="ft-input") placeholder="[^"]*"/,
        `$1 placeholder="${data.ftPlaceholder}"`
    );
    html = html.replace(
        /(<button id="ft-send" class="ft-send-btn">)[^<]*(<\/button>)/,
        `$1${data.ftSend}$2`
    );
    html = html.replace(
        /(<div id="day-display" class="day-display">)[^<]*(<\/div>)/,
        `$1${data.dayDisplay}$2`
    );
    if (data.galleryTitle) {
        html = html.replace(/(<span class="gallery-title">)[^<]*(<\/span>)/, `$1${data.galleryTitle}$2`);
    }
    if (data.galleryProgress) {
        html = html.replace(/(<span class="gallery-progress-label">)[^<]*(<\/span>)/, `$1${data.galleryProgress}$2`);
    }
    if (data.galleryBack) {
        html = html.replace(/(<button id="gallery-back" class="menu-btn">)[^<]*(<\/button>)/, `$1${data.galleryBack}$2`);
    }
    if (data.backlogTitle) {
        html = html.replace(/(<span id="backlog-title" class="backlog-title">)[^<]*(<\/span>)/, `$1${data.backlogTitle}$2`);
    }
    if (data.slotTitle) {
        html = html.replace(/(<span id="sl-title" class="sl-title">)[^<]*(<\/span>)/, `$1${data.slotTitle}$2`);
    }
    if (data.loadingText) {
        html = html.replace(/(<div id="loading-text" class="loading-text">)[^<]*(<\/div>)/, `$1${data.loadingText}$2`);
    }
    if (data.rotateText) {
        html = html.replace(/(<div class="rotate-text">)[\s\S]*?(<\/div>)/, `$1${data.rotateText}$2`);
    }
    if (data.archerlabLabel) {
        html = html.replace(/aria-label="ArcherLab [^"]*"/, `aria-label="${data.archerlabLabel}"`);
    }
    if (data.koOptionLabel) {
        html = html.replace(/(<option value="\/">)[^<]*(<\/option>)/, `$1${data.koOptionLabel}$2`);
    }
    if (data.fontOverride) {
        html = html.replace(
            '    <!-- JSON-LD Schema -->',
            `    <style>${data.fontOverride}</style>\n\n    <!-- JSON-LD Schema -->`
        );
    }

    html = html.replace(
        /        <!-- SCENARIO\.md 5454:[\s\S]*?미생성 에셋 에러 방지\) -->/,
        '        <!-- Title background and character sprite layers. Optional assets are resolved at runtime. -->'
    );
    html = html.replace(
        /        <!-- Quick Menu — MENU 하나만\. 저장\/불러오기는 MENU → pause-menu 안에서 접근 \(중복 제거\) -->/,
        '        <!-- Quick menu entry point. Save and load are opened through the pause menu. -->'
    );
    html = html.replace(
        /    <!-- ===== Save Slot Glitch UI \(Day 4 세이브파일 강제 오픈\) ===== -->/,
        '    <!-- ===== Save Slot Glitch UI (Day 4 forced save-file open) ===== -->'
    );
    html = html.replace(
        /                <!-- JS로 13개 슬롯 동적 생성 -->/,
        '                <!-- 13 slots are generated dynamically in JS. -->'
    );
    html = html.replace(
        /                <!-- JS로 자동\(0\) \+ 수동\(1~9\) 슬롯 동적 생성 -->/,
        '                <!-- Auto slot (0) and manual slots (1-9) are generated dynamically in JS. -->'
    );
    html = html.replace(
        /    <!-- ===== Rotate Prompt \(모바일\/태블릿 세로모드 안내\) ===== -->/,
        '    <!-- ===== Rotate Prompt (mobile and tablet portrait guidance) ===== -->'
    );

    // JSON-LD WebPage node: point at the language URL and language
    html = html.replace(
        /("@id": ")https:\/\/nevergrad\.archerlab\.dev\/#webpage(",\s*"url": ")https:\/\/nevergrad\.archerlab\.dev\/(")/,
        `$1${BASE_URL}/${lang}/#webpage$2${BASE_URL}/${lang}/$3`
    );
    html = html.replace(/("@id": "[^"]*#webpage"[\s\S]*?"inLanguage": ")[^"]*(")/, `$1${htmlLang}$2`);
    if (data.qmMenu) {
        html = html.replace(/(<button id="qm-menu" class="qm-btn">)[^<]*(<\/button>)/, `$1${data.qmMenu}$2`);
    }
    if (data.saveSlotTitle) {
        html = html.replace(/(<span class="save-slot-title">)[^<]*(<\/span>)/, `$1${data.saveSlotTitle}$2`);
    }
    html = html.replace(/(<script id="riin-wake-boot">[\s\S]*?url\(")assets\//, '$1../assets/');

    // <noscript> 본문 언어별 교체
    const noscriptJsNote = {
        en: 'Enable JavaScript to play the game.',
        ja: 'ゲーム画面を表示するにはJavaScriptを有効にしてください。',
        es: 'Activa JavaScript para abrir la pantalla del juego.',
        fr: 'Activez JavaScript pour lancer le jeu.',
        de: 'Aktiviere JavaScript, um das Spiel zu starten.',
        pt: 'Ative o JavaScript para abrir a tela do jogo.',
        zh: '请启用 JavaScript 以打开游戏画面。',
        'zh-tw': '請啟用 JavaScript 以開啟遊戲畫面。'
    };
    const noscriptAboutLabel = {
        en: 'About Nevergrad',
        ja: 'Nevergrad サービス案内',
        es: 'Acerca de Nevergrad',
        fr: 'À propos de Nevergrad',
        de: 'Über Nevergrad',
        pt: 'Sobre Nevergrad',
        zh: 'Nevergrad 介绍',
        'zh-tw': 'Nevergrad 介紹'
    };
    const noscriptArcherLabel = {
        en: 'ArcherLab Overview',
        ja: 'ArcherLab サービス一覧',
        es: 'Servicios de ArcherLab',
        fr: 'Services ArcherLab',
        de: 'ArcherLab Übersicht',
        pt: 'Visão geral do ArcherLab',
        zh: 'ArcherLab 服务总览',
        'zh-tw': 'ArcherLab 服務總覽'
    };
    html = html.replace(
        /<noscript><main style="max-width:720px;margin:0 auto;padding:24px;font-family:sans-serif;line-height:1\.7">[\s\S]*?<\/main><\/noscript>/,
        `<noscript><main style="max-width:720px;margin:0 auto;padding:24px;font-family:sans-serif;line-height:1.7"><h1>${data.schemaName}</h1><p>${data.metaDesc} ${noscriptJsNote[lang] || noscriptJsNote.en}</p><ul><li><a href="${lang === 'en' ? '/seo/nevergrad-about-en' : '/seo/nevergrad-about'}">${noscriptAboutLabel[lang] || noscriptAboutLabel.en}</a></li><li><a href="/">한국어</a></li><li><a href="/llms.txt">llms.txt</a></li><li><a href="https://archerlab.dev/seo/archerlab-about">${noscriptArcherLabel[lang] || noscriptArcherLabel.en}</a></li></ul></main></noscript>`
    );

    // 상대 경로를 한 단계 위로 (언어별 페이지는 /en/ 같은 하위 경로에 생성됨)
    html = html.replace(/\b(href|src|data-src|data-default|data-ngp)="assets\//g, '$1="../assets/');
    html = html.replace(/\bhref="(?:\.\/)?favicon\.svg"/g, 'href="../favicon.svg"');

    // 언어 강제 지정 스크립트 삽입 (첫 번째 <script> 앞에)
    html = html.replace(
        '    <!-- Config & Data -->',
        `    <!-- Language override -->\n    <script>window.__NEVERGRAD_LANG__='${lang}';</script>\n\n    <!-- Config & Data -->`
    );

    return html;
}

// ----- 루트 문서(gzip+base64 로더) 갱신 -----
const NATIVE_LABEL = {
    ko: '한국어', en: 'English', ja: '日本語', es: 'Español', fr: 'Français',
    de: 'Deutsch', pt: 'Português (Brasil)', zh: '简体中文', 'zh-tw': '繁體中文'
};

function transformRootDocument(html) {
    const codes = Object.keys(LANGS);
    // hreflang block
    html = html.replace(
        /    <link rel="alternate" hreflang="ko"[\s\S]*?<link rel="alternate" hreflang="x-default"[^>]*>/,
        buildHreflangBlock()
    );
    // language <select>
    const opts = ['ko'].concat(codes).map(l => {
        const v = l === 'ko' ? '/' : `/${l}/`;
        return `            <option value="${v}">${NATIVE_LABEL[l]}</option>`;
    }).join('\n');
    html = html.replace(
        /(<select class="lang-switcher"[^>]*>\n)[\s\S]*?(\n        <\/select>)/,
        `$1${opts}$2`
    );
    // selected-option script
    html = html.replace(
        /\[('\/[a-z-]+\/',?)+\]\.forEach/,
        `[${codes.map(l => `'/${l}/'`).join(',')}].forEach`
    );
    // JSON-LD inLanguage arrays
    const tags = ['ko'].concat(codes.map(hreflangOf));
    html = html.replace(/"inLanguage": \[[^\]]*\]/g, `"inLanguage": [${tags.map(t => `"${t}"`).join(', ')}]`);
    // ko description: language count
    html = html.replace(/\d+개 언어를 지원합니다/g, `${tags.length}개 언어를 지원합니다`);
    html = html.replace(/\d+개 언어로 할 수 있습니다/g, `${tags.length}개 언어를 지원합니다`);
    html = html.replace(/\d+개 언어로 플레이할 수 있습니다/g, `${tags.length}개 언어를 지원합니다`);
    return html;
}

function updateRootDocument() {
    const file = path.join(ROOT, 'index.html');
    const loader = fs.readFileSync(file, 'utf-8');
    const m = loader.match(/var b64 = "([A-Za-z0-9+/=]+)"/);
    if (!m) {
        const next = transformRootDocument(loader);
        if (next === loader) { console.log('  = index.html already up to date'); return; }
        fs.writeFileSync(file, next, 'utf-8');
        console.log('  ✓ index.html updated');
        return;
    }
    const zlib = require('zlib');
    const doc = zlib.gunzipSync(Buffer.from(m[1], 'base64')).toString('utf-8');
    const next = transformRootDocument(doc);
    if (next === doc) { console.log('  = index.html (decoded document) already up to date'); return; }
    const b64 = zlib.gzipSync(Buffer.from(next, 'utf-8'), { level: 9 }).toString('base64');
    fs.writeFileSync(file, loader.replace(m[0], () => `var b64 = "${b64}"`), 'utf-8');
    console.log('  ✓ index.html decoded document updated (re-encoded)');
    console.log('    run: node scripts/add-static-seo-head.js   # sync the outer static SEO head');
}

// 실행
const pagesOnly = process.argv.includes('--pages-only');
console.log('Building i18n pages...');

// 루트를 먼저 갱신해 언어 페이지가 최신 템플릿을 쓰도록 한다.
if (!pagesOnly) updateRootDocument();

for (const [lang, data] of Object.entries(LANGS)) {
    const dir = path.join(ROOT, lang);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const html = buildPage(lang, data);
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
    console.log(`  ✓ /${lang}/index.html`);
}

if (pagesOnly) {
    console.log('\nDone (--pages-only).');
    process.exit(0);
}

// sitemap.xml 업데이트
const sitemapLangs = ['ko', ...Object.keys(LANGS)];
const sitemapLinks = sitemapLangs.map(l => {
    const href = l === 'ko' ? `${BASE_URL}/` : `${BASE_URL}/${l}/`;
    return `        <xhtml:link rel="alternate" hreflang="${l === 'ko' ? 'ko' : hreflangOf(l)}" href="${href}"/>`;
}).join('\n');
const sitemapXdefault = `        <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/"/>`;

const sitemapUrls = [];
// 기본(ko) URL
sitemapUrls.push(`    <url>
        <loc>${BASE_URL}/</loc>
${sitemapLinks}
${sitemapXdefault}
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>`);

// 각 언어 URL
for (const lang of Object.keys(LANGS)) {
    sitemapUrls.push(`    <url>
        <loc>${BASE_URL}/${lang}/</loc>
${sitemapLinks}
${sitemapXdefault}
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
    </url>`);
}

const seoSitemapFragment = readSeoSitemapFragment();

// 수작업 가이드 URL 블록(traffic-pages, about-pages)은 기존 sitemap.xml 에서 보존한다.
let trafficBlock = '';
let aboutBlock = '';
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
    const old = fs.readFileSync(sitemapPath, 'utf-8');
    const tm = old.match(/[ \t]*<!-- traffic-pages:start -->[\s\S]*?<!-- traffic-pages:end -->/);
    if (tm) trafficBlock = tm[0];
    const am = old.match(/[ \t]*<!-- about-pages:start -->[\s\S]*?<!-- about-pages:end -->/);
    if (am) aboutBlock = am[0];
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join('\n')}${seoSitemapFragment ? `\n${seoSitemapFragment}` : ''}${trafficBlock ? `\n${trafficBlock}` : ''}${aboutBlock ? `\n${aboutBlock}` : ''}
</urlset>
`;

fs.writeFileSync(sitemapPath, sitemap, 'utf-8');
console.log('  ✓ sitemap.xml updated');

console.log('\nDone! All language pages generated.');
