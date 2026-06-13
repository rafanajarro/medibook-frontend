import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { especialidadService } from '../services/especialidadService';
import Modal from '../components/Modal';
import type { Especialidad } from '../types';

export default function Especialidades() {
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });

  const cargarEspecialidades = async () => {
    try {
      const data = await especialidadService.listar();
      setEspecialidades(data);
    } catch {
      toast.error('Error al cargar especialidades');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      try {
        const data = await especialidadService.listar();
        if (activo) {
          setEspecialidades(data);
        }
      } catch {
        if (activo) {
          toast.error('Error al cargar especialidades');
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
    setFormData({ nombre: '', descripcion: '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (especialidad: Especialidad) => {
    setEditingId(especialidad.id);
    setFormData({ nombre: especialidad.nombre, descripcion: especialidad.descripcion });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await especialidadService.actualizar(editingId, formData);
        toast.success('Especialidad actualizada');
      } else {
        await especialidadService.crear(formData);
        toast.success('Especialidad creada');
      }
      setModalOpen(false);
      cargarEspecialidades();
    } catch (error) {
      const axiosError = error as { response?: { data?: { mensaje?: string } } };
      toast.error(axiosError.response?.data?.mensaje || 'Error al guardar');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta especialidad?')) return;

    try {
      await especialidadService.eliminar(id);
      toast.success('Especialidad eliminada');
      cargarEspecialidades();
    } catch (error) {
      const axiosError = error as { response?: { data?: { mensaje?: string } } };
      toast.error(axiosError.response?.data?.mensaje || 'Error al eliminar');
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Especialidades</h1>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          <Plus size={20} />
          Nueva Especialidad
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Descripción</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {especialidades.map((esp) => (
              <tr key={esp.id}>
                <td className="px-4 py-3 font-medium">{esp.nombre}</td>
                <td className="px-4 py-3 text-gray-600">{esp.descripcion}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleOpenEdit(esp)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(esp.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {especialidades.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                  No hay especialidades registradas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Especialidad' : 'Nueva Especialidad'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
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