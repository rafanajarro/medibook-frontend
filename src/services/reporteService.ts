import api from './api';

export const reporteService = {
    descargarPdf: async (): Promise<void> => {
        const response = await api.get('/reportes/citas/pdf', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'reporte_citas.pdf');
        document.body.appendChild(link);
        link.click();
        link.remove();
    },

    descargarExcel: async (): Promise<void> => {
        const response = await api.get('/reportes/citas/excel', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'reporte_citas.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
    },
};