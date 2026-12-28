export type Role = 'ADMIN' | 'USER';

export interface UserSession {
  token: string;
  email: string;
  role: Role;
}

export interface Norme {
  id?: string;
  reference: string;
  publicationDate: string;
  titreFr: string;
  titreEn?: string;
  titreDe?: string;
  descripteurFr?: string;
  descripteurEn?: string;
  statut: string;
  documentIdentifier?: string;
  includedInSubscription?: boolean;
  icsLevel1?: string;
  icsLevel2?: string;
  icsLevel3?: string;
  afnorIndex?: string;
  printNumber?: string;
  printDate?: string;
  documentType?: string;
  collection?: string;
  industrialBranch?: string;
  productFamily?: string;
  subFamily?: string;
  filter1?: string;
  mandatory?: boolean;
  regulationSpecifique?: string;
}

export interface Pagination {
  page: number;
  size: number;
  total: number;
}
