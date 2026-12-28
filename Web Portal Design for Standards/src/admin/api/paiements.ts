import api from './axios';

export type MethodePaiement = 'CARTE_BANCAIRE' | 'VIREMENT' | 'CHEQUE' | 'ESPECES' | 'PAYPAL';
export type StatutPaiement  = 'EN_ATTENTE' | 'COMPLETE' | 'ECHOUE' | 'REMBOURSE';

export type PaiementResponse = {
  id: number;
  abonnementId: number;
  userId: number;
  username: string;
  montant: number;
  datePaiement: string;
  methodePaiement: MethodePaiement;
  referenceTransaction: string;
  statutPaiement: StatutPaiement;
  createdAt?: string;
};

export type PaiementRequest = {
  abonnementId: number;
  montant: number;
  methodePaiement: MethodePaiement;
  referenceTransaction: string;
  statutPaiement: StatutPaiement;
};

export type PaiementsPage = {
  content: PaiementResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
};

export const PaiementsAdminService = {
  list: (params: { page?: number; size?: number }) => {
    const p = new URLSearchParams();
    p.set('page', String(params.page ?? 0));
    p.set('size', String(params.size ?? 20));
    return api.get<PaiementsPage>(`/admin/paiements?${p.toString()}`).then(r => r.data);
  },
  getById: (id: number) =>
    api.get<PaiementResponse>(`/admin/paiements/${id}`).then(r => r.data),
  getByAbonnement: (abonnementId: number) =>
    api.get<PaiementResponse[]>(`/admin/paiements/abonnement/${abonnementId}`).then(r => r.data),
  create: (data: PaiementRequest) =>
    api.post<PaiementResponse>('/admin/paiements', data).then(r => r.data),
};

export default PaiementsAdminService;
