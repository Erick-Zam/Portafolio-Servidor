"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { Check, Trash2, MailOpen, Mail } from "lucide-react";
import Cookies from 'js-cookie';
import Swal from 'sweetalert2';

export default function MessagesPage() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMessages = async () => {
        try {
            const token = Cookies.get('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await axios.get(`${API_URL}/messages`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const markAsRead = async (id) => {
        try {
            const token = Cookies.get('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            await axios.patch(`${API_URL}/messages/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchMessages();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteMessage = async (id) => {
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
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            await axios.delete(`${API_URL}/messages/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            Swal.fire({ title: 'Eliminado', icon: 'success', timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
            fetchMessages();
        } catch (err) {
            console.error(err);
            Swal.fire({ title: 'Error', text: 'No se pudo eliminar el mensaje', icon: 'error', background: '#09090b', color: '#fff' });
        }
    };

    if (loading) return <div>Cargando mensajes...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Mensajes</h2>
            <div className="rounded-md border bg-card">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Estado</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nombre</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Email</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Mensaje</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Fecha</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {messages.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-4 text-center text-muted-foreground">No hay mensajes.</td>
                                </tr>
                            ) : (
                                messages.map((msg) => (
                                    <tr key={msg._id} className={msg.read ? "bg-muted/30" : "bg-background font-medium"}>
                                        <td className="p-4 align-middle">
                                            {msg.read ? <MailOpen className="w-4 h-4 text-gray-500" /> : <Mail className="w-4 h-4 text-blue-500" />}
                                        </td>
                                        <td className="p-4 align-middle">{msg.name}</td>
                                        <td className="p-4 align-middle">{msg.email}</td>
                                        <td className="p-4 align-middle max-w-xs truncate" title={msg.message}>{msg.message}</td>
                                        <td className="p-4 align-middle">{new Date(msg.createdAt).toLocaleDateString()}</td>
                                        <td className="p-4 align-middle text-right">
                                            <button onClick={() => markAsRead(msg._id)} className="p-2 hover:bg-muted rounded-full" title="Marcar como leído">
                                                <Check className="w-4 h-4 text-green-600" />
                                            </button>
                                            <button onClick={() => deleteMessage(msg._id)} className="p-2 hover:bg-muted rounded-full" title="Eliminar">
                                                <Trash2 className="w-4 h-4 text-red-600" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
