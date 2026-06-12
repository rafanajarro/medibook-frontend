import api from './api';
import type { Especialidad } from '../types';

export const especialidadService = {
  listar: async (): Promise<Especialidad[]> => {
    const response = await api.get<Especialidad[]>('/especialidades');
    return response.data;
  },

  crear: async (data: { nombre: string; descripcion: string }): Promise<Especialidad> => {
    const response = await api.post<Especialidad>('/especialidades', data);
    return response.data;
  },

  actualizar: async (id: number, data: { nombre: string; descripcion: string }): Promise<Especialidad> => {
    const response = await api.put<Especialidad>(`/especialidades/${id}`, data);
    return response.data;
  },

  eliminar: async (id: number): Promise<void> => {
    await api.delete(`/especialidades/${id}`);
  },
};