import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { medicoService } from '../services/medicoService';
import { especialidadService } from '../services/especialidadService';
import { usuarioService } from '../services/usuarioService';
import Modal from '../components/Modal';
import type { Medico, Especialidad, UsuarioSimple } from '../types';

export default function Medicos() {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioSimple[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    usuarioId: 0,
    numeroLicencia: '',
    telefono: '',
    especialidadIds: [] as number[],
  });

  const cargarDatos = async () => {
    try {
      const [medicosData, especialidadesData, usuariosData] = await Promise.all([
        medicoService.listar(),
        especialidadService.listar(),
        usuarioService.listar(),
      ]);
      setMedicos(medicosData);
      setEspecialidades(especialidadesData);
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
        const [medicosData, especialidadesData, usuariosData] = await Promise.all([
          medicoService.listar(),
          especialidadService.listar(),
          usuarioService.listar(),
        ]);
        if (activo) {
          setMedicos(medicosData);
          setEspecialidades(especialidadesData);
          setUsuarios(usuariosData);
        }
      } catch (err){
        console.log('ERROR:', err);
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
    setFormData({ usuarioId: 0, numeroLicencia: '', telefono: '', especialidadIds: [] });
    setModalOpen(true);
  };

  const handleOpenEdit = (medico: Medico) => {
    setEditingId(medico.id);
    const especialidadIds = especialidades
      .filter((e) => medico.especialidades.includes(e.nombre))
      .map((e) => e.id);

    setFormData({
      usuarioId: 0, // no se puede cambiar el usuario al editar
      numeroLicencia: medico.numeroLicencia,
      telefono: medico.telefono,
      especialidadIds,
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
        await medicoService.actualizar(editingId, formData);
        toast.success('Médico actualizado');
      } else {
        await medicoService.crear(formData);
        toast.success('Médico creado');
      }
      setModalOpen(false);
      cargarDatos();
    } catch (error) {
      const axiosError = error as { response?: { data?: { mensaje?: string } } };
      toast.error(axiosError.response?.data?.mensaje || 'Error al guardar');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este médico?')) return;

    try {
      await medicoService.eliminar(id);
      toast.success('Médico eliminado');
      cargarDatos();
    } catch (error) {
      const axiosError = error as { response?: { data?: { mensaje?: string } } };
      toast.error(axiosError.response?.data?.mensaje || 'Error al eliminar');
    }
  };

  const toggleEspecialidad = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      especialidadIds: prev.especialidadIds.includes(id)
        ? prev.especialidadIds.filter((e) => e !== id)
        : [...prev.especialidadIds, id],
    }));
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Médicos</h1>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          <Plus size={20} />
          Nuevo Médico
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Licencia</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Especialidades</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {medicos.map((medico) => (
              <tr key={medico.id}>
                <td className="px-4 py-3 font-medium">{medico.nombre} {medico.apellido}</td>
                <td className="px-4 py-3 text-gray-600">{medico.email}</td>
                <td className="px-4 py-3 text-gray-600">{medico.numeroLicencia}</td>
                <td className="px-4 py-3 text-gray-600">
                  {medico.especialidades.join(', ') || '-'}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleOpenEdit(medico)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(medico.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {medicos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  No hay médicos registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Médico' : 'Nuevo Médico'}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Número de Licencia</label>
            <input
              type="text"
              value={formData.numeroLicencia}
              onChange={(e) => setFormData({ ...formData, numeroLicencia: e.target.value })}
              required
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Especialidades</label>
            <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-300 rounded-md p-2">
              {especialidades.map((esp) => (
                <label key={esp.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.especialidadIds.includes(esp.id)}
                    onChange={() => toggleEspecialidad(esp.id)}
                  />
                  {esp.nombre}
                </label>
              ))}
            </div>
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