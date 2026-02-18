export type Project = {
  id: number;
  title: string;
  blurb: string;
  description: string;
  tech: string[];
  links: { label: string; href: string; icon?: "github" }[];
  image: string;
};

export type TimelineItem = {
  period: string;
  title: string;
  org: string;
  description: string;
  tags?: string[];
  highlights?: string[];
};

export const projects: Project[] = [
  {
    id: 1,
    title: "PixelArt Converter",
    blurb: "",
    description:
      "Streamlitで構築された、画像をピクセルアートに変換するWebアプリケーション。累計7500人以上のユーザーに利用され、GitHubでスター30以上を獲得。",
    tech: ["Python", "OpenCV", "Rust"],
    links: [
      { label: "Website", href: "https://pixelart.streamlit.app/" },
      {
        label: "GitHub",
        href: "https://github.com/akazdayo/pixelart",
        icon: "github",
      },
      {
        label: "発表内容",
        href: "https://www.canva.com/design/DAGi5IeKSh4/PbNgpTgd3_HEsGT5VjxiEQ/edit",
      },
    ],
    image: "/images/pixelart.webp",
  },
  {
    id: 2,
    title: "Auto Yukkuri",
    blurb: "",
    description:
      "あなたが生声で実況した動画から自動でYMM4プロジェクト(ゆっくり実況)を作成します。",
    tech: ["Python", "Whisper", "Flet", "話者認識"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/akazdayo/AutoYukkuri/tree/main",
        icon: "github",
      },
    ],
    image: "/images/autoyukkuri.webp",
  },
  {
    id: 3,
    title: "aikyo",
    blurb: "",
    description:
      "分散型P2P Network環境で相互に対話可能な自律型AIコンパニオンを構築するためのフレームワークです。",
    tech: ["TypeScript", "Rust", "Mastra", "libp2p", "LLM"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/marukun712/aikyo",
        icon: "github",
      },
      { label: "Docs", href: "https://aikyo.vercel.app/" },
    ],
    image: "/images/aikyo.webp",
  },
];

export const timeline: TimelineItem[] = [
    {
    period: "17 February 2026",
    title: "動くWebアプリコンテスト 2025 冬",
    org: "角川ドワンゴ学園",
    description: "作品「PixelArt-Converter」で優秀賞を受賞",
    tags: ["Contest"],
    highlights: ["優秀賞"],
  },
  {
    period: "7 December 2025",
    title: "技育博2025 Vol. 5",
    org: "サポーターズ",
    description: "作品「MRSTUDY」で株式会社サイバーエージェント賞、ウイングアーク1st株式会社賞を受賞。",
    tags: ["Contest", "MRSTUDY"],
    highlights: ["株式会社サイバーエージェント賞", "ウイングアーク1st株式会社賞"],
  },
  {
    period: "30 November 2025",
    title: "未踏ジュニア スーパークリエータ認定",
    org: "Mitou Junior.",
    description: "未踏ジュニア2025年度でスーパークリエータに認定されました。",
    tags: ["TypeScript", "Rust", "libp2p", "LLM"],
    highlights: ["スーパークリエータ"],
  },
  {
    period: "June 2025",
    title: "Hack 1 グランプリ",
    org: "Hackathon",
    description: "Hack 1 グランプリで日テレ賞を受賞。",
    tags: ["Hackathon"],
    highlights: ["日テレ賞"],
  },
  {
    period: "June 2025",
    title: "Coyote AI Competition",
    org: "名古屋大学",
    description:
      "名古屋大学非公認サークルjack主催のCoyote AI Competitionで準優勝。AIの社会実装をテーマに企画・開発。",
    tags: ["AI", "Hackathon"],
    highlights: ["準優勝"],
  },
  {
    period: "May 2025",
    title: "未踏ジュニア 25年度採択",
    org: "Mitou Junior.",
    description:
      "独立したLLMエージェントを複数体連携させ、会話することができるバックエンドフレームワークの開発。",
    tags: ["TypeScript", "Rust", "libp2p", "LLM"],
    highlights: [],
  },
  {
    period: "May 2025",
    title: "Hack with AI",
    org: "Hackathon",
    description: "生成AIを活用したプロダクトで準優勝。",
    tags: ["LLM", "Product Design"],
    highlights: ["準優勝"],
  },
  {
    period: "March 2025",
    title: "Garage Challenge 5th",
    org: "Hackathon",
    description: "Garage Challenge 5thに参加。",
    tags: ["Hackathon"],
    highlights: [],
  },
  {
    period: "15 February 2025",
    title: "Open Hack U 2025 Nagoya",
    org: "Hackathon",
    description:
      "最優秀賞、HappyHacking賞受賞。LLMを用いた物理問題可視化Webアプリを開発。",
    tags: ["Next.js", "Python", "FastAPI", "LLM"],
    highlights: ["最優秀賞", "HappyHacking賞"],
  },
  {
    period: "January - March 2025",
    title: "Startup Dragongate 2025",
    org: "Hackathon",
    description: "Startup Dragongate 2025に参加。",
    tags: ["Hackathon", "Startup"],
    highlights: [],
  },
  {
    period: "2025 – PRESENT",
    title: "N高等学校",
    org: "在学",
    description: "",
    tags: [],
  },
  {
    period: "December 2024",
    title: "Hack the Nagoya",
    org: "Hackathon",
    description: "Hack the Nagoyaに参加。",
    tags: ["Hackathon"],
    highlights: [],
  },
  {
    period: "2023",
    title: "アプリ甲子園",
    org: "23年度 1次選考通過",
    description:
      "アプリ甲子園23年度で一次選考を突破し、プロダクトの完成度を評価された。",
    tags: ["Web", "Contest", "Image Processing"],
    highlights: ["23年度 1次選考通過"],
  },
  {
    period: "2022 – 2025",
    title: "N中等部",
    org: "卒業",
    description: "オンラインでプログラミングを沢山学びました。",
    tags: [],
    highlights: [],
  },
];

export const snsAccounts = [
  {
    platform: "Twitter",
    url: "https://twitter.com/akazdango",
    icon: "twitter",
  },
  {
    platform: "GitHub",
    url: "https://github.com/akazdayo",
    icon: "github",
  },
  {
    platform: "Nostr",
    url: "https://nostter.app/odango.app",
    icon: "nostr",
  },
];
