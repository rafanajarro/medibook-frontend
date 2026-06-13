import api from './api';
import type { AuditoriaItem } from '../types';

export const auditoriaService = {
    listar: async (): Promise<AuditoriaItem[]> => {
        const response = await api.get<AuditoriaItem[]>('/auditoria');
        return response.data;
    },
};