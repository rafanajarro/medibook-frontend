import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg } from '@fullcalendar/core';
import { citaService } from '../services/citaService';
import { medicoService } from '../services/medicoService';
import { useWebSocket } from '../hooks/useWebSocket';
import Modal from '../components/Modal';
import type { Cita } from '../types';

export default function Agenda() {
    const [citas, setCitas] = useState<Cita[]>([]);
    const [medicoId, setMedicoId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [citaSeleccionada, setCitaSeleccionada] = useState<Cita | null>(null);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const medico = await medicoService.miPerfil();
                const citasData = await citaService.listarPorMedico(medico.id);
                if (activo) {
                    setMedicoId(medico.id);
                    setCitas(citasData);
                }
            } catch {
                if (activo) {
                    toast.error('Error al cargar agenda');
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

    const recargarAgenda = useCallback(async () => {
        if (!medicoId) return;
        try {
            const citasData = await citaService.listarPorMedico(medicoId);
            setCitas(citasData);
        } catch {
            toast.error('Error al recargar agenda');
        }
    }, [medicoId]);

    const handleWsMessage = useCallback(() => {
        recargarAgenda();
    }, [recargarAgenda]);

    useWebSocket(
        medicoId ? `/topic/citas/${medicoId}` : null,
        handleWsMessage
    );

    const getColorByEstado = (estado: string) => {
        switch (estado) {
            case 'PENDIENTE':
                return '#fbbf24';
            case 'CONFIRMADA':
                return '#34d399';
            case 'CANCELADA':
                return '#f87171';
            case 'COMPLETADA':
                return '#60a5fa';
            default:
                return '#9ca3af';
        }
    };

    const eventos = citas
        .filter((cita) => cita.estado !== 'CANCELADA')
        .map((cita) => ({
            id: String(cita.id),
            title: `${cita.nombrePaciente} - ${cita.motivo || 'Sin motivo'}`,
            start: `${cita.fecha}T${cita.horaInicio}`,
            end: `${cita.fecha}T${cita.horaFin}`,
            backgroundColor: getColorByEstado(cita.estado),
            borderColor: getColorByEstado(cita.estado),
            extendedProps: { cita },
        }));

    const handleEventClick = (info: EventClickArg) => {
        const cita = info.event.extendedProps.cita as Cita;
        setCitaSeleccionada(cita);
        setModalOpen(true);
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
            <h1 className="text-2xl font-bold mb-6">Mi Agenda</h1>

            <div className="bg-white rounded-lg shadow p-4">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="timeGridWeek"
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay',
                    }}
                    events={eventos}
                    eventClick={handleEventClick}
                    height="auto"
                    locale="es"
                    slotMinTime="06:00:00"
                    slotMaxTime="22:00:00"
                    allDaySlot={false}
                />
            </div>

            <div className="flex gap-4 mt-4 flex-wrap">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-yellow-400"></div>
                    <span className="text-sm">Pendiente</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-400"></div>
                    <span className="text-sm">Confirmada</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-blue-400"></div>
                    <span className="text-sm">Completada</span>
                </div>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Detalle de Cita">
                {citaSeleccionada && (
                    <div className="space-y-3">
                        <div>
                            <span className="text-sm font-medium text-gray-500">Paciente</span>
                            <p className="text-lg">{citaSeleccionada.nombrePaciente}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-gray-500">Fecha y Hora</span>
                            <p>{citaSeleccionada.fecha} | {citaSeleccionada.horaInicio} - {citaSeleccionada.horaFin}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-gray-500">Motivo</span>
                            <p>{citaSeleccionada.motivo || 'Sin especificar'}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-gray-500">Estado</span>
                            <p>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(citaSeleccionada.estado)}`}>
                                    {citaSeleccionada.estado}
                                </span>
                            </p>
                        </div>
                        {citaSeleccionada.notas && (
                            <div>
                                <span className="text-sm font-medium text-gray-500">Notas</span>
                                <p>{citaSeleccionada.notas}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}