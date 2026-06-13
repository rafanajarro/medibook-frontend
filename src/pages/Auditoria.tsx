import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { auditoriaService } from '../services/auditoriaService';
import type { AuditoriaItem } from '../types';

export default function Auditoria() {
    const [registros, setRegistros] = useState<AuditoriaItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const data = await auditoriaService.listar();
                if (activo) {
                    setRegistros(data.reverse()); // más recientes primero
                }
            } catch {
                if (activo) {
                    toast.error('Error al cargar auditoría');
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

    const getAccionColor = (accion: string) => {
        switch (accion) {
            case 'CREAR':
            case 'LOGIN':
            case 'REGISTRO':
                return 'bg-green-100 text-green-800';
            case 'ACTUALIZAR':
            case 'REPROGRAMAR':
                return 'bg-blue-100 text-blue-800';
            case 'ELIMINAR':
            case 'CANCELAR':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatFecha = (fecha: string) => {
        return new Date(fecha).toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) return <p>Cargando...</p>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Registro de Auditoría</h1>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Fecha</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Usuario</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Acción</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Entidad</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Detalle</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">IP</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {registros.map((reg) => (
                                <tr key={reg.id}>
                                    <td className="px-4 py-3 text-sm whitespace-nowrap">{formatFecha(reg.createdAt)}</td>
                                    <td className="px-4 py-3 text-sm">
                                        {reg.usuario ? `${reg.usuario.nombre} ${reg.usuario.apellido}` : 'Sistema'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAccionColor(reg.accion)}`}>
                                            {reg.accion}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm">{reg.entidad}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{reg.detalle}</td>
                                    <td className="px-4 py-3 text-sm text-gray-500">{reg.ipAddress}</td>
                                </tr>
                            ))}
                            {registros.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                        No hay registros de auditoría
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}