"use client";
import { useState } from "react";
import axios from "axios";
import { Mail, Send, CheckCircle, AlertCircle, Github, Linkedin, Twitter } from "lucide-react";
import Swal from 'sweetalert2';

export default function ContactSection() {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [status, setStatus] = useState("idle"); // idle, loading, success, error

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus("loading");
        try {
            await axios.post("http://localhost:3001/messages", formData);
            setStatus("success");

            Swal.fire({
                icon: 'success',
                title: '¡Mensaje Enviado!',
                text: 'Gracias por ponerte en contacto. Te responderé lo antes posible.',
                background: '#09090b',
                color: '#fff',
                confirmButtonColor: '#3b82f6',
                timer: 3000
            });

            setFormData({ name: "", email: "", message: "" });
            setStatus("idle"); // Reset status to allow new messages
        } catch (err) {
            console.error(err);
            setStatus("error");
            Swal.fire({
                icon: 'error',
                title: 'Error al enviar',
                text: 'Hubo un problema al enviar tu mensaje. Por favor, intenta de nuevo.',
                background: '#09090b',
                color: '#fff'
            });
        }
    };

    return (
        <section id="contact" className="container py-24 px-6 md:px-12">
            <div className="grid lg:grid-cols-5 gap-16 items-start max-w-[1200px] mx-auto">
                <div className="lg:col-span-2">
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6 uppercase">Let's <br /><span className="text-primary underline decoration-4 underline-offset-8">Talk.</span></h2>
                    <p className="text-muted-foreground text-lg mb-10 leading-relaxed font-light">
                        Have a project in mind or just want to say hi? Feel free to reach out and I'll get back to you as soon as possible.
                    </p>
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-4 group">
                            <div className="w-12 h-12 bg-muted flex items-center justify-center border border-transparent group-hover:border-primary/50 group-hover:bg-primary/5 transition-all">
                                <Mail className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            <div>
                                <p className="text-xs font-mono uppercase text-muted-foreground/60">Email me at</p>
                                <p className="font-bold">admin@erickvillon.dev</p>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-6">
                            <a href="https://github.com/erick-zam" target="_blank" className="w-10 h-10 flex items-center justify-center bg-muted hover:bg-primary/20 hover:text-primary transition-all rounded-none border border-transparent hover:border-primary/50">
                                <Github className="h-5 w-5" />
                            </a>
                            <a href="https://linkedin.com/in/erickvillon" target="_blank" className="w-10 h-10 flex items-center justify-center bg-muted hover:bg-primary/20 hover:text-primary transition-all rounded-none border border-transparent hover:border-primary/50">
                                <Linkedin className="h-5 w-5" />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 bg-card border border-border/50 p-8 md:p-12 shadow-2xl relative overflow-hidden">
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16"></div>

                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">Name</label>
                                <input
                                    type="text"
                                    className="w-full p-4 border border-border bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all rounded-none"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">Email</label>
                                <input
                                    type="email"
                                    className="w-full p-4 border border-border bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all rounded-none"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">Message</label>
                            <textarea
                                className="w-full p-4 border border-border bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all rounded-none h-40 resize-none"
                                placeholder="Your message here..."
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                required
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={status === "loading" || status === "success"}
                            className="w-full bg-primary text-primary-foreground p-5 font-bold tracking-widest uppercase hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100"
                        >
                            {status === "loading" ? (
                                <>Sending...</>
                            ) : status === "success" ? (
                                <><CheckCircle className="w-5 h-5" /> Message Sent</>
                            ) : (
                                <><Send className="w-5 h-5" /> Send Message</>
                            )}
                        </button>

                        {status === "error" && (
                            <p className="text-red-500 text-sm flex items-center gap-2 font-mono">
                                <AlertCircle className="w-4 h-4" /> Failed to send message.
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </section>
    );
}
