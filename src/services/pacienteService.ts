import api from './api';
import type { Paciente } from '../types';

export interface PacienteRequest {
    usuarioId: number;
    fechaNacimiento: string;
    telefono: string;
    direccion: string;
}

export const pacienteService = {
    listar: async (): Promise<Paciente[]> => {
        const response = await api.get<Paciente[]>('/pacientes');
        return response.data;
    },

    obtener: async (id: number): Promise<Paciente> => {
        const response = await api.get<Paciente>(`/pacientes/${id}`);
        return response.data;
    },

    crear: async (data: PacienteRequest): Promise<Paciente> => {
        const response = await api.post<Paciente>('/pacientes', data);
        return response.data;
    },

    actualizar: async (id: number, data: PacienteRequest): Promise<Paciente> => {
        const response = await api.put<Paciente>(`/pacientes/${id}`, data);
        return response.data;
    },

    eliminar: async (id: number): Promise<void> => {
        await api.delete(`/pacientes/${id}`);
    },

    miPerfil: async (): Promise<Paciente> => {
        const response = await api.get<Paciente>('/pacientes/mi-perfil');
        return response.data;
    },
};