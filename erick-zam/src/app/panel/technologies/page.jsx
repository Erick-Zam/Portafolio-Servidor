"use client";
import { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Plus, Trash2, Edit, Save, X, Cpu } from 'lucide-react';
import { getTechIcon } from '@/components/TechIcons';
import Swal from 'sweetalert2';

export default function TechnologiesPage() {
    const [technologies, setTechnologies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentTech, setCurrentTech] = useState({ name: '', category: 'Frontend', icon: '' });

    const categories = ['Frontend', 'Backend', 'Data & Persistence', 'DevOps & Tools', 'IoT'];
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    useEffect(() => {
        fetchTechnologies();
    }, []);

    const fetchTechnologies = async () => {
        try {
            const res = await axios.get(`${API_URL}/technologies`);
            setTechnologies(res.data);
        } catch (error) {
            console.error("Failed to fetch technologies", error);
        } finally {
            setIsLoading(false);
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
            await axios.delete(`${API_URL}/technologies/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTechnologies(technologies.filter(t => t._id !== id));
            Swal.fire({ title: 'Eliminado', icon: 'success', timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
        } catch (error) {
            console.error("Error deleting", error);
            Swal.fire({ title: 'Error', text: 'No se pudo eliminar la tecnología', icon: 'error', background: '#09090b', color: '#fff' });
        }
    };

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', currentTech.name);
            formData.append('category', currentTech.category);
            formData.append('icon', currentTech.icon || '');
            if (selectedFile) {
                formData.append('image', selectedFile);
            }

            const token = Cookies.get('token');
            const headers = {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${token}`
            };

            let res;
            if (currentTech._id) {
                res = await axios.put(`${API_URL}/technologies/${currentTech._id}`, formData, { headers });
                setTechnologies(technologies.map(t => t._id === currentTech._id ? res.data : t));
            } else {
                res = await axios.post(`${API_URL}/technologies`, formData, { headers });
                setTechnologies([...technologies, res.data]);
            }
            setIsEditing(false);
            setCurrentTech({ name: '', category: 'Frontend', icon: '' });
            setSelectedFile(null);
            setPreviewUrl('');
        } catch (error) {
            console.error("Error saving", error);
        }
    };

    const openEdit = (tech) => {
        setCurrentTech(tech);
        setPreviewUrl(tech.icon && tech.icon.startsWith('/uploads') ? `${API_URL}${tech.icon}` : '');
        setSelectedFile(null);
        setIsEditing(true);
    };

    const openNew = () => {
        setCurrentTech({ name: '', category: 'Frontend', icon: '' });
        setPreviewUrl('');
        setSelectedFile(null);
        setIsEditing(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Tecnologías</h2>
                    <p className="text-muted-foreground">Gestiona las herramientas y lenguajes de tu stack.</p>
                </div>
                <button onClick={openNew} className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
                    <Plus className="w-4 h-4" /> Agregar Nueva
                </button>
            </div>

            {isEditing && (
                <div className="bg-card border rounded-xl p-6 shadow-lg animate-in fade-in slide-in-from-top-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg">{currentTech._id ? 'Editar Tecnología' : 'Nueva Tecnología'}</h3>
                        <button onClick={() => setIsEditing(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
                    </div>
                    <form onSubmit={handleSave} className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Nombre</label>
                            <input
                                required
                                value={currentTech.name}
                                onChange={e => setCurrentTech({ ...currentTech, name: e.target.value })}
                                className="w-full p-2 rounded-md border bg-background"
                                placeholder="Ej: React, Docker..."
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Categoría</label>
                            <select
                                value={currentTech.category}
                                onChange={e => setCurrentTech({ ...currentTech, category: e.target.value })}
                                className="w-full p-2 rounded-md border bg-background"
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Icono (Identificador o Imagen)</label>
                            <div className="flex gap-2">
                                <input
                                    value={currentTech.icon}
                                    onChange={e => setCurrentTech({ ...currentTech, icon: e.target.value })}
                                    className="flex-1 p-2 rounded-md border bg-background"
                                    placeholder="Ej: react (texto) o sube imagen"
                                />
                                <label className="cursor-pointer bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-2 rounded-md flex items-center justify-center">
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                                    <span className="text-xs font-medium">Subir</span>
                                </label>
                            </div>
                            {previewUrl && (
                                <div className="mt-2 relative w-16 h-16 border rounded-lg overflow-hidden bg-muted">
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                                </div>
                            )}
                            <p className="text-xs text-muted-foreground">Sube una imagen o usa un identificador de texto.</p>
                        </div>
                        <div className="md:col-span-2 flex justify-end gap-2 pt-4">
                            <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-lg border hover:bg-muted">Cancelar</button>
                            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-medium flex items-center gap-2">
                                <Save className="w-4 h-4" /> Guardar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categories.map(category => {
                    const categoryTechs = technologies.filter(t => t.category === category);
                    if (categoryTechs.length === 0) return null;

                    return (
                        <div key={category} className="bg-card border rounded-xl p-4 space-y-4">
                            <h3 className="font-bold text-sm text-muted-foreground border-b pb-2">{category}</h3>
                            <div className="space-y-2">
                                {categoryTechs.map(tech => {
                                    const isImage = tech.icon && (tech.icon.startsWith('/uploads') || tech.icon.startsWith('http'));
                                    const Icon = !isImage ? getTechIcon(tech.icon || tech.name) : null;

                                    return (
                                        <div key={tech._id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors group">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-muted rounded-md text-foreground w-10 h-10 flex items-center justify-center">
                                                    {isImage ? (
                                                        <img src={tech.icon.startsWith('/') ? `${API_URL}${tech.icon}` : tech.icon} alt={tech.name} className="w-6 h-6 object-contain" />
                                                    ) : (
                                                        <Icon className="w-5 h-5" />
                                                    )}
                                                </div>
                                                <span className="font-medium">{tech.name}</span>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openEdit(tech)} className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-md">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(tech._id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
            {technologies.length === 0 && !isLoading && (
                <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
                    <Cpu className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>No hay tecnologías agregadas aún.</p>
                </div>
            )}
        </div>
    );
}
