"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Server, Database, Code, Cpu, Terminal, Layers, Globe, Github, Calendar, Tag, Maximize2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function ProjectDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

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

    const getFullUrl = (path) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        return `${apiUrl}${path.startsWith('/') ? '' : '/'}${path}`;
    };

    const allImages = [project.imageUrl, ...(project.gallery || [])].filter(Boolean).map(getFullUrl);
    const activeImage = selectedImage || allImages[0];
    const activeIndex = allImages.indexOf(activeImage);

    const nextImage = () => {
        const newIndex = activeIndex < allImages.length - 1 ? activeIndex + 1 : 0;
        setSelectedImage(allImages[newIndex]);
    };

    const prevImage = () => {
        const newIndex = activeIndex > 0 ? activeIndex - 1 : allImages.length - 1;
        setSelectedImage(allImages[newIndex]);
    };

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
                <div className="relative h-[60vh] lg:h-screen lg:sticky lg:top-0 overflow-hidden bg-black flex flex-col">
                    {activeImage ? (
                        <>
                            {/* Blurred Background */}
                            <div 
                                className="absolute inset-0 bg-cover bg-center opacity-30 blur-2xl transform scale-110"
                                style={{ backgroundImage: `url(${activeImage})` }}
                            />
                            
                            {/* Main Contain Image */}
                            <div className="relative flex-1 flex items-center justify-center p-4 lg:p-12 z-10 min-h-0 w-full group">
                                <motion.img
                                    key={activeImage}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                    src={activeImage}
                                    alt={project.title}
                                    className="max-w-full max-h-full object-contain drop-shadow-2xl"
                                />

                                {/* Carousel Controls - always visible */}
                                {allImages.length > 1 && (
                                    <>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                            className="absolute left-2 lg:left-4 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/10 rounded-full text-white transition-all transform hover:scale-110 z-20"
                                            aria-label="Anterior"
                                        >
                                            <ChevronLeft className="w-5 h-5 lg:w-6 lg:h-6" />
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                            className="absolute right-2 lg:right-4 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/10 rounded-full text-white transition-all transform hover:scale-110 z-20"
                                            aria-label="Siguiente"
                                        >
                                            <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6" />
                                        </button>
                                    </>
                                )}
                                
                                {/* Image counter */}
                                {allImages.length > 1 && (
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-white text-xs font-mono z-20">
                                        {activeIndex + 1} / {allImages.length}
                                    </div>
                                )}
                                
                                {/* Expand Button */}
                                <button 
                                    onClick={() => setIsLightboxOpen(true)}
                                    className="absolute top-4 right-4 p-2.5 bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/10 rounded-full text-white transition-all transform hover:scale-105 z-20"
                                    aria-label="Ver imagen completa"
                                >
                                    <Maximize2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Thumbnails Row - clean dark strip */}
                            {allImages.length > 1 && (
                                <div 
                                    className="h-24 bg-black/70 backdrop-blur-xl border-t border-white/10 px-4 flex gap-3 overflow-x-auto items-center z-10 shrink-0"
                                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                >
                                    {allImages.map((img, idx) => (
                                        <button 
                                            key={idx}
                                            onClick={() => setSelectedImage(img)}
                                            className={`relative shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                                                activeImage === img 
                                                    ? 'border-primary opacity-100 scale-110 shadow-lg shadow-primary/30' 
                                                    : 'border-white/20 opacity-50 hover:opacity-80 hover:border-white/50'
                                            }`}
                                        >
                                            <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
                            <Layers className="w-24 h-24 opacity-20 text-white" />
                        </div>
                    )}
                    
                    {/* Gradient only on right edge for desktop blend — does NOT overlap thumbnails */}
                    <div className="absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent pointer-events-none z-20 hidden lg:block"></div>

                    {/* Overlay Content for Mobile/Tablet */}
                    <div className="absolute bottom-36 left-0 p-8 lg:hidden text-white z-30 pointer-events-none">
                        <h1 className="text-3xl font-bold mb-2 drop-shadow-lg">{project.title}</h1>
                        <p className="opacity-90 line-clamp-2 drop-shadow-md">{project.description}</p>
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

            {/* Lightbox / Fullscreen Viewer */}
            <AnimatePresence>
                {isLightboxOpen && activeImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-lg flex items-center justify-center p-4 lg:p-8"
                    >
                        <button 
                            onClick={() => setIsLightboxOpen(false)}
                            className="absolute top-6 right-6 lg:top-10 lg:right-10 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <motion.img
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            src={activeImage}
                            alt="Vista Completa"
                            className="max-w-full max-h-full object-contain drop-shadow-2xl"
                        />

                        {/* Fullscreen Carousel Controls */}
                        {allImages.length > 1 && (
                            <>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                    className="absolute left-4 lg:left-10 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all z-50"
                                >
                                    <ChevronLeft className="w-8 h-8" />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                    className="absolute right-4 lg:right-10 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all z-50"
                                >
                                    <ChevronRight className="w-8 h-8" />
                                </button>
                            </>
                        )}
                        
                        {/* Thumbnails Modal Footer */}
                        {allImages.length > 1 && (
                            <div 
                                className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 max-w-[90vw] overflow-x-auto p-4 bg-black/50 border border-white/10 rounded-2xl backdrop-blur-md"
                                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                            >
                                {allImages.map((img, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => setSelectedImage(img)}
                                        className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border transition-all ${
                                            activeImage === img ? 'border-primary opacity-100 scale-105' : 'border-transparent opacity-50 hover:opacity-100'
                                        }`}
                                    >
                                        <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
