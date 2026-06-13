import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { pacienteService } from '../services/pacienteService';
import { usuarioService } from '../services/usuarioService';
import Modal from '../components/Modal';
import type { Paciente, UsuarioSimple } from '../types';

export default function Pacientes() {
    const [pacientes, setPacientes] = useState<Paciente[]>([]);
    const [usuarios, setUsuarios] = useState<UsuarioSimple[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        usuarioId: 0,
        fechaNacimiento: '',
        telefono: '',
        direccion: '',
    });

    const cargarDatos = async () => {
        try {
            const [pacientesData, usuariosData] = await Promise.all([
                pacienteService.listar(),
                usuarioService.listar(),
            ]);
            setPacientes(pacientesData);
            setUsuarios(usuariosData);
        } catch {
            toast.error('Error al cargar datos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const [pacientesData, usuariosData] = await Promise.all([
                    pacienteService.listar(),
                    usuarioService.listar(),
                ]);
                if (activo) {
                    setPacientes(pacientesData);
                    setUsuarios(usuariosData);
                }
            } catch {
                if (activo) {
                    toast.error('Error al cargar datos');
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

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData({ usuarioId: 0, fechaNacimiento: '', telefono: '', direccion: '' });
        setModalOpen(true);
    };

    const handleOpenEdit = (paciente: Paciente) => {
        setEditingId(paciente.id);
        setFormData({
            usuarioId: 0,
            fechaNacimiento: paciente.fechaNacimiento || '',
            telefono: paciente.telefono || '',
            direccion: paciente.direccion || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingId && formData.usuarioId === 0) {
            toast.error('Selecciona un usuario');
            return;
        }

        try {
            if (editingId) {
                await pacienteService.actualizar(editingId, formData);
                toast.success('Paciente actualizado');
            } else {
                await pacienteService.crear(formData);
                toast.success('Paciente creado');
            }
            setModalOpen(false);
            cargarDatos();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al guardar');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este paciente?')) return;

        try {
            await pacienteService.eliminar(id);
            toast.success('Paciente eliminado');
            cargarDatos();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al eliminar');
        }
    };

    if (loading) return <p>Cargando...</p>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Pacientes</h1>
                <button
                    onClick={handleOpenCreate}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    <Plus size={20} />
                    Nuevo Paciente
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nombre</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Teléfono</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Fecha Nacimiento</th>
                            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {pacientes.map((paciente) => (
                            <tr key={paciente.id}>
                                <td className="px-4 py-3 font-medium">{paciente.nombre} {paciente.apellido}</td>
                                <td className="px-4 py-3 text-gray-600">{paciente.email}</td>
                                <td className="px-4 py-3 text-gray-600">{paciente.telefono || '-'}</td>
                                <td className="px-4 py-3 text-gray-600">{paciente.fechaNacimiento || '-'}</td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        onClick={() => handleOpenEdit(paciente)}
                                        className="text-blue-600 hover:text-blue-800 mr-3"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(paciente.id)}
                                        className="text-red-600 hover:text-red-800"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {pacientes.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                                    No hay pacientes registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingId ? 'Editar Paciente' : 'Nuevo Paciente'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!editingId && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                            <select
                                value={formData.usuarioId}
                                onChange={(e) => setFormData({ ...formData, usuarioId: Number(e.target.value) })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value={0}>Selecciona un usuario</option>
                                {usuarios.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.nombre} {u.apellido} - {u.email}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                        <input
                            type="date"
                            value={formData.fechaNacimiento}
                            onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                        <input
                            type="text"
                            value={formData.telefono}
                            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                        <textarea
                            value={formData.direccion}
                            onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={2}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
                    >
                        {editingId ? 'Actualizar' : 'Crear'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}