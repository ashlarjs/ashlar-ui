import { stripBase, withBase } from "./url";

/*
 * Site languages. English lives at the root; the others under their own prefix (/zh-hant/, /ja/).
 * This covers the site's own words: navigation, page chrome and the landing page. Guides and
 * component docs are written in English for now; pages in other languages say so.
 */

export const LOCALES = [
  { code: "en", lang: "en", label: "English", prefix: "" },
  { code: "zh-hant", lang: "zh-Hant", label: "繁體中文", prefix: "/zh-hant" },
  { code: "ja", lang: "ja", label: "日本語", prefix: "/ja" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
/** The languages with their own URL prefix, for getStaticPaths. */
export const PREFIXED = LOCALES.filter((l) => l.prefix).map((l) => l.code);

const localeOf = (code: string) => LOCALES.find((l) => l.code === code) ?? LOCALES[0];

/** The language of a URL (or pathname), from its first segment. */
export function getLocale(url: URL | string): Locale {
  const path = stripBase(typeof url === "string" ? url : url.pathname);
  const first = path.split("/")[1] ?? "";
  return (LOCALES.find((l) => l.prefix === `/${first}`)?.code ?? DEFAULT_LOCALE) as Locale;
}

/** A root-relative path without its language prefix: "/ja/docs/" → "/docs/". */
export function unlocalize(path: string): string {
  const p = stripBase(path);
  const l = LOCALES.find((x) => x.prefix && (p === `${x.prefix}/` || p.startsWith(`${x.prefix}/`)));
  return l ? p.slice(l.prefix.length) || "/" : p;
}

/** A site path in a language, with the base: ("/docs/", "ja") → "/ja/docs/". Leaves other hrefs alone. */
export function localize(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  // Raw files (markdown copies, registry JSON, llms.txt) are the same in every language.
  if (/\.(md|json|txt|xml)$/.test(path.split(/[?#]/)[0]!)) return withBase(path);
  // The blog is English only.
  if (ENGLISH_ONLY.test(path)) return withBase(path);
  return withBase(`${localeOf(locale).prefix}${path}`);
}

export function htmlLang(locale: Locale): string {
  return localeOf(locale).lang;
}

/** The same page in every language, for the switcher and hreflang links. */
/** Paths that exist in English only. */
export const ENGLISH_ONLY = /^\/blog\//;

export function alternates(url: URL) {
  const path = unlocalize(url.pathname);
  if (ENGLISH_ONLY.test(path)) return LOCALES.filter((l) => l.code === "en").map((l) => ({ code: l.code, lang: l.lang, label: l.label, href: localize(path, l.code) }));
  return LOCALES.map((l) => ({ code: l.code, lang: l.lang, label: l.label, href: localize(path, l.code) }));
}

const en = {
  // Header and navigation
  docs: "Docs",
  components: "Components",
  blog: "Blog",
  searchDocs: "Search docs",
  searchPlaceholder: "Search docs and components…",
  searchSections: "Sections",
  searchEmpty: "No results",
  filterNav: "Filter pages",
  searchNavigate: "to move",
  searchOpen: "to open",
  searchClose: "to close",
  github: "GitHub repository",
  accent: "Accent",
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "System",
  language: "Language",
  openNav: "Open navigation",
  closeNav: "Close navigation",
  gettingStarted: "Getting started",
  overview: "Overview",
  allComponents: "All components",
  changelog: "Changelog",
  newBadge: "New",
  proBadge: "Pro",
  getPro: "Get Pro",
  proCode: "The source of this Pro item comes with AshlarUI Pro, which is not on sale yet.",
  // Page chrome
  onThisPage: "On this page",
  copyPage: "Copy page",
  copied: "Copied",
  morePageActions: "More page actions",
  viewMarkdown: "View as Markdown",
  openIn: "Open in {0}",
  previous: "Previous",
  next: "Next",
  pagination: "Pagination",
  breadcrumb: "Breadcrumb",
  untranslated: "This page has not been translated yet, so it is shown in English.",
  // Component pages
  whenToUse: "When to use",
  whenNotToUse: "When not to use",
  examples: "Examples",
  api: "API reference",
  prop: "Prop",
  type: "Type",
  default: "Default",
  description: "Description",
  extends: "extends",
  accessibility: "Accessibility",
  rtl: "Right-to-left",
  rtlNote: "The same demo inside `dir=\"rtl\"`. Layout, arrow keys and icons mirror.",
  keys: "Keys",
  action: "Action",
  notes: "Notes",
  install: "Install",
  usage: "Usage",
  code: "Code",
  composition: "Composition",
  alsoInstalls: "Also installs",
  preview: "Preview",
  view: "View",
  viewport: "Viewport",
  fit: "Fit",
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile",
  backToComponents: "Back to components",
  example: "Example",
  defaultExample: "Default",
  share: "Share",
  linkCopied: "Link copied",
  copyInstall: "Copy install",
  componentsLede: "{0} components, each a live preview. Open one for its examples, install command and API.",
  categories: "Categories",
  // Landing
  heroBadge: "New: Kanban, Event Calendar and Gantt",
  heroTitle: "Calm, dense components for",
  heroWords: ["dashboards.", "agent apps.", "admin tools.", "data apps."],
  heroLede: "{0} accessible parts at native desktop density, themed entirely by tokens. Copy them in, then make them yours.",
  getStarted: "Get started",
  browseComponents: "Browse components",
  builtWith: "Built with",
  heroCaption: "An example analytics app built from AshlarUI components, with an agent answering a question.",
  atAGlance: "At a glance",
  statComponents: "components and blocks",
  statCategories: "categories",
  statThemes: "themes, 6 accents",
  statLicence: "licence, free forever",
  liveTitle: "Every tile is the real thing.",
  liveLede: "Click, type and tab through them. They are the same parts you copy into your app.",
  allCount: "All {0} components",
  whyTitle: "Made for tools people use all day.",
  principles: [
    ["Desktop density", "28px controls, 13px text and a tight rhythm, so working screens fit the data instead of the padding."],
    ["Keyboard first", "Built on Kobalte: focus, arrow keys, typeahead and screen reader names come with every part."],
    ["Tokens, not overrides", "Colour, radius, motion and type are CSS variables. Change the theme once and every part follows."],
    ["Yours to edit", "Copy the source in with the shadcn CLI. No wrapper package to fight when your design moves on."],
  ],
  themeTitle: "One set of tokens. Every colour follows.",
  themeLede: "Pick an accent or switch the theme: this whole page re-colours, because every part reads the same CSS variables.",
  themeLink: "How theming works",
  startTitle: "Start with the theme.",
  startLede: "Add the tokens once, then pull in components as you need them.",
  startLink: "Read the installation guide",
  licensed: "MIT licensed.",
  footer: "Footer",
  figures: {
    figure: "Fig",
    density: { title: "Dense by default", body: "Rows are 28px. Switch to the roomier size and count how much of the list falls off the screen.", hint: "Click", compact: "Compact", comfortable: "Comfortable", rows: "{0} rows fit · {1}px each" },
    keyboard: { title: "The keyboard goes first", body: "Focus the grid and use the arrow keys. Every composite part moves like this, with names screen readers can say.", hint: "Arrow keys", position: "Row {0} · column {1}" },
    tokens: { title: "One token, every part", body: "Swap the role or the radius. The badge and buttons read the same variables, so they change together.", hint: "Click", roles: { primary: "Primary", success: "Success", warning: "Warning", destructive: "Danger" }, radius: "radius", save: "Save", cancel: "Cancel", shipped: "Shipped" },
  },
  // Category names
  cat: {
    Foundations: "Foundations",
    Forms: "Forms",
    Overlays: "Overlays",
    Display: "Display",
    Navigation: "Navigation",
    Text: "Text",
    Motion: "Motion",
    Data: "Data",
    Charts: "Charts",
    Agents: "Agents",
    Blocks: "Blocks",
    Templates: "Templates",
  } as Record<string, string>,
  accents: { neutral: "Neutral", blue: "Blue", green: "Green", orange: "Orange", rose: "Rose", violet: "Violet" } as Record<string, string>,
};

export type Dict = typeof en;

const zhHant: Dict = {
  docs: "文件",
  components: "元件",
  blog: "部落格",
  searchDocs: "搜尋文件",
  searchPlaceholder: "搜尋文件與元件…",
  searchSections: "章節",
  searchEmpty: "沒有結果",
  filterNav: "篩選頁面",
  searchNavigate: "移動",
  searchOpen: "開啟",
  searchClose: "關閉",
  github: "GitHub 儲存庫",
  accent: "主題色",
  theme: "外觀",
  light: "淺色",
  dark: "深色",
  system: "跟隨系統",
  language: "語言",
  openNav: "開啟導覽",
  closeNav: "關閉導覽",
  gettingStarted: "入門",
  overview: "總覽",
  allComponents: "所有元件",
  changelog: "更新日誌",
  newBadge: "新",
  proBadge: "Pro",
  getPro: "取得 Pro",
  proCode: "此 Pro 項目的原始碼隨 AshlarUI Pro 提供，目前尚未開售。",
  onThisPage: "本頁內容",
  copyPage: "複製頁面",
  copied: "已複製",
  morePageActions: "更多頁面操作",
  viewMarkdown: "以 Markdown 檢視",
  openIn: "在 {0} 中開啟",
  previous: "上一頁",
  next: "下一頁",
  pagination: "分頁",
  breadcrumb: "導覽路徑",
  untranslated: "本頁尚未翻譯，暫以英文顯示。",
  whenToUse: "適用情境",
  whenNotToUse: "不適用情境",
  examples: "範例",
  api: "API 參考",
  prop: "屬性",
  type: "型別",
  default: "預設值",
  description: "說明",
  extends: "繼承",
  accessibility: "無障礙",
  rtl: "從右至左",
  rtlNote: "同一個示範放在 `dir=\"rtl\"` 之內。版面、方向鍵與圖示都會鏡像。",
  keys: "按鍵",
  action: "動作",
  notes: "備註",
  install: "安裝",
  usage: "用法",
  code: "程式碼",
  composition: "組成",
  alsoInstalls: "同時安裝",
  preview: "預覽",
  view: "檢視",
  viewport: "視窗大小",
  fit: "自動",
  desktop: "桌面",
  tablet: "平板",
  mobile: "手機",
  backToComponents: "返回元件列表",
  example: "範例",
  defaultExample: "預設",
  share: "分享",
  linkCopied: "已複製連結",
  copyInstall: "複製安裝指令",
  componentsLede: "共 {0} 個元件，每個都可即時預覽。點開即可查看範例、安裝指令與 API。",
  categories: "分類",
  heroBadge: "新增：看板、行事曆與甘特圖",
  heroTitle: "沉穩、緊湊的元件，打造",
  heroWords: ["儀表板。", "AI Agent 應用。", "後台工具。", "資料應用。"],
  heroLede: "{0} 個無障礙元件，具備原生桌面級的資訊密度，外觀完全由設計 token 決定。複製到專案中，隨你調整。",
  getStarted: "開始使用",
  browseComponents: "瀏覽元件",
  builtWith: "技術棧",
  heroCaption: "以 AshlarUI 元件打造的分析應用範例，畫面中的 Agent 正在回答問題。",
  atAGlance: "概覽",
  statComponents: "個元件與區塊",
  statCategories: "個分類",
  statThemes: "種外觀、6 種主題色",
  statLicence: "授權，永久免費",
  liveTitle: "每一格都是真的元件。",
  liveLede: "點擊、輸入、用 Tab 操作看看。它們就是你複製到專案中的那些元件。",
  allCount: "全部 {0} 個元件",
  whyTitle: "為每天長時間使用的工具而設計。",
  principles: [
    ["桌面級密度", "28px 控制項、13px 文字與緊湊節奏，讓工作畫面容納的是資料，而不是留白。"],
    ["鍵盤優先", "以 Kobalte 為基礎：焦點、方向鍵、即打即找與螢幕閱讀器名稱，每個元件都內建。"],
    ["用 token，而非覆寫", "顏色、圓角、動態與字體都是 CSS 變數。改一次主題，所有元件都跟著變。"],
    ["原始碼歸你", "透過 shadcn CLI 把原始碼複製進專案，設計改變時不必與封裝套件搏鬥。"],
  ],
  themeTitle: "一套 token，所有顏色隨之而變。",
  themeLede: "選一個主題色或切換外觀：整個頁面都會重新上色，因為每個元件讀取的都是同一組 CSS 變數。",
  themeLink: "了解主題設定",
  startTitle: "從主題開始。",
  startLede: "先加入一次 token，之後再依需要加入元件。",
  startLink: "閱讀安裝指南",
  licensed: "MIT 授權。",
  footer: "頁尾",
  figures: {
    figure: "圖",
    density: { title: "預設就緊湊", body: "每列 28px。切換成寬鬆尺寸，看看清單有多少內容被擠出畫面。", hint: "點擊", compact: "緊湊", comfortable: "寬鬆", rows: "可顯示 {0} 列 · 每列 {1}px" },
    keyboard: { title: "鍵盤優先", body: "選取方格後用方向鍵移動。所有複合元件都這樣操作，並附有螢幕閱讀器可讀的名稱。", hint: "方向鍵", position: "第 {0} 列 · 第 {1} 欄" },
    tokens: { title: "一個 token，所有元件", body: "換個色彩角色或圓角。徽章與按鈕讀取同一組變數，所以會一起改變。", hint: "點擊", roles: { primary: "主要", success: "成功", warning: "警告", destructive: "危險" }, radius: "圓角", save: "儲存", cancel: "取消", shipped: "已上線" },
  },
  cat: {
    Foundations: "基礎",
    Forms: "表單",
    Overlays: "浮層",
    Display: "展示",
    Navigation: "導覽",
    Text: "文字",
    Motion: "動態",
    Data: "資料",
    Charts: "圖表",
    Agents: "Agent",
    Blocks: "區塊",
    Templates: "範本",
  },
  accents: { neutral: "中性", blue: "藍", green: "綠", orange: "橙", rose: "玫瑰", violet: "紫" },
};

const ja: Dict = {
  docs: "ドキュメント",
  components: "コンポーネント",
  blog: "ブログ",
  searchDocs: "ドキュメントを検索",
  searchPlaceholder: "ドキュメントとコンポーネントを検索…",
  searchSections: "セクション",
  searchEmpty: "結果がありません",
  filterNav: "ページを絞り込む",
  searchNavigate: "で移動",
  searchOpen: "で開く",
  searchClose: "で閉じる",
  github: "GitHub リポジトリ",
  accent: "アクセント",
  theme: "テーマ",
  light: "ライト",
  dark: "ダーク",
  system: "システム",
  language: "言語",
  openNav: "ナビゲーションを開く",
  closeNav: "ナビゲーションを閉じる",
  gettingStarted: "はじめに",
  overview: "概要",
  allComponents: "すべてのコンポーネント",
  changelog: "変更履歴",
  newBadge: "新着",
  proBadge: "Pro",
  getPro: "Pro を入手",
  proCode: "この Pro アイテムのソースコードは AshlarUI Pro に含まれます。現在は未販売です。",
  onThisPage: "このページの内容",
  copyPage: "ページをコピー",
  copied: "コピーしました",
  morePageActions: "その他のページ操作",
  viewMarkdown: "Markdown で表示",
  openIn: "{0} で開く",
  previous: "前へ",
  next: "次へ",
  pagination: "ページ送り",
  breadcrumb: "パンくずリスト",
  untranslated: "このページはまだ翻訳されていないため、英語で表示しています。",
  whenToUse: "使う場面",
  whenNotToUse: "使わない場面",
  examples: "使用例",
  api: "API リファレンス",
  prop: "プロパティ",
  type: "型",
  default: "既定値",
  description: "説明",
  extends: "継承元",
  accessibility: "アクセシビリティ",
  rtl: "右から左",
  rtlNote: "同じデモを `dir=\"rtl\"` の中で表示します。レイアウト、矢印キー、アイコンが反転します。",
  keys: "キー",
  action: "操作",
  notes: "補足",
  install: "インストール",
  usage: "使い方",
  code: "コード",
  composition: "構成",
  alsoInstalls: "あわせてインストール",
  preview: "プレビュー",
  view: "表示",
  viewport: "表示サイズ",
  fit: "自動",
  desktop: "デスクトップ",
  tablet: "タブレット",
  mobile: "モバイル",
  backToComponents: "コンポーネント一覧へ戻る",
  example: "使用例",
  defaultExample: "基本",
  share: "共有",
  linkCopied: "リンクをコピーしました",
  copyInstall: "インストールコマンドをコピー",
  componentsLede: "{0} 個のコンポーネントをライブプレビューで。開くと使用例、インストールコマンド、API を確認できます。",
  categories: "カテゴリ",
  heroBadge: "新登場：カンバン、カレンダー、ガントチャート",
  heroTitle: "落ち着いた高密度のコンポーネントで作る",
  heroWords: ["ダッシュボード。", "エージェントアプリ。", "管理ツール。", "データアプリ。"],
  heroLede: "{0} 個のアクセシブルな部品を、デスクトップアプリ並みの密度で。見た目はすべてデザイントークンで決まります。コピーして、自分のものに。",
  getStarted: "はじめる",
  browseComponents: "コンポーネントを見る",
  builtWith: "使用技術",
  heroCaption: "AshlarUI のコンポーネントで作った分析アプリの例。エージェントが質問に答えています。",
  atAGlance: "ひと目で",
  statComponents: "のコンポーネントとブロック",
  statCategories: "のカテゴリ",
  statThemes: "つのテーマ、6 色のアクセント",
  statLicence: "ライセンス、ずっと無料",
  liveTitle: "どのタイルも本物です。",
  liveLede: "クリックして、入力して、Tab で操作してみてください。アプリにコピーするのと同じ部品です。",
  allCount: "{0} 個すべてのコンポーネント",
  whyTitle: "一日中使うツールのために。",
  principles: [
    ["デスクトップの密度", "28px のコントロール、13px の文字、詰まったリズム。画面を余白ではなくデータで満たします。"],
    ["キーボード優先", "Kobalte 製：フォーカス、矢印キー、先頭文字検索、スクリーンリーダー向けの名前をすべての部品に。"],
    ["上書きではなくトークン", "色、角丸、モーション、文字はすべて CSS 変数。テーマを一度変えれば、すべての部品が追従します。"],
    ["自由に編集", "shadcn CLI でソースをそのままコピー。デザインが変わっても、ラッパーパッケージと格闘する必要はありません。"],
  ],
  themeTitle: "トークンはひとつ。色はすべて追従。",
  themeLede: "アクセントを選ぶか、テーマを切り替えてみてください。すべての部品が同じ CSS 変数を読むので、ページ全体の色が変わります。",
  themeLink: "テーマの仕組み",
  startTitle: "まずはテーマから。",
  startLede: "トークンを一度追加したら、あとは必要なコンポーネントを足していくだけ。",
  startLink: "インストールガイドを読む",
  licensed: "MIT ライセンス。",
  footer: "フッター",
  figures: {
    figure: "図",
    density: { title: "はじめから高密度", body: "行の高さは 28px。ゆったりサイズに切り替えて、リストがどれだけ画面からはみ出すか比べてみてください。", hint: "クリック", compact: "コンパクト", comfortable: "ゆったり", rows: "{0} 行表示 · 1 行 {1}px" },
    keyboard: { title: "キーボードが先", body: "グリッドにフォーカスして矢印キーで移動。複合部品はすべてこう動き、スクリーンリーダー向けの名前も付いています。", hint: "矢印キー", position: "{0} 行目 · {1} 列目" },
    tokens: { title: "トークンひとつで全部品", body: "ロールや角丸を切り替えてみてください。バッジもボタンも同じ変数を読むので、一緒に変わります。", hint: "クリック", roles: { primary: "プライマリ", success: "成功", warning: "警告", destructive: "危険" }, radius: "角丸", save: "保存", cancel: "キャンセル", shipped: "公開済み" },
  },
  cat: {
    Foundations: "基礎",
    Forms: "フォーム",
    Overlays: "オーバーレイ",
    Display: "表示",
    Navigation: "ナビゲーション",
    Text: "テキスト",
    Motion: "モーション",
    Data: "データ",
    Charts: "チャート",
    Agents: "エージェント",
    Blocks: "ブロック",
    Templates: "テンプレート",
  },
  accents: { neutral: "ニュートラル", blue: "ブルー", green: "グリーン", orange: "オレンジ", rose: "ローズ", violet: "バイオレット" },
};

const DICTS: Record<Locale, Dict> = { en, "zh-hant": zhHant, ja };

/** The site's words in a language. */
export function ui(locale: Locale): Dict {
  return DICTS[locale] ?? en;
}

/** Fill "{0}", "{1}"… in a string. */
export function fmt(s: string, ...args: (string | number)[]): string {
  return s.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ""));
}
