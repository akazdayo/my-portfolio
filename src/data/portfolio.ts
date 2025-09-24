export type Project = {
  id: number;
  title: string;
  blurb: string;
  description: string;
  tech: string[];
  links: { label: string; href: string; icon?: "github" }[];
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
    title: "Project 1",
    blurb:
      "A brief description of the project goes here, explaining the problem solved and the technologies used.",
    description:
      "課題定義から実装・検証まで担当。アクセシビリティとパフォーマンスを両立しつつ、直感的な体験を重視しました。",
    tech: ["Next.js", "TypeScript", "TailwindCSS", "Prisma"],
    links: [
      { label: "Website", href: "#" },
      { label: "GitHub", href: "#", icon: "github" },
    ],
  },
  {
    id: 2,
    title: "Project 2",
    blurb:
      "A brief description of the project goes here, explaining the problem solved and the technologies used.",
    description:
      "スケーラブルなAPIとSSRを設計し、初期表示を高速化。CI/CD整備により開発体験も改善。",
    tech: ["Remix", "PostgreSQL", "Vercel", "Cloudflare"],
    links: [{ label: "Case Study", href: "#" }],
  },
  {
    id: 3,
    title: "Project 3",
    blurb:
      "A brief description of the project goes here, explaining the problem solved and the technologies used.",
    description:
      "フロントの情報設計を見直し、変換率を改善。計測イベントを整理して意思決定を支援。",
    tech: ["React", "Zustand", "Vitest", "Analytics"],
    links: [{ label: "Live Demo", href: "#" }],
  },
];

export const timeline: TimelineItem[] = [
  {
    period: "2025 – Present",
    title: "未踏ジュニア 25年度採択",
    org: "Mitou Junior.",
    description:
      "独立したLLMエージェントを複数体連携させ、会話することができるバックエンドフレームワークの開発。",
    tags: ["TypeScript", "Rust", "libp2p", "LLM"],
    highlights: [],
  },
  {
    period: "2025 – 2028",
    title: "N高等学校",
    org: "在学",
    description: "",
    tags: [],
  },
  {
    period: "15 February 2025", 
    title: "Open Hack U 2025 Nagoya",
    org: "Hackathon",
    description: "最優秀賞、HappyHacking賞受賞。LLMを用いた物理問題可視化Webアプリを開発。",
    tags: ["Next.js", "Python", "FastAPI", "LLM"],
    highlights: ["最優秀賞", "HappyHacking賞"],
  },
  {
    period: "2025",
    title: "Hack with AI",
    org: "Hackathon",
    description:
      "生成AIを活用したプロダクトで準優勝。",
    tags: ["LLM", "Product Design"],
    highlights: ["準優勝"],
  },
  {
    period: "2025",
    title: "Hack 1 グランプリ",
    org: "未踏関連イベント",
    description:
      "未踏周辺コミュニティ主催のHack 1 グランプリで日テレ賞を受賞。",
    tags: ["Hackathon"],
    highlights: ["日テレ賞"],
  },
  {
    period: "2024",
    title: "Coyote AI Competition",
    org: "名古屋大学",
    description: "名古屋大学非公認サークルjack主催のCoyote AI Competitionで準優勝。AIの社会実装をテーマに企画・開発。",
    tags: ["AI", "Hackathon"],
    highlights: ["準優勝"],
  },
  {
    period: "2023年度",
    title: "アプリ甲子園",
    org: "23年度 1次選考通過",
    description: "アプリ甲子園23年度で一次選考を突破し、プロダクトの完成度を評価された。",
    tags: ["Web", "Contest", "Image Processing"],
    highlights: ["23年度 1次選考通過"],
  },
  {
    period: "2022 – 2025",
    title: "N中等部",
    org: "卒業",
    description:
      "オンラインでプログラミングを沢山学びました。",
    tags: [],
    highlights: [],
  },
];
