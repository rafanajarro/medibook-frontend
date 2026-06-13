import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Users,
  Stethoscope,
  Calendar,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  CalendarCheck,
  FileDown,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { estadisticasService } from '../services/estadisticasService';
import { citaService } from '../services/citaService';
import { medicoService } from '../services/medicoService';
import { pacienteService } from '../services/pacienteService';
import type { Estadisticas, Cita } from '../types';
import { reporteService } from '../services/reporteService';

export default function Dashboard() {
  const { usuario, hasRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [proximasCitas, setProximasCitas] = useState<Cita[]>([]);

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      try {
        if (hasRole('ADMIN')) {
          const data = await estadisticasService.obtener();
          if (activo) setEstadisticas(data);
        }

        if (hasRole('MEDICO')) {
          const medico = await medicoService.miPerfil();
          const citas = await citaService.listarPorMedico(medico.id);
          const proximas = citas
            .filter((c) => c.estado === 'PENDIENTE' || c.estado === 'CONFIRMADA')
            .slice(0, 5);
          if (activo) setProximasCitas(proximas);
        }

        if (hasRole('PACIENTE')) {
          const paciente = await pacienteService.miPerfil();
          const citas = await citaService.listarPorPaciente(paciente.id);
          const proximas = citas
            .filter((c) => c.estado === 'PENDIENTE' || c.estado === 'CONFIRMADA')
            .slice(0, 5);
          if (activo) setProximasCitas(proximas);
        }
      } catch {
        if (activo) toast.error('Error al cargar el dashboard');
      } finally {
        if (activo) setLoading(false);
      }
    };

    cargar();

    return () => {
      activo = false;
    };
  }, [hasRole]);

  const handleDescargarPdf = async () => {
    try {
      await reporteService.descargarPdf();
      toast.success('Reporte PDF descargado');
    } catch {
      toast.error('Error al descargar reporte');
    }
  };

  const handleDescargarExcel = async () => {
    try {
      await reporteService.descargarExcel();
      toast.success('Reporte Excel descargado');
    } catch {
      toast.error('Error al descargar reporte');
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMADA':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">
        Bienvenido, {usuario?.nombre} {usuario?.apellido}
      </h1>
      <p className="text-gray-500 mb-6">
        {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      {(hasRole('ADMIN') || hasRole('MEDICO')) && (
        <div className="flex gap-3 mb-6">
          <button
            onClick={handleDescargarPdf}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            <FileDown size={18} />
            Exportar PDF
          </button>
          <button
            onClick={handleDescargarExcel}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            <FileSpreadsheet size={18} />
            Exportar Excel
          </button>
        </div>
      )}

      {/* Dashboard ADMIN */}
      {hasRole('ADMIN') && estadisticas && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Estadísticas Generales</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Users} label="Pacientes" value={estadisticas.totalPacientes} color="blue" />
            <StatCard icon={Stethoscope} label="Médicos" value={estadisticas.totalMedicos} color="green" />
            <StatCard icon={Activity} label="Especialidades" value={estadisticas.totalEspecialidades} color="purple" />
            <StatCard icon={Calendar} label="Total Citas" value={estadisticas.totalCitas} color="indigo" />
          </div>

          <h2 className="text-lg font-semibold mb-4">Estado de Citas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Clock} label="Pendientes" value={estadisticas.citasPendientes} color="yellow" />
            <StatCard icon={CalendarCheck} label="Confirmadas" value={estadisticas.citasConfirmadas} color="green" />
            <StatCard icon={CheckCircle} label="Completadas" value={estadisticas.citasCompletadas} color="blue" />
            <StatCard icon={XCircle} label="Canceladas" value={estadisticas.citasCanceladas} color="red" />
          </div>
        </div>
      )}

      {/* Dashboard MEDICO / PACIENTE */}
      {(hasRole('MEDICO') || hasRole('PACIENTE')) && !hasRole('ADMIN') && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Próximas Citas</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    {hasRole('MEDICO') ? 'Paciente' : 'Médico'}
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Fecha</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Hora</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {proximasCitas.map((cita) => (
                  <tr key={cita.id}>
                    <td className="px-4 py-3 font-medium">
                      {hasRole('MEDICO') ? cita.nombrePaciente : cita.nombreMedico}
                    </td>
                    <td className="px-4 py-3">{cita.fecha}</td>
                    <td className="px-4 py-3">{cita.horaInicio} - {cita.horaFin}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(cita.estado)}`}>
                        {cita.estado}
                      </span>
                    </td>
                  </tr>
                ))}
                {proximasCitas.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No tienes citas próximas
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: 'blue' | 'green' | 'purple' | 'indigo' | 'yellow' | 'red';
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    indigo: 'bg-indigo-100 text-indigo-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    red: 'bg-red-100 text-red-600',
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
      <div className={`p-3 rounded-full ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}