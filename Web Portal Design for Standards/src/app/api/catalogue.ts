import type { NormeResponse } from '../../admin/api/generated/models/NormeResponse';

const BASE = import.meta.env.VITE_API_BASE || '';

export class ApiCallError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function throwApiError(res: Response): Promise<never> {
  let message = `HTTP ${res.status}`;
  try { message = (await res.json())?.message || message; } catch { /* ignore */ }
  throw new ApiCallError(res.status, message);
}

export type LookupItem = { id: number; code: string; name: string; description?: string };

export type NormePage = {
  content: NormeResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type CatalogueFilters = {
  search?: string;
  reference?: string;
  statutId?: number;
  icsLevel1Id?: number;
  icsLevel2Id?: number;
  icsLevel3Id?: number;
  industrialBranchId?: number;
  page?: number;
  size?: number;
  sort?: string;
};

export async function fetchNormes(filters: CatalogueFilters = {}): Promise<NormePage> {
  const params = new URLSearchParams();
  if (filters.search)          params.set('search',      filters.search);
  if (filters.reference)       params.set('reference',   filters.reference);
  if (filters.statutId        != null) params.set('statutId',           String(filters.statutId));
  if (filters.icsLevel1Id     != null) params.set('icsLevel1Id',        String(filters.icsLevel1Id));
  if (filters.icsLevel2Id     != null) params.set('icsLevel2Id',        String(filters.icsLevel2Id));
  if (filters.icsLevel3Id     != null) params.set('icsLevel3Id',        String(filters.icsLevel3Id));
  if (filters.industrialBranchId != null) params.set('industrialBranchId', String(filters.industrialBranchId));
  params.set('page', String(filters.page ?? 0));
  params.set('size', String(filters.size ?? 20));
  if (filters.sort) params.set('sort', filters.sort);

  const res = await fetch(`${BASE}/api/normes?${params.toString()}`);
  if (!res.ok) return throwApiError(res);
  return res.json();
}

export async function fetchNormeById(id: number): Promise<NormeResponse> {
  const res = await fetch(`${BASE}/api/normes/${id}`);
  if (!res.ok) return throwApiError(res);
  return res.json();
}

export async function fetchLookups(type: string, parentId?: number): Promise<LookupItem[]> {
  const params = new URLSearchParams();
  if (parentId != null) params.set('parentId', String(parentId));
  const qs = params.toString();
  const res = await fetch(`${BASE}/api/lookups/${type}${qs ? `?${qs}` : ''}`);
  if (!res.ok) return throwApiError(res);
  const data = await res.json();
  return Array.isArray(data) ? data : (data.content ?? []);
}

export async function downloadNormePdf(id: number, filename: string): Promise<void> {
  let token = '';
  try {
    const raw = localStorage.getItem('cerimme_user_session');
    if (raw) token = JSON.parse(raw)?.token ?? '';
  } catch { /* ignore */ }

  const res = await fetch(`${BASE}/api/normes/${id}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) return throwApiError(res);

  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename || `norme-${id}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
