export const LOOKUP_TYPES = [
  'STATUT',
  'DOCUMENT_TYPE',
  'COLLECTION',
  'INDUSTRIAL_BRANCH',
  'PRODUCT_FAMILY',
  'SUB_FAMILY',
  'FILTER1',
  'ICS_LEVEL1',
  'ICS_LEVEL2',
  'ICS_LEVEL3',
] as const;

export type LookupType = (typeof LOOKUP_TYPES)[number];

export type LookupTypeOption = {
  value: LookupType;
  label: string;
};

export const LOOKUP_TYPE_OPTIONS: LookupTypeOption[] = [
  { value: 'STATUT', label: 'Statuts' },
  { value: 'DOCUMENT_TYPE', label: 'Types de document' },
  { value: 'COLLECTION', label: 'Collections' },
  { value: 'INDUSTRIAL_BRANCH', label: 'Branches industrielles' },
  { value: 'PRODUCT_FAMILY', label: 'Familles de produits' },
  { value: 'SUB_FAMILY', label: 'Sous-familles' },
  { value: 'FILTER1', label: 'Filtre 1' },
  { value: 'ICS_LEVEL1', label: 'ICS Niveau 1' },
  { value: 'ICS_LEVEL2', label: 'ICS Niveau 2' },
  { value: 'ICS_LEVEL3', label: 'ICS Niveau 3' },
];

export function isLookupType(value?: string): value is LookupType {
  return Boolean(value && (LOOKUP_TYPES as readonly string[]).includes(value));
}

export function normalizeLookupType(value?: string, fallback: LookupType = 'STATUT') {
  return isLookupType(value) ? value : fallback;
}

export function getLookupTypeLabel(type: LookupType) {
  return LOOKUP_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function isIcsLookupType(type: LookupType) {
  return type === 'ICS_LEVEL1' || type === 'ICS_LEVEL2' || type === 'ICS_LEVEL3';
}

export function getIcsParentType(type: LookupType) {
  if (type === 'ICS_LEVEL2') return 'ICS_LEVEL1';
  if (type === 'ICS_LEVEL3') return 'ICS_LEVEL2';
  return null;
}