import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, Github, X } from "lucide-react";

import type { Project } from "@/data/portfolio";
import { projects } from "@/data/portfolio";

function ProjectModal({ active, onClose }: { active: Project | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-modal="true"
          role="dialog"
        >
          <div className="absolute inset-0 bg-black/30" onClick={onClose} />

          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", damping: 24, stiffness: 220 }}
            className="relative z-10 w-full md:max-w-2xl mx-auto rounded-2xl border border-[#e7e1d7] bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e7e1d7] bg-[#fff7ed]">
              <h4 className="text-lg font-semibold text-[#2f3137]">{active.title}</h4>
              <button onClick={onClose} className="rounded-full p-2 hover:bg-white/60" aria-label="詳細を閉じる">
                <X className="h-5 w-5 text-[#6b7280]" />
              </button>
            </div>

            <div className="px-6 pt-5 pb-6">
              <div className="h-44 rounded-xl mb-5 bg-gradient-to-br from-[#fff7ed] via-white to-[#fef3c7] border border-[#fae8c8]" />
              <p className="text-[#4b5563] leading-relaxed mb-4">{active.description}</p>

              <div className="flex flex-wrap gap-2 mb-5">
                {active.tech.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-2 rounded-full border border-[#fae8c8] bg-[#fffbeb] px-3 py-1 text-sm text-[#a16207]"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                {active.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    className="inline-flex items-center rounded-full border border-[#e7e1d7] bg-white px-4 py-2 text-sm text-[#2f3137] hover:bg-[#fff7ed]"
                  >
                    {l.icon === "github" ? (
                      <Github className="mr-2 h-4 w-4" />
                    ) : (
                      <ExternalLink className="mr-2 h-4 w-4" />
                    )}
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function SelectedWork() {
  const [active, setActive] = useState<Project | null>(null);

  return (
    <section id="work" className="px-6 md:px-12 py-20">
      <h3 className="text-2xl md:text-3xl font-semibold mb-10">Selected Work</h3>
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        {projects.map((project) => (
          <button
            key={project.id}
            onClick={() => setActive(project)}
            className="text-left focus:outline-none"
            aria-label={`${project.title} の詳細を開く`}
          >
            <Card className="bg-white/80 backdrop-blur border-[#e7e1d7] rounded-2xl shadow-sm hover:shadow transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4 h-36 rounded-xl bg-gradient-to-br from-[#fff7ed] via-white to-[#fef3c7] border border-[#fae8c8]" />
                <h4 className="text-lg font-semibold mb-1">{project.title}</h4>
                <p className="text-[#6b7280] text-sm mb-4">{project.blurb}</p>
                <span className="inline-flex items-center text-sm font-medium text-[#b45309]">
                  Learn more <ExternalLink className="ml-1 h-4 w-4" />
                </span>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <ProjectModal active={active} onClose={() => setActive(null)} />
    </section>
  );
}
