import api from './api';
import type { Horario } from '../types';

export interface HorarioRequest {
    medicoId: number;
    fecha: string;
    horaInicio: string;
    horaFin: string;
}

export const horarioService = {
    listarPorMedico: async (medicoId: number): Promise<Horario[]> => {
        const response = await api.get<Horario[]>(`/horarios/medico/${medicoId}`);
        return response.data;
    },

    listarDisponibles: async (medicoId: number): Promise<Horario[]> => {
        const response = await api.get<Horario[]>(`/horarios/medico/${medicoId}/disponibles`);
        return response.data;
    },

    crear: async (data: HorarioRequest): Promise<Horario> => {
        const response = await api.post<Horario>('/horarios', data);
        return response.data;
    },

    eliminar: async (id: number): Promise<void> => {
        await api.delete(`/horarios/${id}`);
    },
};