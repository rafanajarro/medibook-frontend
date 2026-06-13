import api from './api';
import type { Estadisticas } from '../types';

export const estadisticasService = {
    obtener: async (): Promise<Estadisticas> => {
        const response = await api.get<Estadisticas>('/estadisticas');
        return response.data;
    },
};