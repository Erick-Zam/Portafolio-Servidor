"use client";
import { Code, Server, Database, Terminal, Cpu, Sparkles, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { getTechIcon } from "./TechIcons";
import { motion, AnimatePresence } from "framer-motion";
import axios from 'axios';

export default function SkillsSection() {
    const [technologies, setTechnologies] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const initialMetrics = [
        { name: "React", category: "Frontend", icon: "React" },
        { name: "Next.js", category: "Frontend", icon: "Nextjs" },
        { name: "TypeScript", category: "Frontend", icon: "TypeScript" },
        { name: "Tailwind CSS", category: "Frontend", icon: "TailwindCSS" },
        { name: "Node.js", category: "Backend", icon: "Nodejs" },
        { name: "NestJS", category: "Backend", icon: "NestJS" },
        { name: "PostgreSQL", category: "Data & Persistence", icon: "PostgreSQL" },
        { name: "Docker", category: "DevOps & Tools", icon: "Docker" }
    ];

    const categories = [
        { id: "Frontend", label: "Frontend", icon: Code, color: "text-emerald-500" },
        { id: "Backend", label: "Backend", icon: Server, color: "text-blue-500" },
        { id: "Data & Persistence", label: "Database", icon: Database, color: "text-orange-500" },
        { id: "DevOps & Tools", label: "DevOps", icon: Terminal, color: "text-purple-500" },
        { id: "IoT", label: "IoT & Hardware", icon: Cpu, color: "text-red-500" }
    ];

    useEffect(() => {
        const fetchAndPopulate = async () => {
            try {
                const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                const res = await axios.get(`${API_URL}/technologies`);
                if (res.data.length > 0) {
                    setTechnologies(res.data);
                } else {
                    setTechnologies(initialMetrics);
                }
            } catch (err) {
                console.error("Failed to fetch skills", err);
                setTechnologies(initialMetrics);
            }
        };
        fetchAndPopulate();
    }, []);

    const paginate = (newDirection) => {
        setDirection(newDirection);
        setCurrentIndex((prevIndex) => (prevIndex + newDirection + categories.length) % categories.length);
    };

    useEffect(() => {
        if (isPaused) return;
        const interval = setInterval(() => {
            paginate(1);
        }, 5000);
        return () => clearInterval(interval);
    }, [isPaused, currentIndex]);

    const activeCat = categories[currentIndex];

    // Memoize filtering to optimize performance
    const filteredTechs = useMemo(() => {
        return technologies.filter(t => t.category === activeCat.id || (activeCat.id === "Backend" && t.category === "Backend Architecture"));
    }, [technologies, activeCat.id]);

    const variants = {
        enter: (direction) => ({
            x: direction > 0 ? 500 : -500,
            opacity: 0,
            scale: 0.9
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
            scale: 1
        },
        exit: (direction) => ({
            zIndex: 0,
            x: direction < 0 ? 500 : -500,
            opacity: 0,
            scale: 0.9
        })
    };

    return (
        <div
            className="pb-8 relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] -z-10"></div>

            <div className="container max-w-[1400px] mx-auto px-6 md:px-12 relative">

                <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8">
                    <div className="max-w-xl">
                        <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[9px] font-mono font-bold uppercase tracking-widest mb-3">
                            <Sparkles className="w-2.5 h-2.5" /> Technical Proficiency
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase mb-2">My <span className="text-primary">Ecosystem.</span></h2>
                        <p className="text-muted-foreground text-base font-light leading-relaxed">
                            Continuous exploration of tools for high-performance solutions.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={() => paginate(-1)} className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={() => paginate(1)} className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="relative">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={currentIndex}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                                x: { type: "spring", stiffness: 300, damping: 30 },
                                opacity: { duration: 0.3 }
                            }}
                            className="w-full"
                        >
                            {/* Unified View: Title + Grid */}
                            <div className="bg-card/30 border border-border/50 p-6 md:p-8 relative overflow-hidden">
                                {/* Large background watermark */}
                                <div className="absolute -top-10 -right-10 opacity-5 -z-10">
                                    <activeCat.icon className="w-64 h-64" />
                                </div>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className={`p-3 rounded-none bg-primary/10 border border-primary/20 ${activeCat.color}`}>
                                        <activeCat.icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{activeCat.label}</h3>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                                    {filteredTechs.length > 0 ? (
                                        filteredTechs.map((tech, idx) => {
                                            const isImage = tech.icon && (tech.icon.startsWith('/uploads') || tech.icon.startsWith('http'));
                                            const Icon = !isImage ? getTechIcon(tech.icon || tech.name) : null;
                                            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

                                            return (
                                                <motion.div
                                                    key={tech._id || tech.name}
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="flex flex-col items-center justify-center gap-3 p-4 bg-background/50 border border-border/50 hover:border-primary transition-all group"
                                                >
                                                    <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center filter grayscale group-hover:grayscale-0 transition-all">
                                                        {isImage ? (
                                                            <img
                                                                src={tech.icon.startsWith('/') ? `${API_URL}${tech.icon}` : tech.icon}
                                                                alt={tech.name}
                                                                loading="lazy"
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : (
                                                            <Icon className="w-full h-full text-muted-foreground group-hover:text-primary" />
                                                        )}
                                                    </div>
                                                    <span className="font-bold text-[9px] tracking-widest uppercase text-muted-foreground group-hover:text-primary text-center leading-tight">
                                                        {tech.name}
                                                    </span>
                                                </motion.div>
                                            );
                                        })
                                    ) : (
                                        <div className="col-span-full py-20 flex flex-col items-center opacity-20">
                                            <Layers className="w-12 h-12 mb-4" />
                                            <p className="font-mono text-sm uppercase">Empty Stack</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Navigation Dots */}
                <div className="mt-8 flex justify-center gap-4">
                    {categories.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => {
                                setDirection(idx > currentIndex ? 1 : -1);
                                setCurrentIndex(idx);
                            }}
                            className={`h-1 transition-all duration-500 rounded-none ${currentIndex === idx ? "w-16 bg-primary" : "w-4 bg-border"}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
