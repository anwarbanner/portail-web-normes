import { ApiError, LookupControllerService, type LookupRequest } from './generated';
import type { LookupType } from '../lookupTypes';
import { refreshAccessToken } from './refreshToken';
import api from './axios';

export type LookupImportResult = {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
  sheets: { type: LookupType; sheetName: string; totalRows: number; created: number; updated: number; skipped: number; errors: number }[];
  rowErrors: { type: LookupType; row: number; code: string; message: string }[];
};

/**
 * Import Excel des compléments de norme.
 * type = null → classeur multi-onglets (un onglet par type) ; sinon un seul type (première feuille).
 */
function importExcel(type: LookupType | null, file: File, onDuplicate: 'SKIP' | 'UPDATE') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('onDuplicate', onDuplicate);
  const url = type ? `/lookups/${type}/import/excel` : '/lookups/import/excel';
  return api.post<LookupImportResult>(url, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

async function withAuthRetry<T>(request: () => Promise<T>) {
  try {
    return await request();
  } catch (error: any) {
    const status = error instanceof ApiError ? error.status : error?.status ?? error?.response?.status;

    if (status === 401 || status === 403) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        return request();
      }
    }

    throw error;
  }
}

export const LookupsService = {
  list: (type: LookupType, page = 0, size = 1000) => withAuthRetry(() => LookupControllerService.findAll1(type, { page, size })),
  getById: (type: LookupType, id: number) => withAuthRetry(() => LookupControllerService.findById1(type, id)),
  create: (type: LookupType, payload: LookupRequest) => withAuthRetry(() => LookupControllerService.create1(type, payload)),
  update: (type: LookupType, id: number, payload: LookupRequest) => withAuthRetry(() => LookupControllerService.update1(type, id, payload)),
  delete: (type: LookupType, id: number) => withAuthRetry(() => LookupControllerService.delete1(type, id)),
  importExcel,
};

export default LookupsService;
