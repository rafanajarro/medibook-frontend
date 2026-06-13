import api from './api';
import type { Medico, Especialidad } from '../types';

export interface MedicoRequest {
    usuarioId: number;
    numeroLicencia: string;
    telefono: string;
    especialidadIds: number[];
}

export const medicoService = {
    listar: async (): Promise<Medico[]> => {
        const response = await api.get<Medico[]>('/medicos');
        return response.data;
    },

    obtener: async (id: number): Promise<Medico> => {
        const response = await api.get<Medico>(`/medicos/${id}`);
        return response.data;
    },

    crear: async (data: MedicoRequest): Promise<Medico> => {
        const response = await api.post<Medico>('/medicos', data);
        return response.data;
    },

    actualizar: async (id: number, data: MedicoRequest): Promise<Medico> => {
        const response = await api.put<Medico>(`/medicos/${id}`, data);
        return response.data;
    },

    eliminar: async (id: number): Promise<void> => {
        await api.delete(`/medicos/${id}`);
    },

    miPerfil: async (): Promise<Medico> => {
        const response = await api.get<Medico>('/medicos/mi-perfil');
        return response.data;
    },

    listarActivos: async (): Promise<Medico[]> => {
        const response = await api.get<Medico[]>('/medicos/activos');
        return response.data;
    },
};

export const especialidadServiceForMedico = {
    listar: async (): Promise<Especialidad[]> => {
        const response = await api.get<Especialidad[]>('/especialidades');
        return response.data;
    }
};