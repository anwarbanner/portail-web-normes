import api from './axios';

export type ImportResult = {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
  rowErrors: { row: number; reference: string; message: string }[];
};

export const NormesService = {
  uploadPdf: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/normes/${id}/pdf`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadPdf: (id: number) =>
    api.get(`/normes/${id}/pdf`, {
      responseType: 'blob',
    }),
  importExcel: (file: File, onDuplicate: 'SKIP' | 'UPDATE') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('onDuplicate', onDuplicate);
    return api.post<ImportResult>('/normes/import/excel', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default NormesService;
