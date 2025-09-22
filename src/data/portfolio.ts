export type Project = {
  id: number;
  title: string;
  blurb: string;
  description: string;
  tech: string[];
  links: { label: string; href: string; icon?: "github" }[];
};

export type TimelineItem = {
  id: string;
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
    id: "2024-present",
    period: "2024 – Present",
    title: "Senior Full‑Stack Engineer",
    org: "Acme Co.",
    description:
      "Next.js/Edgeを基盤に大規模フロントを刷新。LCPを平均35%改善し、デザインシステムを主導。",
    tags: ["Next.js", "Edge", "Design System", "A/B"],
    highlights: [
      "SSR最適化と画像戦略で初期描画を高速化",
      "アクセシビリティ監査と自動テストを導入",
    ],
  },
  {
    id: "2022-2024",
    period: "2022 – 2024",
    title: "Full‑Stack Engineer",
    org: "Startup, Inc.",
    description:
      "B2B SaaSの新規開発をリード。APIとワークフローを再設計し、リリースサイクルを短縮。",
    tags: ["Remix", "PostgreSQL", "AWS", "CI/CD"],
    highlights: [
      "型安全なAPIへ移行し障害率を低減",
      "自動デプロイ/プレビューで開発体験を改善",
    ],
  },
  {
    id: "2019-2022",
    period: "2019 – 2022",
    title: "Frontend Engineer / Freelance",
    org: "Freelance",
    description:
      "複数プロダクトのUI再設計・高速化を支援。設計レビューと実装を一気通貫で担当。",
    tags: ["React", "Design System", "Perf"],
  },
  {
    id: "2016-2019",
    period: "2016 – 2019",
    title: "Computer Science",
    org: "University",
    description: "HCI/アルゴリズムを専攻。個人開発でWebアプリを多数制作。",
    tags: ["CS", "HCI"],
  },
];
