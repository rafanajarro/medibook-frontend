import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Clock } from 'lucide-react';
import { horarioService } from '../services/horarioService';
import { medicoService } from '../services/medicoService';
import Modal from '../components/Modal';
import type { Horario } from '../types';
import { useWebSocket } from '../hooks/useWebSocket';

export default function Horarios() {
    const [horarios, setHorarios] = useState<Horario[]>([]);
    const [medicoId, setMedicoId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        fecha: '',
        horaInicio: '',
        horaFin: '',
    });

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const medico = await medicoService.miPerfil();
                const horariosData = await horarioService.listarPorMedico(medico.id);
                if (activo) {
                    setMedicoId(medico.id);
                    setHorarios(horariosData);
                }
            } catch (err) {
                console.log('ERROR PERFIL:', err);
                if (activo) {
                    toast.error('Error al cargar horarios');
                }
            } finally {
                if (activo) {
                    setLoading(false);
                }
            }
        };

        cargar();

        return () => {
            activo = false;
        };
    }, []);

    const recargarHorarios = useCallback(async () => {
        if (!medicoId) return;
        try {
            const data = await horarioService.listarPorMedico(medicoId);
            setHorarios(data);
        } catch {
            toast.error('Error al recargar horarios');
        }
    }, [medicoId]);

    const handleWsMessage = useCallback(() => {
        recargarHorarios();
    }, [recargarHorarios]);

    useWebSocket(
        medicoId ? `/topic/horarios/${medicoId}` : null,
        handleWsMessage
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('medicoId:', medicoId);
        console.log('formData:', formData);
        if (!medicoId) return;

        try {
            await horarioService.crear({
                medicoId,
                fecha: formData.fecha,
                horaInicio: formData.horaInicio,
                horaFin: formData.horaFin,
            });
            toast.success('Horario creado');
            setModalOpen(false);
            setFormData({ fecha: '', horaInicio: '', horaFin: '' });
            recargarHorarios();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al crear horario');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este horario?')) return;

        try {
            await horarioService.eliminar(id);
            toast.success('Horario eliminado');
            recargarHorarios();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al eliminar');
        }
    };

    if (loading) return <p>Cargando...</p>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Mis Horarios</h1>
                <button
                    onClick={() => setModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    <Plus size={20} />
                    Nuevo Horario
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Fecha</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Hora Inicio</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Hora Fin</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Estado</th>
                            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {horarios.map((horario) => (
                            <tr key={horario.id}>
                                <td className="px-4 py-3">{horario.fecha}</td>
                                <td className="px-4 py-3">{horario.horaInicio}</td>
                                <td className="px-4 py-3">{horario.horaFin}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs font-medium ${horario.disponible
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {horario.disponible ? 'Disponible' : 'Reservado'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {horario.disponible && (
                                        <button
                                            onClick={() => handleDelete(horario.id)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {horarios.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Clock size={32} className="text-gray-400" />
                                        No tienes horarios registrados
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo Horario">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                        <input
                            type="date"
                            value={formData.fecha}
                            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                            required
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                        <input
                            type="time"
                            value={formData.horaInicio}
                            onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                        <input
                            type="time"
                            value={formData.horaFin}
                            onChange={(e) => setFormData({ ...formData, horaFin: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
                    >
                        Crear
                    </button>
                </form>
            </Modal>
        </div>
    );
}