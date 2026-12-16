import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Github,
  ExternalLink,
  Server,
  Search,
  X,
  CheckCircle2,
  Briefcase,
  Cpu,
  Lightbulb,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { trackProjectView } from "@/lib/tracking";

const ProjectShowcase = () => {
  const { projects, loading } = usePortfolio();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const openProjectModal = (project) => {
    setSelectedProject(project);
    trackProjectView(project.title, project.type);
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesType = filter === "all" || p.type === filter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.businessValue && p.businessValue.toLowerCase().includes(q)) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
  }, [projects, filter, search]);

  return (
    <main className="cms-page-main text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-7 sm:mb-8">
          <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
            Selected Engineering &amp; Business Case Studies
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Projects &amp; Solutions
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Full-stack platforms, RESTful backend APIs, and responsive frontend products engineered to solve real business problems.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-7 sm:mb-8">
          <div className="w-full sm:w-auto grid grid-cols-2 min-[400px]:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
            {["all", "frontend", "backend", "fullstack"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`min-h-[40px] px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                  filter === item
                    ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or tags..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-base sm:text-sm bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Projects List */}
        {loading && projects.length === 0 ? (
          <div className="space-y-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 p-12 text-center space-y-3">
            <p className="text-base font-medium text-slate-700 dark:text-slate-300">
              No projects match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredProjects.map((project, index) => (
              <motion.article
                key={project._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 hover:border-indigo-500/60 transition-colors shadow-sm"
              >
                {/* Image */}
                <button
                  type="button"
                  onClick={() => openProjectModal(project)}
                  className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[260px] bg-slate-100 dark:bg-slate-800 overflow-hidden text-left relative"
                >
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-sky-500/20 text-slate-700 dark:text-slate-200 font-semibold px-6 text-center">
                      {project.title}
                    </div>
                  )}
                </button>

                {/* Content */}
                <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-indigo-600 dark:text-sky-400">
                          {project.type === "frontend" && "Frontend Project"}
                          {project.type === "backend" && "Backend API"}
                          {project.type === "fullstack" && "Fullstack Project"}
                          {project.featured ? " · Featured" : ""}
                        </p>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                          {project.title}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {project.links?.github ? (
                          <a
                            href={project.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-sky-400 transition-colors"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        ) : null}
                        {project.links?.githubServer ? (
                          <a
                            href={project.links.githubServer}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} server repository`}
                            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-sky-400 transition-colors"
                          >
                            <Server className="w-4 h-4" />
                          </a>
                        ) : null}
                        {project.links?.demo ? (
                          <a
                            href={project.links.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-sky-400 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : null}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {project.description}
                    </p>

                    {project.businessValue ? (
                      <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-indigo-600 dark:text-sky-400">
                          Business Value:{" "}
                        </span>
                        {project.businessValue}
                      </div>
                    ) : null}

                    {project.tags?.length > 0 && (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {project.tags.join(" · ")}
                      </p>
                    )}

                    {project.api?.length > 0 && (
                      <div className="bg-slate-950 rounded-xl p-4 font-mono text-xs space-y-1 text-emerald-400 overflow-x-auto">
                        {project.api.map((endpoint, i) => (
                          <div key={i}>{endpoint}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
                    <button
                      type="button"
                      onClick={() => openProjectModal(project)}
                      className="min-h-[36px] text-xs font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
                    >
                      Inspect Case Study &amp; Details
                    </button>
                    {project.links?.demo ? (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-sky-400"
                      >
                        <span>Visit live site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Case Study Lightbox Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-w-3xl w-full max-h-[88dvh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-8 space-y-5 sm:space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-sky-400 capitalize">
                  {selectedProject.type} · {(selectedProject.tags || []).join(" / ")}
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedProject.image && (
              <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 max-h-80">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Project Overview
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedProject.overview || selectedProject.description}
              </p>
            </div>

            {(selectedProject.businessProblem || selectedProject.proposedSolution) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedProject.businessProblem ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <Lightbulb className="w-4 h-4" />
                      <span>Business Problem</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedProject.businessProblem}
                    </p>
                  </div>
                ) : null}

                {selectedProject.proposedSolution ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-sky-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Proposed Solution</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedProject.proposedSolution}
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {(selectedProject.technicalArchitecture || selectedProject.businessValue) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedProject.technicalArchitecture ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <Cpu className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
                      <span>Technical Architecture</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedProject.technicalArchitecture}
                    </p>
                  </div>
                ) : null}

                {selectedProject.businessValue ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <Briefcase className="w-4 h-4" />
                      <span>Business Value</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedProject.businessValue}
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {selectedProject.keyFeatures?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Key Capabilities
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedProject.keyFeatures.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProject.api?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  API Endpoints
                </h3>
                <div className="bg-slate-950 rounded-xl p-4 font-mono text-xs space-y-1 text-emerald-400 overflow-x-auto">
                  {selectedProject.api.map((endpoint, i) => (
                    <div key={i}>{endpoint}</div>
                  ))}
                </div>
              </div>
            )}

            {selectedProject.gallery?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedProject.gallery.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${selectedProject.title} preview ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="rounded-lg object-cover h-28 w-full border border-slate-200 dark:border-slate-800"
                  />
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
              {selectedProject.links?.demo && (
                <a
                  href={selectedProject.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
              )}
              {selectedProject.links?.github && (
                <a
                  href={selectedProject.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {selectedProject.links?.githubServer && (
                <a
                  href={selectedProject.links.githubServer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700"
                >
                  <Server className="w-4 h-4" />
                  <span>Backend Repo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ProjectShowcase;
