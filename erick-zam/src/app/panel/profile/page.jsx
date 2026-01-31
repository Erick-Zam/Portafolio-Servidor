
"use client"
import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function ProfilePanel() {
    const [profile, setProfile] = useState({ fullName: '', bio: '', profession: '', profileImageUrl: '', cvUrl: '', socialLinks: {} });
    const [files, setFiles] = useState({ profileImage: null, cv: null });
    const [previews, setPreviews] = useState({ profileImage: null });
    const [loading, setLoading] = useState(false);

    const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/profile` : "http://localhost:3001/profile";

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await axios.get(API_URL);
            if (res.data) {
                setProfile(res.data);
            }
        } catch (error) {
            console.error(error);
        }
    }

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            setFiles(prev => ({ ...prev, [field]: file }));

            if (field === 'profileImage') {
                const url = URL.createObjectURL(file);
                setPreviews(prev => ({ ...prev, profileImage: url }));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData();
        formData.append('fullName', profile.fullName);
        formData.append('bio', profile.bio);
        formData.append('profession', profile.profession);
        formData.append('socialLinks', JSON.stringify(profile.socialLinks || {}));
        if (files.profileImage) formData.append('profileImage', files.profileImage);
        if (files.cv) formData.append('cv', files.cv);

        try {
            await axios.patch(API_URL, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            Swal.fire({
                title: 'Actualizado',
                text: 'Perfil actualizado con éxito',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
                background: '#09090b',
                color: '#fff'
            });
            fetchProfile();
            setPreviews({ profileImage: null });
            setFiles({ profileImage: null, cv: null });
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: 'Error al actualizar el perfil. Revisa la consola.',
                icon: 'error',
                background: '#09090b',
                color: '#fff'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between border-b pb-4">
                <h2 className="text-3xl font-bold tracking-tight">Editar Perfil</h2>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column - Image Upload */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col items-center text-center">
                        <h3 className="font-semibold mb-4">Foto de Perfil</h3>

                        <div className="relative group w-40 h-40 mb-6">
                            <div className="w-full h-full rounded-full overflow-hidden border-4 border-muted shadow-xl bg-muted">
                                {(previews.profileImage || (profile.profileImageUrl && !profile.profileImageUrl.includes('undefined'))) ? (
                                    <img
                                        src={previews.profileImage || profile.profileImageUrl}
                                        alt="Profile Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName || 'User')}&background=random`;
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-4xl font-bold bg-muted">
                                        {profile.fullName ? profile.fullName.charAt(0) : "U"}
                                    </div>
                                )}
                            </div>

                            <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer backdrop-blur-sm font-medium">
                                Cambiar Foto
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleFileChange(e, 'profileImage')}
                                />
                            </label>
                        </div>

                        <p className="text-xs text-muted-foreground">
                            Haz clic en la imagen para cambiarla.
                            Formato recomendados: JPG, PNG. Max 5MB.
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-6 shadow-sm">
                        <h3 className="font-semibold mb-4">Curriculum Vitae</h3>
                        <div className="space-y-4">
                            <label className="block w-full border-2 border-dashed border-muted hover:border-primary/50 transition-colors rounded-lg p-6 text-center cursor-pointer bg-muted/20">
                                <span className="text-sm font-medium block mb-1">
                                    {files.cv ? files.cv.name : "Subir nuevo PDF"}
                                </span>
                                <span className="text-xs text-muted-foreground block">
                                    Click para seleccionar
                                </span>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    className="hidden"
                                    onChange={(e) => handleFileChange(e, 'cv')}
                                />
                            </label>

                            {profile.cvUrl && !profile.cvUrl.includes('undefined') && (
                                <div className="flex items-center justify-between text-sm p-3 bg-secondary/50 rounded-lg">
                                    <span className="font-medium text-muted-foreground">CV Actual:</span>
                                    <a
                                        href={profile.cvUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline font-medium flex items-center gap-1"
                                    >
                                        Ver Documento
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Info Form */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
                        <h3 className="font-semibold text-lg border-b pb-2 mb-4">Información Personal</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nombre Completo</label>
                                <input
                                    type="text"
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    placeholder="Ej. Juan Pérez"
                                    value={profile.fullName}
                                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Profesión / Título</label>
                                <input
                                    type="text"
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    placeholder="Ej. Full Stack Developer"
                                    value={profile.profession}
                                    onChange={(e) => setProfile({ ...profile, profession: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Biografía</label>
                            <p className="text-xs text-muted-foreground mb-2">Esta descripción aparecerá en la sección Hero de tu portafolio.</p>
                            <textarea
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[150px] leading-relaxed"
                                placeholder="Cuenta brevemente tu experiencia y pasiones..."
                                value={profile.bio}
                                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                            />
                        </div>

                        {/* Social Links Section */}
                        <div className="pt-4 border-t">
                            <h3 className="font-semibold text-lg mb-4">Redes Sociales</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">GitHub URL</label>
                                    <input
                                        type="url"
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="https://github.com/tu-usuario"
                                        value={profile.socialLinks?.github || ''}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            socialLinks: { ...profile.socialLinks, github: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">LinkedIn URL</label>
                                    <input
                                        type="url"
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="https://linkedin.com/in/tu-usuario"
                                        value={profile.socialLinks?.linkedin || ''}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            socialLinks: { ...profile.socialLinks, linkedin: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Email de Contacto</label>
                                    <input
                                        type="email"
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="contacto@ejemplo.com"
                                        value={profile.socialLinks?.email || ''}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            socialLinks: { ...profile.socialLinks, email: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            disabled={loading}
                            className="bg-primary text-primary-foreground h-11 px-8 rounded-full hover:opacity-90 font-medium disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
                        >
                            {loading ? "Guardando cambios..." : "Guardar Actualización"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}
