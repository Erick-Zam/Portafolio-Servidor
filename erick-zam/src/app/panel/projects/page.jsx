"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from 'js-cookie';
import { Plus, Trash2, Edit2, X, Upload, Save, Eye, Layers, Cpu } from "lucide-react";
import Swal from 'sweetalert2';

export default function ProjectsPanel() {
    const [projects, setProjects] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [availableTechnologies, setAvailableTechnologies] = useState([]);
    const [selectedTechnologies, setSelectedTechnologies] = useState([]);
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);

    const initialFormState = {
        title: "",
        description: "",
        category: "Web Development",
        year: new Date().getFullYear().toString(),
        technologies: [],
        image: null,
        gallery: [],
        features: [],
        repoUrl: "",
        demoUrl: "",
        directoryStructure: "",
        setupInstructions: [],
        hardware: { microcontroller: "", sensors: "", connectivity: "" }
    };

    const [formData, setFormData] = useState(initialFormState);
    const [featuresList, setFeaturesList] = useState([]);
    const [architectureList, setArchitectureList] = useState([{ key: "", value: "" }]);
    const [setupList, setSetupList] = useState([]);

    const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/projects` : "http://localhost:3001/projects";

    useEffect(() => {
        fetchProjects();
        fetchTechnologies();
    }, []);

    const fetchTechnologies = async () => {
        try {
            const URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/technologies` : "http://localhost:3001/technologies";
            const res = await axios.get(URL);
            setAvailableTechnologies(res.data);
        } catch (error) {
            console.error("Error fetching technologies", error);
        }
    };

    useEffect(() => {
        if (!searchTerm) {
            setFilteredProjects(projects);
        } else {
            const lowerString = searchTerm.toLowerCase();
            const filtered = projects.filter(p =>
                p.title.toLowerCase().includes(lowerString) ||
                p.category?.toLowerCase().includes(lowerString) ||
                p.description?.toLowerCase().includes(lowerString)
            );
            setFilteredProjects(filtered);
        }
    }, [searchTerm, projects]);

    const fetchProjects = async () => {
        try {
            const token = Cookies.get('token');
            const res = await axios.get(API_URL, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProjects(res.data);
            setFilteredProjects(res.data);
        } catch (error) {
            console.error("Error fetching projects", error);
        }
    };

    const handleEdit = (project) => {
        setIsEditing(true);
        setIsFormVisible(true);
        setEditId(project._id);

        // Parse architecture object into dynamic key-value list
        const archEntries = project.architecture && typeof project.architecture === 'object'
            ? Object.entries(project.architecture).map(([key, value]) => ({ key, value: typeof value === 'string' ? value : JSON.stringify(value) }))
            : [{ key: "", value: "" }];

        const setup = Array.isArray(project.setupInstructions)
            ? project.setupInstructions
            : (project.setupInstructions ? [project.setupInstructions] : []);

        setFormData({
            title: project.title || "",
            description: project.description || "",
            category: project.category || "Web Development",
            year: project.year || new Date().getFullYear().toString(),
            technologies: project.technologies || [],
            image: null,
            gallery: project.gallery || [],
            features: project.features || [],
            repoUrl: project.repoUrl || "",
            demoUrl: project.demoUrl || "",
            directoryStructure: project.directoryStructure || "",
            setupInstructions: setup,
            hardware: {
                microcontroller: project.hardware?.microcontroller || "",
                sensors: Array.isArray(project.hardware?.sensors) ? project.hardware.sensors.join(", ") : (project.hardware?.sensors || ""),
                connectivity: project.hardware?.connectivity || ""
            }
        });

        setFeaturesList(project.features || []);
        setArchitectureList(archEntries.length ? archEntries : [{ key: "", value: "" }]);
        setSetupList(setup);
        setSelectedTechnologies(project.technologies || []);
        setPreviewImage(project.imageUrl);
        setGalleryPreviews(project.gallery || []);
        setGalleryFiles([]);

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFeatureAdd = () => {
        setFeaturesList([...featuresList, { title: "", description: "" }]);
    };

    const handleFeatureChange = (index, field, value) => {
        const newFeatures = [...featuresList];
        newFeatures[index][field] = value;
        setFeaturesList(newFeatures);
    };

    const handleFeatureRemove = (index) => {
        setFeaturesList(featuresList.filter((_, i) => i !== index));
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditId(null);
        setFormData(initialFormState);
        setFeaturesList([]);
        setArchitectureList([{ key: "", value: "" }]);
        setSetupList([]);
        setSelectedTechnologies([]);
        setPreviewImage(null);
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setIsFormVisible(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Build architecture object from dynamic key-value list
        const architectureObj = {};
        architectureList.forEach(({ key, value }) => {
            if (key.trim()) architectureObj[key.trim()] = value;
        });

        const data = new FormData();
        data.append("title", formData.title);
        data.append("description", formData.description);
        data.append("category", formData.category);
        data.append("year", formData.year);
        data.append("repoUrl", formData.repoUrl || "");
        data.append("demoUrl", formData.demoUrl || "");
        data.append("directoryStructure", formData.directoryStructure || "");
        data.append("architecture", JSON.stringify(architectureObj));

        selectedTechnologies.forEach(t => data.append("technologies[]", t));
        setupList.filter(s => s.trim()).forEach(s => data.append("setupInstructions[]", s));

        data.append("hardware[microcontroller]", formData.hardware.microcontroller);
        data.append("hardware[connectivity]", formData.hardware.connectivity);
        const sensorsArray = formData.hardware.sensors.split(",").map(s => s.trim()).filter(s => s);
        sensorsArray.forEach(s => data.append("hardware[sensors][]", s));

        data.append("features", JSON.stringify(featuresList));

        if (formData.image) {
            data.append("image", formData.image);
        }

        galleryFiles.forEach(file => {
            data.append("gallery", file);
        });

        try {
            const token = Cookies.get('token');
            const headers = {
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${token}`
            };

            if (isEditing) {
                await axios.patch(`${API_URL}/${editId}`, data, { headers });
                Swal.fire({ title: 'Actualizado', text: 'Proyecto actualizado correctamente', icon: 'success', timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
            } else {
                await axios.post(API_URL, data, { headers });
                Swal.fire({ title: 'Creado', text: 'Proyecto creado correctamente', icon: 'success', timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
            }
            handleCancel();
            fetchProjects();
        } catch (error) {
            console.error("Error saving project", error);
            Swal.fire({ title: 'Error', text: 'No se pudo guardar el proyecto', icon: 'error', background: '#09090b', color: '#fff' });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esto",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            background: '#09090b',
            color: '#fff'
        });

        if (!result.isConfirmed) return;

        try {
            const token = Cookies.get('token');
            await axios.delete(`${API_URL}/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            Swal.fire({ title: 'Eliminado', icon: 'success', timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
            fetchProjects();
        } catch (error) {
            console.error(error);
            Swal.fire({ title: 'Error', text: 'No se pudo eliminar el proyecto', icon: 'error', background: '#09090b', color: '#fff' });
        }
    }

    // Remove a single gallery image and persist to DB
    const removeGalleryImage = async (imgUrl, idx) => {
        if (!editId) {
            // Creating new project - just remove from local state
            setGalleryPreviews(galleryPreviews.filter((_, i) => i !== idx));
            setGalleryFiles(galleryFiles.filter((_, i) => i !== idx));
            return;
        }
        try {
            const token = Cookies.get('token');
            // Only include real DB URLs (not blob: temp previews) in the PATCH
            const newGallery = galleryPreviews
                .filter((url) => url !== imgUrl)
                .filter((url) => !url.startsWith('blob:'));
            await axios.patch(`${API_URL}/${editId}`, { gallery: newGallery }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGalleryPreviews(galleryPreviews.filter((_, i) => i !== idx));
            setGalleryFiles(galleryFiles.filter((_, i) => i !== idx));
            Swal.fire({ title: 'Imagen eliminada', icon: 'success', timer: 1000, showConfirmButton: false, background: '#09090b', color: '#fff' });
        } catch (error) {
            Swal.fire({ title: 'Error', text: 'No se pudo eliminar la imagen', icon: 'error', background: '#09090b', color: '#fff' });
        }
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Gestión de Proyectos</h2>
                    <p className="text-muted-foreground text-sm mt-1">Administra tu portafolio desde aquí.</p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <input
                            type="text"
                            placeholder="Buscar proyecto..."
                            className="w-full h-10 pl-4 pr-10 rounded-lg border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Layers className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    </div>
                </div>
            </div>

            {/* Add/Edit Toggle Section */}
            <div className="border rounded-2xl bg-card overflow-hidden shadow-sm">
                <button
                    onClick={() => setIsFormVisible(!isFormVisible)}
                    className="w-full flex items-center justify-between p-6 hover:bg-muted/50 transition-colors text-left"
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isFormVisible ? 'bg-red-100 text-red-600' : 'bg-primary/10 text-primary'}`}>
                            {isFormVisible ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">{isEditing ? "Editando Proyecto" : "Agregar Nuevo Proyecto"}</h3>
                            <p className="text-sm text-muted-foreground">
                                {isFormVisible ? "Cierra este panel para descartar cambios." : "Haz clic para desplegar el formulario."}
                            </p>
                        </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                        {isFormVisible ? "Contraer" : "Expandir"}
                    </span>
                </button>

                {/* Form Area */}
                {isFormVisible && (
                    <div className="border-t bg-muted/10 animate-in slide-in-from-top-4 duration-300">
                        <form onSubmit={handleSubmit} className="p-8 space-y-8">
                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="lg:col-span-2 space-y-2">
                                    <label className="text-sm font-semibold">Título del Proyecto</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full rounded-lg border bg-background px-4 py-2.5 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        placeholder="Ej. Sistema IoT de Monitoreo"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">Categoría</label>
                                    <select
                                        className="w-full rounded-lg border bg-background px-4 py-2.5 outline-none"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option>Web Development</option>
                                        <option>Mobile App</option>
                                        <option>IoT & Hardware</option>
                                        <option>Data Science</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">Año</label>
                                    <input
                                        type="number"
                                        className="w-full rounded-lg border bg-background px-4 py-2.5 outline-none"
                                        value={formData.year}
                                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                    />
                                </div>

                                <div className="lg:col-span-4 space-y-2">
                                    <label className="text-sm font-semibold">Descripción Corta (Resumen)</label>
                                    <textarea
                                        required
                                        className="w-full rounded-lg border bg-background px-4 py-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none resize-none transition-all"
                                        placeholder="Descripción breve que aparece en las tarjetas..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>

                                <div className="lg:col-span-4 space-y-3">
                                    <label className="text-sm font-semibold">Tecnologías del Proyecto (Selecciona de la lista)</label>
                                    <div className="flex flex-wrap gap-2 p-4 border rounded-xl bg-background/50 min-h-[100px]">
                                        {availableTechnologies.map((tech) => (
                                            <button
                                                key={tech._id}
                                                type="button"
                                                onClick={() => {
                                                    if (selectedTechnologies.includes(tech.name)) {
                                                        setSelectedTechnologies(selectedTechnologies.filter(t => t !== tech.name));
                                                    } else {
                                                        setSelectedTechnologies([...selectedTechnologies, tech.name]);
                                                    }
                                                }}
                                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${selectedTechnologies.includes(tech.name)
                                                    ? "bg-primary text-primary-foreground border-primary shadow-md scale-105"
                                                    : "bg-background text-muted-foreground border-border hover:border-primary/50"
                                                    }`}
                                            >
                                                {tech.icon && tech.icon.startsWith('/uploads') ? (
                                                    <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}${tech.icon}`} alt="" className="w-4 h-4 object-contain" />
                                                ) : null}
                                                {tech.name}
                                            </button>
                                        ))}
                                        {availableTechnologies.length === 0 && (
                                            <p className="text-xs text-muted-foreground italic w-full text-center py-4">
                                                No hay tecnologías registradas. Ve a la sección de Tecnologías para agregar algunas.
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-muted-foreground">
                                            Seleccionadas: <span className="font-bold text-primary">{selectedTechnologies.length}</span>
                                        </p>
                                        {selectedTechnologies.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedTechnologies([])}
                                                className="text-[10px] text-red-500 hover:underline font-bold uppercase tracking-wider"
                                            >
                                                Limpiar Selección
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Links */}
                            <div className="border-t pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">🔗 URL Repositorio (GitHub)</label>
                                    <input
                                        type="url"
                                        className="w-full rounded-lg border bg-background px-4 py-2.5 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                        placeholder="https://github.com/usuario/repo"
                                        value={formData.repoUrl}
                                        onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">🌐 URL Demo / Live (opcional)</label>
                                    <input
                                        type="url"
                                        className="w-full rounded-lg border bg-background px-4 py-2.5 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                        placeholder="https://miproyecto.com"
                                        value={formData.demoUrl}
                                        onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Architecture dynamic key-value */}
                            <div className="border-t pt-8 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold flex items-center gap-2"><Layers className="w-4 h-4 text-primary" /> Arquitectura</h4>
                                    <button type="button"
                                        onClick={() => setArchitectureList([...architectureList, { key: "", value: "" }])}
                                        className="text-xs bg-secondary hover:bg-secondary/80 px-3 py-1.5 rounded-md font-medium flex items-center gap-1 transition-colors">
                                        <Plus className="w-3 h-3" /> Agregar Sección
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {architectureList.map((entry, idx) => (
                                        <div key={idx} className="flex gap-3 items-start">
                                            <input
                                                type="text"
                                                className="w-48 rounded-lg border bg-background px-3 py-2 text-sm font-semibold focus:ring-2 focus:ring-primary/20 outline-none shrink-0"
                                                placeholder="Ej. Frontend"
                                                value={entry.key}
                                                onChange={(e) => {
                                                    const n = [...architectureList];
                                                    n[idx].key = e.target.value;
                                                    setArchitectureList(n);
                                                }}
                                            />
                                            <textarea
                                                className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                                                rows={2}
                                                placeholder="Descripción de esta capa de arquitectura..."
                                                value={entry.value}
                                                onChange={(e) => {
                                                    const n = [...architectureList];
                                                    n[idx].value = e.target.value;
                                                    setArchitectureList(n);
                                                }}
                                            />
                                            <button type="button"
                                                onClick={() => setArchitectureList(architectureList.filter((_, i) => i !== idx))}
                                                className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-md transition-all mt-0.5 shrink-0">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Directory Structure */}
                            <div className="border-t pt-8 space-y-3">
                                <h4 className="font-bold flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" /> Estructura de Directorios (opcional)</h4>
                                <textarea
                                    className="w-full rounded-lg border bg-background px-4 py-3 h-40 focus:ring-2 focus:ring-primary/20 outline-none resize-y transition-all font-mono text-xs"
                                    placeholder={`proyecto/\n+-- src/\n|   +-- components/\n|   +-- pages/\n+-- package.json`}
                                    value={formData.directoryStructure}
                                    onChange={(e) => setFormData({ ...formData, directoryStructure: e.target.value })}
                                />
                            </div>

                            {/* Setup Instructions */}
                            <div className="border-t pt-8 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold flex items-center gap-2"><Save className="w-4 h-4 text-primary" /> Instrucciones de Instalación</h4>
                                    <button type="button"
                                        onClick={() => setSetupList([...setupList, ""])}
                                        className="text-xs bg-secondary hover:bg-secondary/80 px-3 py-1.5 rounded-md font-medium flex items-center gap-1 transition-colors">
                                        <Plus className="w-3 h-3" /> Agregar Paso
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {setupList.map((step, idx) => (
                                        <div key={idx} className="flex gap-2 items-center">
                                            <span className="text-xs text-muted-foreground font-mono w-6 shrink-0">{idx + 1}.</span>
                                            <input
                                                type="text"
                                                className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary/20 outline-none"
                                                placeholder={`Ej. npm install && npm run dev`}
                                                value={step}
                                                onChange={(e) => {
                                                    const n = [...setupList];
                                                    n[idx] = e.target.value;
                                                    setSetupList(n);
                                                }}
                                            />
                                            <button type="button"
                                                onClick={() => setSetupList(setupList.filter((_, i) => i !== idx))}
                                                className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-md transition-all shrink-0">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {setupList.length === 0 && (
                                        <p className="text-xs text-muted-foreground italic">Sin pasos de instalación. Agrega los comandos necesarios para correr el proyecto.</p>
                                    )}
                                </div>
                            </div>

                            {/* Hardware Group (only for IoT) */}
                            <div className="border-t pt-8 space-y-4">
                                <h4 className="font-bold flex items-center gap-2 text-orange-500"><Cpu className="w-4 h-4" /> Hardware / IoT (opcional)</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-xs font-semibold mb-1 block">Microcontrolador</label>
                                        <input type="text" className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none"
                                            placeholder="Ej. ESP32, Arduino"
                                            value={formData.hardware.microcontroller}
                                            onChange={(e) => setFormData({ ...formData, hardware: { ...formData.hardware, microcontroller: e.target.value } })} />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold mb-1 block">Sensores (separados por coma)</label>
                                        <input type="text" className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none"
                                            placeholder="Ej. DHT11, HC-SR04"
                                            value={formData.hardware.sensors}
                                            onChange={(e) => setFormData({ ...formData, hardware: { ...formData.hardware, sensors: e.target.value } })} />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold mb-1 block">Conectividad</label>
                                        <input type="text" className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none"
                                            placeholder="Ej. WiFi, LoRaWAN"
                                            value={formData.hardware.connectivity}
                                            onChange={(e) => setFormData({ ...formData, hardware: { ...formData.hardware, connectivity: e.target.value } })} />
                                    </div>
                                </div>
                            </div>

                            {/* Features Dynamic List */}
                            <div className="border-t pt-8">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-bold">Características Clave (Features)</h4>
                                    <button type="button" onClick={handleFeatureAdd} className="bg-secondary hover:bg-secondary/80 text-foreground px-3 py-1 rounded-md text-sm font-medium flex items-center gap-1 transition-colors">
                                        <Plus className="w-4 h-4" /> Agregar Feature
                                    </button>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    {featuresList.map((feature, idx) => (
                                        <div key={idx} className="relative p-4 rounded-xl border dashed border-muted-foreground/30 bg-muted/20 hover:bg-muted/40 transition-colors group">
                                            <button
                                                type="button"
                                                onClick={() => handleFeatureRemove(idx)}
                                                className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-100 rounded-md transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                            <input
                                                type="text"
                                                placeholder="Título (Ej. Autenticación Biométrica)"
                                                className="w-full mb-2 bg-transparent border-b border-transparent hover:border-muted-foreground/30 focus:border-primary focus:outline-none font-semibold placeholder:text-muted-foreground/50 transition-colors"
                                                value={feature.title}
                                                onChange={(e) => handleFeatureChange(idx, 'title', e.target.value)}
                                            />
                                            <textarea
                                                placeholder="Descripción detallada de la característica..."
                                                className="w-full bg-transparent text-sm text-muted-foreground resize-none focus:outline-none placeholder:text-muted-foreground/30"
                                                rows={2}
                                                value={feature.description}
                                                onChange={(e) => handleFeatureChange(idx, 'description', e.target.value)}
                                            />
                                        </div>
                                    ))}
                                    {featuresList.length === 0 && (
                                        <div className="col-span-full py-8 text-center border-2 border-dashed border-muted rounded-xl text-muted-foreground text-sm">
                                            No hay características agregadas aún.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Image and Gallery Upload */}
                            <div className="border-t pt-8 space-y-8">
                                <div>
                                    <h4 className="font-bold mb-4 flex items-center gap-2"><Upload className="w-4 h-4" /> Imagen Principal (Cover)</h4>
                                    <div className="flex items-start gap-8">
                                        <div className="flex-1">
                                            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-muted rounded-xl cursor-pointer hover:bg-muted/30 hover:border-primary/50 transition-all">
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                                                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click para subir</span> imagen principal</p>
                                                </div>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            setFormData({ ...formData, image: file });
                                                            setPreviewImage(URL.createObjectURL(file));
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                        <div className="w-64 h-40 rounded-xl bg-black/90 border relative overflow-hidden flex items-center justify-center shrink-0 shadow-lg">
                                            {previewImage ? (
                                                <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="text-muted-foreground text-xs flex flex-col items-center">
                                                    <Eye className="w-6 h-6 mb-1 opacity-50" />
                                                    Sin Cover
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-bold mb-4 flex items-center gap-2"><Plus className="w-4 h-4" /> Galería de Imágenes (Opcional)</h4>
                                    <div className="space-y-4">
                                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-muted rounded-xl cursor-pointer hover:bg-muted/30 hover:border-primary/50 transition-all">
                                            <div className="flex flex-col items-center justify-center">
                                                <Upload className="w-5 h-5 mb-1 text-muted-foreground" />
                                                <p className="text-xs text-muted-foreground">Selecciona hasta 10 imágenes adicionales</p>
                                            </div>
                                            <input
                                                type="file"
                                                multiple
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files);
                                                    if (files.length > 0) {
                                                        const newPreviews = files.map(f => URL.createObjectURL(f));
                                                        setGalleryFiles([...galleryFiles, ...files]);
                                                        setGalleryPreviews([...galleryPreviews, ...newPreviews]);
                                                    }
                                                }}
                                            />
                                        </label>

                                        {galleryPreviews.length > 0 && (
                                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                                                {galleryPreviews.map((src, idx) => (
                                                    <div key={idx} className="aspect-square rounded-lg border bg-background relative group overflow-hidden shadow-sm">
                                                        <img src={src} alt="" className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                                                        <button
                                                            type="button"
                                                            onClick={() => removeGalleryImage(src, idx)}
                                                            className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] font-bold"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end pt-4 gap-4">
                                {isEditing && (
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="px-8 py-3 rounded-full border bg-background hover:bg-muted font-medium transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                )}
                                <button
                                    disabled={loading}
                                    className="bg-primary text-primary-foreground px-8 py-3 rounded-full hover:opacity-90 font-bold shadow-lg shadow-primary/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                                >
                                    {loading ? "Procesando..." : <><Save className="w-5 h-5" /> {isEditing ? "Actualizar Proyecto" : "Guardar Proyecto"}</>}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* List */}
            <div>
                <h3 className="text-2xl font-bold mt-12 mb-6">Proyectos Existentes ({filteredProjects.length})</h3>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredProjects.map((project) => (
                        <div key={project._id} className="group relative rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                            <div className="relative h-48 overflow-hidden bg-muted">
                                {project.imageUrl && (
                                    <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-[2px]">
                                    <button
                                        onClick={() => handleEdit(project)}
                                        className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform shadow-xl"
                                        title="Editar"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(project._id)}
                                        className="p-3 bg-red-500 text-white rounded-full hover:scale-110 transition-transform shadow-xl"
                                        title="Eliminar"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{project.title}</h4>
                                    <span className="text-xs bg-secondary px-2 py-1 rounded-full font-medium">{project.category}</span>
                                </div>
                                <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{project.description}</p>
                                <div className="flex flex-wrap gap-1">
                                    {project.technologies?.slice(0, 3).map((t, i) => (
                                        <span key={i} className="text-[10px] bg-muted px-2 py-0.5 rounded border">{t}</span>
                                    ))}
                                    {project.technologies?.length > 3 && (
                                        <span className="text-[10px] text-muted-foreground pl-1">+{project.technologies.length - 3}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredProjects.length === 0 && (
                        <p className="col-span-full py-10 text-center text-muted-foreground">No se encontraron proyectos.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
