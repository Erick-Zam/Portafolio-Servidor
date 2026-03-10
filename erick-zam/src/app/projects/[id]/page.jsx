"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Server, Database, Code, Cpu, Terminal, Layers, Globe, Github, Calendar, Tag } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProjectDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            axios.get(`${apiUrl}/projects/${id}`)
                .then(res => {
                    setProject(res.data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [id]);

    if (loading) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 border-t-2 border-primary rounded-full animate-spin"></div></div>;
    if (!project) return null;

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Navigation Overlay */}
            <nav className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center pointer-events-none">
                <button
                    onClick={() => router.back()}
                    className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-md border rounded-full shadow-sm hover:bg-muted transition-colors text-sm font-medium"
                >
                    <ArrowLeft className="w-4 h-4" /> Volver
                </button>
            </nav>

            <div className="grid lg:grid-cols-[45%_55%] min-h-screen">
                {/* Left Panel - Visual & Quick Stats (Sticky) */}
                <div className="relative h-[50vh] lg:h-screen lg:sticky lg:top-0 overflow-hidden bg-muted">
                    {project.imageUrl ? (
                        <img
                            src={project.imageUrl}
                            alt={project.title}
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
                            <Layers className="w-24 h-24 opacity-20 text-white" />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-background/10"></div>

                    {/* Overlay Content for Mobile/Tablet */}
                    <div className="absolute bottom-0 left-0 p-8 lg:hidden text-white">
                        <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
                        <p className="opacity-80 line-clamp-2">{project.description}</p>
                    </div>
                </div>

                {/* Right Panel - Scrollable Details */}
                <div className="p-8 lg:p-20 flex flex-col gap-16 overflow-y-auto">

                    {/* Header (Desktop only) */}
                    <div className="hidden lg:block space-y-6 pt-10">
                        <div className="flex items-center gap-3">
                            {project.category && (
                                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                                    {project.category}
                                </span>
                            )}
                            {project.year && (
                                <span className="flex items-center gap-1 text-muted-foreground text-sm">
                                    <Calendar className="w-3 h-3" /> {project.year}
                                </span>
                            )}
                        </div>
                        <h1 className="text-5xl font-black tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">
                            {project.title}
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed">
                            {project.description}
                        </p>

                        <div className="flex flex-wrap gap-3">
                            {project.demoUrl && (
                                <a 
                                    href={project.demoUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                                >
                                    Ver Demo <Globe className="w-4 h-4" />
                                </a>
                            )}
                            {project.repoUrl && (
                                <a 
                                    href={project.repoUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-6 py-2.5 border bg-background hover:bg-muted rounded-lg font-medium transition-colors flex items-center gap-2"
                                >
                                    Código <Github className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Tech Stack - Bento Style */}
                    <section>
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-muted-foreground text-xs">
                            <Tag className="w-4 h-4" /> Tecnologías
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {project.technologies?.map(tech => (
                                <span key={tech} className="px-4 py-2 bg-muted/50 border rounded-lg text-sm font-medium hover:bg-muted transition-colors cursor-default">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Features Grid */}
                    {project.features && project.features.length > 0 && (
                        <section>
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-muted-foreground text-xs">
                                <Code className="w-4 h-4" /> Funcionalidades
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {project.features.map((feature, i) => (
                                    <div key={i} className="p-5 rounded-2xl bg-card border shadow-sm hover:shadow-md transition-shadow">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mb-3"></div>
                                        {typeof feature === 'object' ? (
                                            <>
                                                <h4 className="font-bold text-sm mb-1">{feature.title}</h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                                            </>
                                        ) : (
                                            <p className="text-sm font-medium leading-relaxed">{feature}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Architecture / Deep Dive */}
                    {project.architecture && (
                        <section className="space-y-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-muted-foreground text-xs">
                                <Server className="w-4 h-4" /> Arquitectura
                            </h3>

                            {/* Render Object Entries nicely */}
                            <div className="space-y-4">
                                {Object.entries(project.architecture).map(([key, value]) => {
                                    if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
                                        return (
                                            <div key={key} className="border-l-2 border-primary/20 pl-6 py-2">
                                                <h4 className="text-lg font-semibold capitalize mb-2">{key}</h4>
                                                {value.description && <p className="text-muted-foreground text-sm mb-3">{value.description}</p>}
                                                {value.technologies && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {value.technologies.map(t => (
                                                            <span key={t} className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{t}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    } else if (typeof value === 'string') {
                                        return (
                                            <div key={key} className="border-l-2 border-primary/20 pl-6 py-2">
                                                <h4 className="text-lg font-semibold capitalize mb-2">{key}</h4>
                                                <p className="text-muted-foreground text-sm mb-3">{value}</p>
                                            </div>
                                        )
                                    }
                                    return null;
                                })}
                            </div>

                            {/* Specialized Component Lists (like IoT) */}
                            {project.architecture.components && Array.isArray(project.architecture.components) && (
                                <div className="grid gap-4 mt-4">
                                    {project.architecture.components.map((comp, idx) => (
                                        <div key={idx} className="flex gap-4 items-start p-4 rounded-xl bg-muted/30 border border-dashed">
                                            <div className="mt-1 p-2 bg-background rounded-md shadow-sm">
                                                <Cpu className="w-4 h-4 text-primary" />
                                            </div>
                                            <div>
                                                <h5 className="font-bold text-sm">{comp.name}</h5>
                                                <p className="text-xs text-muted-foreground mt-1">{comp.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* Directory Structure */}
                    {project.directoryStructure && (
                        <section className="space-y-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-muted-foreground text-xs">
                                <Terminal className="w-4 h-4" /> Estructura de Directorios
                            </h3>
                            <div className="bg-[#1e1e1e] rounded-xl border border-white/10 p-5 overflow-x-auto">
                                <pre className="text-[13px] leading-relaxed font-mono text-gray-300">
                                    <code>{project.directoryStructure}</code>
                                </pre>
                            </div>
                        </section>
                    )}

                    {/* Database Schema */}
                    {project.databaseSchema && (
                        <section>
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-muted-foreground text-xs">
                                <Database className="w-4 h-4" /> Datos
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {Object.keys(project.databaseSchema).map((table, i) => (
                                    <div key={i} className="flex items-center gap-2 p-3 rounded-lg border bg-background/50">
                                        <Database className="w-3 h-3 text-muted-foreground" />
                                        <span className="text-xs font-mono font-medium">{table}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="h-20"></div> {/* Spacer */}
                </div>
            </div>
        </div>
    );
}
