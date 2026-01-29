"use client";

export default function StatsSection() {
    return (
        <section className="border-y bg-muted/40 py-12">
            <div className="container flex flex-wrap justify-center gap-12 md:gap-24 text-center">
                <div className="space-y-2">
                    <h3 className="text-4xl font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">3+</h3>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Años de experiencia</p>
                </div>
                <div className="space-y-2">
                    <h3 className="text-4xl font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">15+</h3>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Proyectos completados</p>
                </div>
                <div className="space-y-2">
                    <h3 className="text-4xl font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">10+</h3>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tecnologías dominadas</p>
                </div>
            </div>
        </section>
    );
}
