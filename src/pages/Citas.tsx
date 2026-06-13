import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Calendar, X, RefreshCw } from 'lucide-react';
import { citaService } from '../services/citaService';
import { medicoService } from '../services/medicoService';
import { horarioService } from '../services/horarioService';
import { pacienteService } from '../services/pacienteService';
import Modal from '../components/Modal';
import type { Cita, Medico, Horario } from '../types';
import { useWebSocket } from '../hooks/useWebSocket';
import { useCallback } from 'react';

export default function Citas() {
    const [citas, setCitas] = useState<Cita[]>([]);
    const [medicos, setMedicos] = useState<Medico[]>([]);
    const [pacienteId, setPacienteId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    // Modal de reserva
    const [modalReservaOpen, setModalReservaOpen] = useState(false);
    const [medicoSeleccionado, setMedicoSeleccionado] = useState<number>(0);
    const [horariosDisponibles, setHorariosDisponibles] = useState<Horario[]>([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState<number>(0);
    const [motivo, setMotivo] = useState('');

    // Modal de reprogramación
    const [modalReprogramarOpen, setModalReprogramarOpen] = useState(false);
    const [citaAReprogramar, setCitaAReprogramar] = useState<Cita | null>(null);
    const [nuevoMedicoId, setNuevoMedicoId] = useState<number>(0);
    const [nuevosHorarios, setNuevosHorarios] = useState<Horario[]>([]);
    const [nuevoHorarioId, setNuevoHorarioId] = useState<number>(0);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const paciente = await pacienteService.miPerfil();
                const [citasData, medicosData] = await Promise.all([
                    citaService.listarPorPaciente(paciente.id),
                    medicoService.listarActivos(),
                ]);
                console.log('MEDICOS:', medicosData);
                if (activo) {
                    setPacienteId(paciente.id);
                    setCitas(citasData);
                    setMedicos(medicosData);
                }
            } catch (err) {
                console.log('ERROR:', err)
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

    const recargarCitas = useCallback(async () => {
        if (!pacienteId) return;
        try {
            const data = await citaService.listarPorPaciente(pacienteId);
            setCitas(data);
        } catch {
            toast.error('Error al recargar citas');
        }
    }, [pacienteId]);

    const handleWsMessage = useCallback(() => {
        recargarCitas();
    }, [recargarCitas]);

    useWebSocket(
        pacienteId ? `/topic/citas/${pacienteId}` : null,
        handleWsMessage
    );

    // ---- Reservar nueva cita ----
    const handleOpenReserva = () => {
        setMedicoSeleccionado(0);
        setHorariosDisponibles([]);
        setHorarioSeleccionado(0);
        setMotivo('');
        setModalReservaOpen(true);
    };

    const handleSelectMedico = async (medicoId: number) => {
        setMedicoSeleccionado(medicoId);
        setHorarioSeleccionado(0);
        if (medicoId === 0) {
            setHorariosDisponibles([]);
            return;
        }
        try {
            const horarios = await horarioService.listarDisponibles(medicoId);
            setHorariosDisponibles(horarios);
        } catch {
            toast.error('Error al cargar horarios disponibles');
        }
    };

    const handleReservar = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('pacienteId:', pacienteId);
        console.log('medicoSeleccionado:', medicoSeleccionado);
        console.log('horarioSeleccionado:', horarioSeleccionado);
        if (!pacienteId || medicoSeleccionado === 0 || horarioSeleccionado === 0) {
            toast.error('Completa todos los campos');
            console.log('Completa todos los campos')
            return;
        }

        try {
            await citaService.reservar({
                pacienteId,
                medicoId: medicoSeleccionado,
                horarioId: horarioSeleccionado,
                motivo,
            });
            toast.success('Cita reservada exitosamente');
            setModalReservaOpen(false);
            recargarCitas();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al reservar cita');
        }
    };

    // ---- Cancelar ----
    const handleCancelar = async (id: number) => {
        if (!confirm('¿Estás seguro de cancelar esta cita?')) return;

        try {
            await citaService.cancelar(id);
            toast.success('Cita cancelada');
            recargarCitas();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al cancelar');
        }
    };

    // ---- Reprogramar ----
    const handleOpenReprogramar = (cita: Cita) => {
        setCitaAReprogramar(cita);
        setNuevoMedicoId(0);
        setNuevosHorarios([]);
        setNuevoHorarioId(0);
        setModalReprogramarOpen(true);
    };

    const handleSelectNuevoMedico = async (medicoId: number) => {
        setNuevoMedicoId(medicoId);
        setNuevoHorarioId(0);
        if (medicoId === 0) {
            setNuevosHorarios([]);
            return;
        }
        try {
            const horarios = await horarioService.listarDisponibles(medicoId);
            setNuevosHorarios(horarios);
        } catch {
            toast.error('Error al cargar horarios disponibles');
        }
    };

    const handleReprogramar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!citaAReprogramar || nuevoHorarioId === 0) {
            toast.error('Selecciona un nuevo horario');
            return;
        }

        try {
            await citaService.reprogramar(citaAReprogramar.id, nuevoHorarioId);
            toast.success('Cita reprogramada exitosamente');
            setModalReprogramarOpen(false);
            recargarCitas();
        } catch (error) {
            const axiosError = error as { response?: { data?: { mensaje?: string } } };
            toast.error(axiosError.response?.data?.mensaje || 'Error al reprogramar');
        }
    };

    const getEstadoColor = (estado: string) => {
        switch (estado) {
            case 'PENDIENTE':
                return 'bg-yellow-100 text-yellow-800';
            case 'CONFIRMADA':
                return 'bg-green-100 text-green-800';
            case 'CANCELADA':
                return 'bg-red-100 text-red-800';
            case 'COMPLETADA':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) return <p>Cargando...</p>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Mis Citas</h1>
                <button
                    onClick={handleOpenReserva}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    <Calendar size={20} />
                    Reservar Cita
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Médico</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Fecha</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Hora</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Motivo</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Estado</th>
                            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {citas.map((cita) => (
                            <tr key={cita.id}>
                                <td className="px-4 py-3 font-medium">{cita.nombreMedico}</td>
                                <td className="px-4 py-3">{cita.fecha}</td>
                                <td className="px-4 py-3">{cita.horaInicio} - {cita.horaFin}</td>
                                <td className="px-4 py-3 text-gray-600">{cita.motivo || '-'}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(cita.estado)}`}>
                                        {cita.estado}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {(cita.estado === 'PENDIENTE' || cita.estado === 'CONFIRMADA') && (
                                        <>
                                            <button
                                                onClick={() => handleOpenReprogramar(cita)}
                                                className="text-blue-600 hover:text-blue-800 mr-3"
                                                title="Reprogramar"
                                            >
                                                <RefreshCw size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleCancelar(cita.id)}
                                                className="text-red-600 hover:text-red-800"
                                                title="Cancelar"
                                            >
                                                <X size={18} />
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {citas.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                    No tienes citas registradas
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal de Reserva */}
            <Modal isOpen={modalReservaOpen} onClose={() => setModalReservaOpen(false)} title="Reservar Cita">
                <form onSubmit={handleReservar} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Médico</label>
                        <select
                            value={medicoSeleccionado}
                            onChange={(e) => handleSelectMedico(Number(e.target.value))}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={0}>Selecciona un médico</option>
                            {medicos.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.nombre} {m.apellido} - {m.especialidades.join(', ')}
                                </option>
                            ))}
                        </select>
                    </div>

                    {medicoSeleccionado > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Horario Disponible</label>
                            {horariosDisponibles.length === 0 ? (
                                <p className="text-sm text-gray-500">No hay horarios disponibles para este médico</p>
                            ) : (
                                <select
                                    value={horarioSeleccionado}
                                    onChange={(e) => setHorarioSeleccionado(Number(e.target.value))}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value={0}>Selecciona un horario</option>
                                    {horariosDisponibles.map((h) => (
                                        <option key={h.id} value={h.id}>
                                            {h.fecha} | {h.horaInicio} - {h.horaFin}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                        <textarea
                            value={motivo}
                            onChange={(e) => setMotivo(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={horariosDisponibles.length === 0}
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        Reservar
                    </button>
                </form>
            </Modal>

            {/* Modal de Reprogramación */}
            <Modal isOpen={modalReprogramarOpen} onClose={() => setModalReprogramarOpen(false)} title="Reprogramar Cita">
                <form onSubmit={handleReprogramar} className="space-y-4">
                    {citaAReprogramar && (
                        <div className="bg-gray-50 p-3 rounded-md text-sm">
                            <p><strong>Actual:</strong> {citaAReprogramar.nombreMedico}</p>
                            <p>{citaAReprogramar.fecha} | {citaAReprogramar.horaInicio} - {citaAReprogramar.horaFin}</p>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Médico</label>
                        <select
                            value={nuevoMedicoId}
                            onChange={(e) => handleSelectNuevoMedico(Number(e.target.value))}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={0}>Selecciona un médico</option>
                            {medicos.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.nombre} {m.apellido} - {m.especialidades.join(', ')}
                                </option>
                            ))}
                        </select>
                    </div>

                    {nuevoMedicoId > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo Horario</label>
                            {nuevosHorarios.length === 0 ? (
                                <p className="text-sm text-gray-500">No hay horarios disponibles para este médico</p>
                            ) : (
                                <select
                                    value={nuevoHorarioId}
                                    onChange={(e) => setNuevoHorarioId(Number(e.target.value))}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value={0}>Selecciona un horario</option>
                                    {nuevosHorarios.map((h) => (
                                        <option key={h.id} value={h.id}>
                                            {h.fecha} | {h.horaInicio} - {h.horaFin}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={nuevosHorarios.length === 0}
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        Reprogramar
                    </button>
                </form>
            </Modal>
        </div>
    );
}