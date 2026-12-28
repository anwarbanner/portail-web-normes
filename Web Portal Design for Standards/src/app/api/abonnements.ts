const BASE = import.meta.env.VITE_API_BASE || '';

function getToken(): string {
  try {
    const raw = localStorage.getItem('cerimme_user_session');
    return raw ? (JSON.parse(raw)?.token ?? '') : '';
  } catch { return ''; }
}

async function authedFetch(path: string): Promise<Response> {
  const token = getToken();
  return fetch(`${BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export type AbonnementResponse = {
  id: number;
  planNom: string;
  planDescription: string;
  prix: number;
  dureeMois: number;
  nombreConsultations: number | null;
  dateDebut: string;
  dateFin: string;
  statut: 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  consultationsRestantes: number | null;
  illimite: boolean;
  actif: boolean;
};

export type ConsultationItem = {
  id: number;
  normeId: number;
  normeReference: string;
  normeTitreFr: string;
  dateConsultation: string;
};

export type ConsultationsPage = {
  content: ConsultationItem[];
  totalElements: number;
  totalPages: number;
  number: number;
};

export async function fetchMyAbonnement(): Promise<AbonnementResponse | null> {
  const res = await authedFetch('/api/abonnements/me');
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchMyConsultations(
  page = 0,
  size = 20,
): Promise<ConsultationsPage> {
  const res = await authedFetch(`/api/abonnements/me/consultations?page=${page}&size=${size}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export type PlanPublic = {
  id: number;
  nom: string;
  description: string;
  prix: number;
  dureeMois: number;
  nombreConsultations: number | null;
  illimite: boolean;
};

export async function fetchPublicPlans(): Promise<PlanPublic[]> {
  const res = await fetch(`${BASE}/api/admin/plans`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : (data.content ?? []);
}
