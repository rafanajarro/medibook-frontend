import api from './api';
import type { Cita } from '../types';

export interface CitaRequest {
    pacienteId: number;
    medicoId: number;
    horarioId: number;
    motivo: string;
}

export const citaService = {
    listarPorPaciente: async (pacienteId: number): Promise<Cita[]> => {
        const response = await api.get<Cita[]>(`/citas/paciente/${pacienteId}`);
        return response.data;
    },

    listarPorMedico: async (medicoId: number): Promise<Cita[]> => {
        const response = await api.get<Cita[]>(`/citas/medico/${medicoId}`);
        return response.data;
    },

    reservar: async (data: CitaRequest): Promise<Cita> => {
        const response = await api.post<Cita>('/citas', data);
        return response.data;
    },

    cancelar: async (id: number): Promise<Cita> => {
        const response = await api.put<Cita>(`/citas/${id}/cancelar`);
        return response.data;
    },

    reprogramar: async (id: number, nuevoHorarioId: number): Promise<Cita> => {
        const response = await api.put<Cita>(`/citas/${id}/reprogramar/${nuevoHorarioId}`);
        return response.data;
    },
};