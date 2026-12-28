import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { NormeControllerService } from '../api/generated';
import type { LookupResponse, NormeRequest, NormeResponse } from '../api/generated';
import { toast } from '../utils/toast';
import { LOOKUP_TYPES, type LookupType } from '../lookupTypes';
import { LookupsService } from '../api/lookups';
import NormesService from '../api/normes';

type LookupMap = Record<LookupType, LookupResponse[]>;

const emptyLookupMap = () =>
  LOOKUP_TYPES.reduce((accumulator, lookupType) => {
    accumulator[lookupType] = [];
    return accumulator;
  }, {} as LookupMap);

const toOptionalNumber = (value: unknown) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const lookupLabel = (option: LookupResponse) => {
  const code = option.code ? `${option.code} - ` : '';
  return `${code}${option.name || ''}`.trim();
};

export default function NormeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState, watch, setValue } = useForm<NormeRequest>({
    defaultValues: {
      reference: '',
      publicationDate: '',
      titreFr: '',
      titreEn: '',
      titreDe: '',
      descripteurFr: '',
      descripteurEn: '',
      documentIdentifier: '',
      includedInSubscription: false,
      afnorIndex: '',
      printNumber: '',
      printDate: '',
      mandatory: false,
      regulationSpecifique: '',
      statutId: undefined,
      documentTypeId: undefined,
      collectionId: undefined,
      industrialBranchId: undefined,
      productFamilyId: undefined,
      subFamilyId: undefined,
      filter1Id: undefined,
      icsLevel1Id: undefined,
      icsLevel2Id: undefined,
      icsLevel3Id: undefined,
    },
  });

  const [lookupOptions, setLookupOptions] = useState<LookupMap>(emptyLookupMap());
  const [loadingLookups, setLoadingLookups] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadLookups = async () => {
      setLoadingLookups(true);

      try {
        const entries = await Promise.all(
          LOOKUP_TYPES.map(async (lookupType) => {
            const response = await LookupsService.list(lookupType, 0, 1000);
            return [lookupType, response.content || []] as const;
          })
        );

        if (!cancelled) {
          setLookupOptions(Object.fromEntries(entries) as LookupMap);
        }
      } catch {
        if (!cancelled) {
          setLookupOptions(emptyLookupMap());
        }
      } finally {
        if (!cancelled) {
          setLoadingLookups(false);
        }
      }
    };

    loadLookups();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (id && id !== 'new') {
      NormeControllerService.findById(Number(id))
        .then((record: NormeResponse) => {
          reset({
            reference: record.reference ?? '',
            publicationDate: record.publicationDate ?? '',
            titreFr: record.titreFr ?? '',
            titreEn: record.titreEn ?? '',
            titreDe: record.titreDe ?? '',
            descripteurFr: record.descripteurFr ?? '',
            descripteurEn: record.descripteurEn ?? '',
            documentIdentifier: record.documentIdentifier ?? '',
            includedInSubscription: record.includedInSubscription ?? false,
            afnorIndex: record.afnorIndex ?? '',
            printNumber: record.printNumber ?? '',
            printDate: record.printDate ?? '',
            mandatory: record.mandatory ?? false,
            regulationSpecifique: record.regulationSpecifique ?? '',
            statutId: record.statutId,
            documentTypeId: record.documentTypeId,
            collectionId: record.collectionId,
            industrialBranchId: record.industrialBranchId,
            productFamilyId: record.productFamilyId,
            subFamilyId: record.subFamilyId,
            filter1Id: record.filter1Id,
            icsLevel1Id: record.icsLevel1Id,
            icsLevel2Id: record.icsLevel2Id,
            icsLevel3Id: record.icsLevel3Id,
          });
        })
        .catch(() => toast.error('Impossible de charger la norme'));
    }
  }, [id, reset]);

  const watchedProductFamily = watch('productFamilyId');
  const watchedIcsLevel1 = watch('icsLevel1Id');
  const watchedIcsLevel2 = watch('icsLevel2Id');

  const statutField = register('statutId', { setValueAs: toOptionalNumber });
  const documentTypeField = register('documentTypeId', { setValueAs: toOptionalNumber });
  const collectionField = register('collectionId', { setValueAs: toOptionalNumber });
  const industrialBranchField = register('industrialBranchId', { setValueAs: toOptionalNumber });
  const productFamilyField = register('productFamilyId', { setValueAs: toOptionalNumber });
  const subFamilyField = register('subFamilyId', { setValueAs: toOptionalNumber });
  const filter1Field = register('filter1Id', { setValueAs: toOptionalNumber });
  const icsLevel1Field = register('icsLevel1Id', { setValueAs: toOptionalNumber });
  const icsLevel2Field = register('icsLevel2Id', { setValueAs: toOptionalNumber });
  const icsLevel3Field = register('icsLevel3Id', { setValueAs: toOptionalNumber });

  const productFamilyOptions = lookupOptions.PRODUCT_FAMILY;
  const subFamilyOptions = useMemo(
    () =>
      lookupOptions.SUB_FAMILY.filter((option) => {
        if (!watchedProductFamily) return true;
        return option.parentId === watchedProductFamily;
      }),
    [lookupOptions.SUB_FAMILY, watchedProductFamily]
  );

  const icsLevel1Options = lookupOptions.ICS_LEVEL1;
  const icsLevel2Options = useMemo(
    () =>
      lookupOptions.ICS_LEVEL2.filter((option) => {
        if (!watchedIcsLevel1) return true;
        return option.parentId === watchedIcsLevel1;
      }),
    [lookupOptions.ICS_LEVEL2, watchedIcsLevel1]
  );
  const icsLevel3Options = useMemo(
    () =>
      lookupOptions.ICS_LEVEL3.filter((option) => {
        if (!watchedIcsLevel2) return true;
        return option.parentId === watchedIcsLevel2;
      }),
    [lookupOptions.ICS_LEVEL3, watchedIcsLevel2]
  );

  const onSubmit = async (values: NormeRequest) => {
    if (pdfError) {
      toast.error(pdfError);
      return;
    }

    try {
      const payload: NormeRequest = {
        ...values,
        statutId: toOptionalNumber(values.statutId),
        documentTypeId: toOptionalNumber(values.documentTypeId),
        collectionId: toOptionalNumber(values.collectionId),
        industrialBranchId: toOptionalNumber(values.industrialBranchId),
        productFamilyId: toOptionalNumber(values.productFamilyId),
        subFamilyId: toOptionalNumber(values.subFamilyId),
        filter1Id: toOptionalNumber(values.filter1Id),
        icsLevel1Id: toOptionalNumber(values.icsLevel1Id),
        icsLevel2Id: toOptionalNumber(values.icsLevel2Id),
        icsLevel3Id: toOptionalNumber(values.icsLevel3Id),
      };

      let savedId: number | null = null;
      if (id && id !== 'new') {
        const updated = await NormeControllerService.update(Number(id), payload);
        savedId = updated?.id ?? Number(id);
        toast.success('Norme mise à jour');
      } else {
        const created = await NormeControllerService.create(payload);
        savedId = created?.id ?? null;
        toast.success('Norme créée');
      }

      if (pdfFile) {
        if (!savedId) {
          toast.error('Impossible de lier le PDF (ID introuvable).');
          return;
        }
        setUploadingPdf(true);
        try {
          await NormesService.uploadPdf(savedId, pdfFile);
          toast.success('PDF uploadé');
        } catch (error: any) {
          toast.error(error?.message || 'Echec de l upload PDF');
          return;
        } finally {
          setUploadingPdf(false);
        }
      }

      navigate('/gestion/normes');
    } catch (error: any) {
      toast.error(error?.message || 'Erreur lors de l enregistrement');
    }
  };

  const handlePdfChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setPdfFile(null);
      setPdfError(null);
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setPdfFile(null);
      setPdfError('Veuillez sélectionner un fichier PDF.');
      event.target.value = '';
      return;
    }

    setPdfFile(file);
    setPdfError(null);
  };

  const handleDownloadPdf = async () => {
    if (!id || id === 'new') return;
    try {
      const response = await NormesService.downloadPdf(Number(id));
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `norme-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error?.message || 'PDF introuvable');
    }
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl font-semibold mb-4">{id && id !== 'new' ? 'Modifier Norme' : 'Créer Norme'}</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-lg font-medium border-b pb-2 mb-4">Informations générales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Référence *</label>
              <input {...register('reference', { required: true })} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date de publication *</label>
              <input {...register('publicationDate', { required: true })} type="date" className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Statut *</label>
              <select {...statutField} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white">
                <option value="">-- Sélectionner un complément --</option>
                {lookupOptions.STATUT.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Identifiant du document</label>
              <input {...register('documentIdentifier')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">PDF</label>
              <input type="file" accept=".pdf" onChange={handlePdfChange} className="w-full border px-3 py-2 rounded bg-white" />
              {pdfFile ? <div className="text-xs text-gray-500 mt-1">Fichier: {pdfFile.name}</div> : null}
              {pdfError ? <div className="text-xs text-red-600 mt-1">{pdfError}</div> : null}
              {id && id !== 'new' ? (
                <button type="button" onClick={handleDownloadPdf} className="text-[#2E5AAC] text-sm mt-2 underline">Télécharger PDF</button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium mb-1">Titre (FR) *</label>
              <textarea {...register('titreFr', { required: true })} rows={2} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Titre (EN)</label>
              <textarea {...register('titreEn')} rows={2} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Titre (DE)</label>
              <textarea {...register('titreDe')} rows={2} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <div className="flex items-center justify-between border-b pb-2 mb-4">
            <h3 className="text-lg font-medium">Compléments de norme</h3>
            {loadingLookups ? <span className="text-sm text-[#666666]">Chargement des compléments...</span> : null}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Type de document</label>
              <select {...documentTypeField} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white">
                <option value="">-- Sélectionner un type de document --</option>
                {lookupOptions.DOCUMENT_TYPE.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Collection</label>
              <select {...collectionField} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white">
                <option value="">-- Sélectionner une collection --</option>
                {lookupOptions.COLLECTION.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Branche industrielle</label>
              <select {...industrialBranchField} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white">
                <option value="">-- Sélectionner une branche --</option>
                {lookupOptions.INDUSTRIAL_BRANCH.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Famille produit</label>
              <select
                {...productFamilyField}
                onChange={(event) => {
                  productFamilyField.onChange(event);
                  setValue('subFamilyId', undefined);
                }}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white"
              >
                <option value="">-- Sélectionner une famille --</option>
                {productFamilyOptions.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sous-famille</label>
              <select
                {...subFamilyField}
                disabled={!watchedProductFamily}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white disabled:bg-gray-100"
              >
                <option value="">-- Sélectionner une sous-famille --</option>
                {subFamilyOptions.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Filtre additionnel</label>
              <select {...filter1Field} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white">
                <option value="">-- Sélectionner un filtre --</option>
                {lookupOptions.FILTER1.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Niveau ICS 1</label>
              <select
                {...icsLevel1Field}
                onChange={(event) => {
                  icsLevel1Field.onChange(event);
                  setValue('icsLevel2Id', undefined);
                  setValue('icsLevel3Id', undefined);
                }}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white"
              >
                <option value="">-- Sélectionner ICS 1 --</option>
                {icsLevel1Options.map((option) => (
                  <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Niveau ICS 2</label>
              <select
                {...icsLevel2Field}
                disabled={!watchedIcsLevel1}
                onChange={(event) => {
                  icsLevel2Field.onChange(event);
                  setValue('icsLevel3Id', undefined);
                }}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white disabled:bg-gray-100"
              >
                <option value="">-- Sélectionner ICS 2 --</option>
                {lookupOptions.ICS_LEVEL2
                  .filter((option) => !watchedIcsLevel1 || option.parentId === watchedIcsLevel1)
                  .map((option) => (
                    <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Niveau ICS 3</label>
              <select
                {...icsLevel3Field}
                disabled={!watchedIcsLevel2}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none bg-white disabled:bg-gray-100"
              >
                <option value="">-- Sélectionner ICS 3 --</option>
                {lookupOptions.ICS_LEVEL3
                  .filter((option) => !watchedIcsLevel2 || option.parentId === watchedIcsLevel2)
                  .map((option) => (
                    <option key={option.id} value={option.id}>{lookupLabel(option)}</option>
                  ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-lg font-medium border-b pb-2 mb-4">Méta-données documentaires</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Descripteur (FR)</label>
              <input {...register('descripteurFr')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Descripteur (EN)</label>
              <input {...register('descripteurEn')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Index AFNOR</label>
              <input {...register('afnorIndex')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Réglementation spécifique</label>
              <input {...register('regulationSpecifique')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tirage (numéro)</label>
              <input {...register('printNumber')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date de tirage</label>
              <input type="date" {...register('printDate')} className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-lg font-medium border-b pb-2 mb-4">Paramètres</h3>
          <div className="flex flex-col sm:flex-row gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register('includedInSubscription')} className="w-4 h-4 text-[#2E5AAC] rounded border-gray-300 focus:ring-[#2E5AAC]" />
              <span>Inclus dans l'abonnement</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register('mandatory')} className="w-4 h-4 text-[#2E5AAC] rounded border-gray-300 focus:ring-[#2E5AAC]" />
              <span>Norme obligatoire</span>
            </label>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 border rounded hover:bg-gray-50 focus:ring-2 focus:ring-gray-200">Annuler</button>
          <button type="submit" disabled={formState.isSubmitting} className="bg-[#2E5AAC] text-white px-6 py-2 rounded hover:bg-[#1A3A7D] focus:ring-2 focus:ring-[#2E5AAC] disabled:opacity-50">
            {formState.isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
