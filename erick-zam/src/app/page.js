"use client"
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import { Github, Linkedin, Mail, Twitter, LayoutGrid, List as ListIcon, Search, Layers, ArrowRight, Download, ExternalLink, Eye, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import ContactSection from "@/components/ContactSection";
import SkillsSection from "@/components/SkillsSection";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [selectedProject, setSelectedProject] = useState(null); // For Modal

  useEffect(() => {
    // Record Visit (silent)
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    axios.post(`${apiUrl}/profile/visit`).catch(() => { });

    // Fetch public profile data
    axios.get(`${apiUrl}/profile`)
      .then(res => setProfile(res.data))
      .catch(err => console.error(err));

    // Fetch projects
    axios.get(`${apiUrl}/projects`)
      .then(res => {
        setProjects(res.data);
        setFilteredProjects(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    const filtered = projects.filter(p =>
      p.title.toLowerCase().includes(lower) ||
      p.technologies?.some(t => t.toLowerCase().includes(lower))
    );
    setFilteredProjects(filtered);
  }, [searchTerm, projects]);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans selection:bg-primary/20">
      <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container-fluid max-w-[1600px] mx-auto px-6 md:px-12 flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
            <span className="font-bold text-lg tracking-tight">Erick Villon</span>
          </div>
          <nav className="flex items-center gap-6">
            <Link href="#projects" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Work
            </Link>
            <Link href="#skills" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Skills
            </Link>
            <Link href="#contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Responsive Hero Section */}
        <section className="relative min-h-[80vh] lg:min-h-[90vh] flex items-center justify-center overflow-hidden py-8 lg:py-0">

          {/* Background Elements */}
          <div className="absolute top-0 right-0 -z-10 opacity-20 transform translate-x-1/3 -translate-y-1/3 pointer-events-none">
            <div className="w-[600px] h-[600px] lg:w-[800px] lg:h-[800px] bg-primary/30 rounded-full blur-[100px] lg:blur-[120px]"></div>
          </div>

          <div className="container max-w-[1400px] mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Image Source (Right on Desktop, Top on Mobile) */}
            <div className="relative flex justify-center lg:justify-end items-center order-1 lg:order-2 mb-8 lg:mb-0">
              <div className="relative w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] md:w-[450px] md:h-[450px] lg:w-[500px] lg:h-[500px] group">
                {/* Decorative Circle Behind */}
                <div className="absolute inset-3 lg:inset-4 rounded-full border border-primary/20 scale-105 group-hover:scale-110 transition-transform duration-700"></div>
                <div className="absolute inset-0 rounded-full border border-white/5 opacity-50"></div>

                {/* Main Image Container */}
                <div className="absolute inset-0 rounded-full overflow-hidden bg-zinc-900 border-4 lg:border-8 border-background shadow-2xl z-10">
                  {profile?.profileImageUrl ? (
                    <img
                      src={profile.profileImageUrl}
                      alt="Erick Villon"
                      className="w-full h-full object-cover grayscale-0 group-hover:grayscale transition-all duration-700 scale-100 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-800 animate-pulse"></div>
                  )}
                </div>

                {/* Floating Badge */}
                <div className="absolute top-6 -right-2 lg:top-10 lg:-right-4 z-20 bg-card border border-border px-4 py-2 lg:px-6 lg:py-4 shadow-xl animate-bounce-slow">
                  <span className="block text-2xl lg:text-4xl font-black text-primary">3+</span>
                  <span className="text-[10px] lg:text-xs font-bold tracking-widest uppercase text-muted-foreground">Years Exp.</span>
                </div>
              </div>
            </div>

            {/* Typography & Actions (Left on Desktop, Bottom on Mobile) */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-6 lg:gap-8 z-10 order-2 lg:order-1 animate-in fade-in slide-in-from-left-8 duration-700">

              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="text-[10px] font-mono font-bold tracking-widest text-primary uppercase">Available for work</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter leading-[0.9] text-foreground">
                BRING YOUR <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-foreground to-foreground/50">
                  IDEAS
                </span> TO <br />
                <span className="underline decoration-primary decoration-4 lg:decoration-[6px] underline-offset-4 lg:underline-offset-8">LIFE.</span>
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground/80 max-w-lg leading-relaxed font-light">
                <strong className="text-foreground">Full Stack Developer & IoT Engineer.</strong>
                Crafting robust architectural solutions and immersive digital experiences where code meets reality.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto pt-2">
                <Link
                  href="#contact"
                  className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground font-bold text-lg tracking-wide hover:brightness-110 shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2 rounded-none"
                >
                  CONTACT ME <span className="font-mono">{">"}</span>
                </Link>
                <a
                  href={profile?.cvUrl || "#"}
                  target="_blank"
                  className="w-full sm:w-auto px-8 py-4 border border-input bg-background/50 hover:bg-accent hover:text-accent-foreground font-bold text-lg tracking-wide transition-all active:scale-95 flex items-center justify-center gap-2 rounded-none"
                >
                  DOWNLOAD CV <Download className="w-5 h-5" />
                </a>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3 lg:gap-4 mt-4 w-full">
                <a
                  href={profile?.socialLinks?.github || "#"}
                  target="_blank"
                  className="flex items-center gap-2 px-4 lg:px-6 py-3 bg-muted hover:bg-primary/10 hover:text-primary transition-all duration-300 rounded-none border border-transparent hover:border-primary/50 text-xs lg:text-sm font-bold tracking-wider"
                >
                  <Github className="w-4 h-4 lg:w-5 lg:h-5" />
                  GITHUB
                </a>
                <a
                  href={profile?.socialLinks?.linkedin || "#"}
                  target="_blank"
                  className="flex items-center gap-2 px-4 lg:px-6 py-3 bg-muted hover:bg-primary/10 hover:text-primary transition-all duration-300 rounded-none border border-transparent hover:border-primary/50 text-xs lg:text-sm font-bold tracking-wider"
                >
                  <Linkedin className="w-4 h-4 lg:w-5 lg:h-5" />
                  LINKEDIN
                </a>
                <a
                  href={`mailto:${profile?.socialLinks?.email || "admin@erickvillon.dev"}`}
                  className="flex items-center gap-2 px-4 lg:px-6 py-3 bg-muted hover:bg-primary/10 hover:text-primary transition-all duration-300 rounded-none border border-transparent hover:border-primary/50 text-xs lg:text-sm font-bold tracking-wider"
                >
                  <Mail className="w-4 h-4 lg:w-5 lg:h-5" />
                  EMAIL
                </a>

                <div className="hidden sm:flex items-center gap-2 ml-auto text-xs font-mono text-muted-foreground opacity-60">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  <span>Responsive & Live</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        <section id="skills" className="py-8 relative overflow-hidden">
          <div className="container max-w-[1400px] mx-auto px-6 md:px-12">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent opacity-30 mb-8"></div>
          </div>
          <SkillsSection />
        </section>

        {/* Projects Layout with Sidebar Filter? No, sticking to top filter for cleaner look but expanding width */}
        <section id="projects" className="py-12 bg-muted/5 relative">
          <div className="container-fluid max-w-[1600px] mx-auto px-6 md:px-12">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent opacity-50 mb-12"></div>
          </div>
          <div className="container-fluid max-w-[1600px] mx-auto px-6 md:px-12">

            <div className="flex flex-col md:flex-row gap-8 mb-12 items-end justify-between">
              <div>
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">Recent Work</h2>
                <p className="text-muted-foreground text-base max-w-xl">
                  Each project is a unique challenge solved with elegance and clean code.
                </p>
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search by technology, name..."
                    className="w-full h-11 pl-10 pr-4 rounded-full border bg-background shadow-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex border rounded-full p-1 bg-background shadow-sm">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${viewMode === 'grid' ? 'bg-zinc-900 text-white shadow-md' : 'text-muted-foreground hover:bg-muted'}`}
                  >
                    Grid
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-zinc-900 text-white shadow-md' : 'text-muted-foreground hover:bg-muted'}`}
                  >
                    List
                  </button>
                </div>
              </div>
            </div>

            <div className={viewMode === 'grid' ? "grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3" : "flex flex-col gap-6"}>
              <AnimatePresence>
                {filteredProjects.map((project, index) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    key={project._id}
                  >
                    <ProjectCard
                      project={project}
                      index={index}
                      viewMode={viewMode}
                      onOpenPreview={(p) => setSelectedProject(p)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredProjects.length === 0 && (
                <div className="col-span-full py-40 text-center border-2 border-dashed border-muted rounded-[2rem]">
                  <Layers className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-20" />
                  <p className="text-muted-foreground text-xl">No results found for your search.</p>
                </div>
              )}
            </div>

          </div>
        </section>

        <section id="contact" className="py-20">
          <div className="container max-w-[1400px] mx-auto px-6 md:px-12">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent opacity-50 mb-20"></div>
          </div>
          <ContactSection />
        </section>
      </main>

      {/* Project Preview Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedProject(null)}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-card border rounded-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row"
            >
              <button
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors backdrop-blur-md"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left: Image */}
              <div className="w-full md:w-1/2 bg-zinc-900 h-64 md:h-auto relative overflow-hidden group">
                {selectedProject.imageUrl ? (
                  <img src={selectedProject.imageUrl} alt={selectedProject.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-700">
                    <Layers className="w-20 h-20" />
                  </div>
                )}
                <div className="absolute bottom-0 left-0 p-6 bg-gradient-to-t from-black/80 to-transparent w-full">
                  <span className="text-white font-bold text-xl">{selectedProject.title}</span>
                </div>
              </div>

              {/* Right: Info */}
              <div className="flex-1 p-8 flex flex-col overflow-y-auto">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-widest">
                      {selectedProject.category || "Project"}
                    </span>
                    {selectedProject.year && <span className="text-xs text-muted-foreground">{selectedProject.year}</span>}
                  </div>
                  <h2 className="text-3xl font-bold mb-4 leading-tight">{selectedProject.title}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedProject.description}
                  </p>
                </div>

                <div className="mb-8">
                  <h4 className="text-sm font-bold uppercase text-muted-foreground mb-3 tracking-wider">Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technologies?.map(t => (
                      <span key={t} className="px-3 py-1 bg-muted rounded-md text-sm font-medium border border-transparent hover:border-border transition-colors cursor-default">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-4">
                  <Link
                    href={`/projects/${selectedProject._id}`}
                    className="col-span-1 h-12 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity"
                  >
                    View Full <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => {/* Demo link logic if available */ }}
                    className="col-span-1 h-12 flex items-center justify-center gap-2 rounded-xl border hover:bg-muted font-bold transition-colors"
                  >
                    Live Demo <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="py-8 border-t bg-muted/30">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-bold tracking-tight">Erick Villon</span>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Erick Villon. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href={profile?.socialLinks?.github || "#"} className="text-muted-foreground hover:text-foreground transition-colors"><Github className="w-5 h-5" /></a>
            <a href={profile?.socialLinks?.linkedin || "#"} className="text-muted-foreground hover:text-foreground transition-colors"><Linkedin className="w-5 h-5" /></a>
            <a href={`mailto:${profile?.socialLinks?.email || ""}`} className="text-muted-foreground hover:text-foreground transition-colors"><Mail className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ProjectCard({ project, index, viewMode, onOpenPreview }) {
  if (viewMode === 'list') {
    return (
      <div className="group flex flex-col md:flex-row gap-6 p-4 rounded-[2rem] border bg-card hover:border-primary/50 transition-all hover:shadow-lg items-center">
        <div className="w-full md:w-80 h-56 rounded-[1.5rem] overflow-hidden bg-muted relative shrink-0">
          {project.imageUrl ? (
            <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-900">
              <Layers className="w-10 h-10 text-zinc-700" />
            </div>
          )}
        </div>
        <div className="flex-1 py-2 flex flex-col self-stretch">
          <div className="flex justify-between items-start mb-2">
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-secondary rounded-full text-xs font-semibold">{project.category || "Project"}</span>
            </div>
            <span className="text-sm text-muted-foreground tabular-nums">{project.year || "2024"}</span>
          </div>
          <h3 className="text-2xl font-bold mb-3 group-hover:text-blue-500 transition-colors">{project.title}</h3>
          <p className="text-muted-foreground leading-relaxed line-clamp-2 mb-6 max-w-2xl">{project.description}</p>

          <div className="mt-auto flex gap-4">
            <button
              onClick={() => onOpenPreview(project)}
              className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary/80 font-medium text-sm transition-colors flex items-center gap-2"
            >
              <Eye className="w-4 h-4" /> Quick View
            </button>
            <Link
              href={`/projects/${project._id}`}
              className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 font-medium text-sm transition-opacity flex items-center gap-2"
            >
              View Project <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="group h-full flex flex-col rounded-[2rem] overflow-hidden bg-card border hover:border-primary/20 transition-all hover:shadow-2xl hover:shadow-blue-500/10">
      {/* Image Area */}
      <div className="relative h-60 overflow-hidden bg-zinc-900 cursor-pointer" onClick={() => onOpenPreview(project)}>
        {project.imageUrl ? (
          <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Layers className="w-16 h-16 text-zinc-800" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>

        <div className="absolute top-4 right-4">
          <span className="px-4 py-2 bg-black/50 backdrop-blur-md border border-white/10 rounded-full text-xs font-bold text-white">
            {project.category}
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-500 transition-colors line-clamp-1">
          {project.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {project.technologies?.slice(0, 3).map(t => (
            <span key={t} className="px-2 py-0.5 bg-secondary/50 rounded-md text-[10px] font-semibold text-foreground/80">
              {t}
            </span>
          ))}
          {project.technologies?.length > 3 && (
            <span className="px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">+{project.technologies.length - 3}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-auto grid grid-cols-2 gap-3">
          <button
            onClick={() => onOpenPreview(project)}
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-muted hover:bg-muted/80 font-semibold text-sm transition-colors"
          >
            <Eye className="w-4 h-4" /> Preview
          </button>
          <Link
            href={`/projects/${project._id}`}
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-foreground text-background hover:bg-foreground/90 font-bold text-sm transition-colors"
          >
            View Full
          </Link>
        </div>
      </div>
    </div>
  );
}
