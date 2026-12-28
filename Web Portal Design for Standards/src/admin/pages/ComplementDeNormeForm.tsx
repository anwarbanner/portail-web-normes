import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import DashboardLayout from '../components/DashboardLayout';
import LookupsService from '../api/lookups';
import { getIcsParentType, getLookupTypeLabel, isIcsLookupType, isLookupType } from '../lookupTypes';
import type { LookupRequest, LookupResponse } from '../api/generated';
import { toast } from '../utils/toast';

const getLookupErrorMessage = (error: any) => {
  const status = error?.status ?? error?.response?.status;
  const body = error?.body ?? error?.response?.data;
  const backendMessage =
    typeof body === 'string'
      ? body
      : body?.message || body?.error || error?.message || '';

  if (status === 400) {
    const friendlyMessage = 'Le code doit respecter le préfixe du parent sélectionné. Saisissez uniquement le suffixe attendu.';
    return backendMessage ? `${friendlyMessage} (${backendMessage})` : friendlyMessage;
  }

  if (status === 401 || status === 403) {
    const friendlyMessage = 'Vous n’avez pas les droits nécessaires pour enregistrer ce complément de norme. Reconnectez-vous avec un compte administrateur.';
    return backendMessage ? `${friendlyMessage} (${backendMessage})` : friendlyMessage;
  }

  return backendMessage || 'Erreur lors de l enregistrement';
};

const getIcsSuffixFromCode = (code?: string, parentCode?: string) => {
  const trimmedCode = code?.trim() || '';
  const trimmedParentCode = parentCode?.trim() || '';

  if (!trimmedCode) return '';

  if (trimmedParentCode) {
    const prefix = `${trimmedParentCode}.`;
    if (trimmedCode.startsWith(prefix)) {
      return trimmedCode.slice(prefix.length);
    }
  }

  const lastDotIndex = trimmedCode.lastIndexOf('.');
  return lastDotIndex >= 0 ? trimmedCode.slice(lastDotIndex + 1) : trimmedCode;
};

export default function ComplementDeNormeForm() {
  const { type, id } = useParams<{ type?: string; id?: string }>();
  const navigate = useNavigate();
  const lookupType = useMemo(() => (isLookupType(type) ? type : null), [type]);
  const parentLookupType = useMemo(() => (lookupType ? getIcsParentType(lookupType) : null), [lookupType]);
  const isHierarchicalLookup = useMemo(() => Boolean(lookupType && isIcsLookupType(lookupType) && lookupType !== 'ICS_LEVEL1'), [lookupType]);
  const [parentItems, setParentItems] = useState<LookupResponse[]>([]);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm<LookupRequest>({
    defaultValues: { code: '', name: '', description: '', parentId: undefined },
  });

  const watchedCode = watch('code');
  const watchedParentId = watch('parentId');
  const selectedParent = parentItems.find((item) => String(item.id) === String(watchedParentId));
  const parentCode = selectedParent?.code?.trim() || '';
  const displaySuffix = isHierarchicalLookup ? getIcsSuffixFromCode(watchedCode, parentCode) : watchedCode?.trim() || '';
  const codePreview = isHierarchicalLookup ? (parentCode ? `${parentCode}.${displaySuffix}` : displaySuffix) : watchedCode?.trim() || '';

  useEffect(() => {
    if (!lookupType) return;

    const lookupForParents = parentLookupType ?? lookupType;

    LookupsService.list(lookupForParents)
      .then((response) => setParentItems(response.content || []))
      .catch(() => setParentItems([]));
  }, [lookupType, parentLookupType]);

  useEffect(() => {
    if (!lookupType || !id || id === 'new') return;

    LookupsService.getById(lookupType, Number(id))
      .then((item) => {
        reset({
          code: isHierarchicalLookup ? getIcsSuffixFromCode(item.code, item.parentCode) : item.code || '',
          name: item.name || '',
          description: item.description || '',
          parentId: item.parentId,
        });
      })
      .catch((error: any) => toast.error(error?.message || 'Impossible de charger cet élément'));
  }, [id, isHierarchicalLookup, lookupType, reset]);

  if (!lookupType) {
    return <Navigate to="/gestion/complement-de-norme/STATUT" replace />;
  }

  const onSubmit = async (values: LookupRequest) => {
    try {
      const selectedParentId = values.parentId ? Number(values.parentId) : undefined;
      const selectedParentItem = parentItems.find((item) => item.id === selectedParentId);
      const trimmedCode = values.code.trim();
      const normalizedCode = isHierarchicalLookup ? getIcsSuffixFromCode(trimmedCode, selectedParentItem?.code) : trimmedCode;
      const payload: LookupRequest = {
        code: normalizedCode,
        name: values.name.trim(),
        description: values.description?.trim() || undefined,
        parentId: selectedParentId,
      };

      if (id && id !== 'new') {
        await LookupsService.update(lookupType, Number(id), payload);
        toast.success('Élément mis à jour');
      } else {
        await LookupsService.create(lookupType, payload);
        toast.success('Élément créé');
      }

      navigate(`/gestion/complement-de-norme/${lookupType}`);
    } catch (error: any) {
      toast.error(getLookupErrorMessage(error));
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <p className="text-sm text-[#2E5AAC] mb-1">Complément de norme</p>
        <h2 className="text-2xl font-semibold">
          {id && id !== 'new' ? 'Modifier' : 'Créer'} {getLookupTypeLabel(lookupType)}
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white border border-gray-200 rounded-lg p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {isHierarchicalLookup ? 'Suffixe du code *' : 'Code *'}
            </label>
            <input
              {...register('code', { required: true })}
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none"
              placeholder={lookupType === 'ICS_LEVEL2' ? 'Ex: 01' : lookupType === 'ICS_LEVEL3' ? 'Ex: 401' : 'Ex: ACTIF'}
            />
            <p className="mt-1 text-xs text-gray-500">
              {isHierarchicalLookup
                ? 'Saisissez uniquement le suffixe. Le code complet est généré automatiquement à partir du parent.'
                : 'Short unique key used internally, like a slug or identifier.'}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom *</label>
            <input
              {...register('name', { required: true })}
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none"
              placeholder="Libellé affiché"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none"
            placeholder="Description optionnelle"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            {isHierarchicalLookup ? 'Parent ICS *' : 'Parent'}
          </label>
          <select
            {...register('parentId', {
              required: isHierarchicalLookup,
              setValueAs: (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
            })}
            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white"
          >
            <option value="">{isHierarchicalLookup ? 'Sélectionnez un parent' : 'Aucun parent'}</option>
            {parentItems
              .filter((item) => String(item.id) !== String(id))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} - {item.name}
                </option>
              ))}
          </select>
          <p className="mt-1 text-xs text-gray-500">
            {isHierarchicalLookup
              ? 'Sélectionnez le niveau supérieur puis saisissez uniquement le suffixe. Exemple: parent 77. code saisi 01 -> 77.01.'
              : 'Choose a parent only if this lookup is a child of another one; otherwise leave it empty.'}
          </p>
          {isHierarchicalLookup ? (
            <div className="mt-3 rounded border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <div className="font-medium text-gray-900">Aperçu du code complet</div>
              <div className="mt-1">{codePreview || 'Sélectionnez un parent et saisissez le suffixe'}</div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center bg-[#2E5AAC] text-white px-5 py-2.5 rounded hover:bg-[#1A3A7D] transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <Link
            to={`/gestion/complement-de-norme/${lookupType}`}
            className="inline-flex items-center justify-center border border-gray-300 px-5 py-2.5 rounded hover:bg-gray-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </DashboardLayout>
  );
}