'use client';

import { useId } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImages } from '@fortawesome/free-solid-svg-icons';
import { MonitoringApi } from '@/lib/api';
import {
  Button,
  LoadingActivity,
  StatusMessage,
  TextField,
} from '@/lib/components';
import { refDialog, refDialogLoading } from '@/lib/global/Refs';
import { ImagenMonitoreoQuery } from '@/lib/database/queries/ImagenMonitoreoQuery';
import { MonitoreoQuery } from '@/lib/database/queries/MonitoreoQuery';
import { useMonitoringFormData } from '../hooks/useMonitoringFormData';
import { validateFiles } from '../utils/validateFiles';
import { formatFileSize } from '../utils/formatFileSize';
import imageCompression from 'browser-image-compression';

type MonitoringFormValues = {
  idPlaga: string;
  conteo: number;
  observacion: string;
  archivos?: FileList;
};

const MAX_FILES = 10;
const MAX_OBSERVACION_LENGTH = 512;

const cardClassName =
  'p-0 sm:p-8';
const labelClassName =
  'text-xs font-semibold tracking-wide text-slate-500 uppercase';
const fieldClassName =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

export type MonitoringFormProps = {
  loteId: number | null;
};

export function MonitoringForm({ loteId }: MonitoringFormProps) {
  const router = useRouter();
  const plagaFieldId = useId();
  const observacionFieldId = useId();
  const archivosFieldId = useId();

  const { data, loading, error, reload } = useMonitoringFormData(loteId);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<MonitoringFormValues>({
    defaultValues: {
      idPlaga: '',
      conteo: 0,
      observacion: '',
    },
  });

  const selectedFiles = useWatch({ control, name: 'archivos' });
  const files = selectedFiles ? Array.from(selectedFiles) : [];

  function goToMap() {
    refDialog.current?.close();
    // `replace` elimina el formulario del historial de navegación.
    router.replace('/map');
  }

  function openSaveErrorDialog() {
    refDialog.current?.open({
      title: 'No se pudo guardar el monitoreo',
      description:
        'Ocurrió un error al guardar los datos en este dispositivo. Inténtalo de nuevo.',
      footer: (
        <Button onClick={() => refDialog.current?.close()}>Cerrar</Button>
      ),
    });
  }

  async function onSubmit(values: MonitoringFormValues) {
    if (!data) {
      return;
    }

    const idPlaga = Number(values.idPlaga);
    const observacion = values.observacion.trim();
    let archivos = values.archivos ? Array.from(values.archivos) : [];
    const id = MonitoreoQuery.getNextId();

    refDialogLoading.current?.open({ message: 'Guardando monitoreo...' });

    try {
      archivos = await Promise.all(
        archivos.map((archivo) => {
          return imageCompression(archivo, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
            fileType: 'image/webp',
            initialQuality: 0.8,
          });
        }),
      );
    } catch (error) {
      console.error(error);
    }

    try {
      await MonitoreoQuery.create({
        id,
        idLote: data.lote.id,
        idPlaga,
        conteo: values.conteo,
        observacion,
        updateAt: new Date().toISOString(),
        synchronized: false,
      });

      await ImagenMonitoreoQuery.createMany(id, archivos);
    } catch (cause) {
      console.error(cause);
      refDialogLoading.current?.close();
      openSaveErrorDialog();
      return;
    }

    try {
      refDialogLoading.current?.open({ message: 'Subiendo monitoreo...' });

      await MonitoringApi.create({
        id,
        id_lote: data.lote.id,
        id_plaga: idPlaga,
        conteo: values.conteo,
        observacion,
        archivos: archivos.map((archivo) => ({ id, archivo })),
      });

      await MonitoreoQuery.update(id, { synchronized: true });

      refDialogLoading.current?.close();
      refDialog.current?.open({
        title: 'Monitoreo registrado',
        description:
          'El monitoreo se guardó y se subió al servidor correctamente.',
        showCloseButton: false,
        closeOnBackdrop: false,
        closeOnEscape: false,
        footer: <Button onClick={goToMap}>Ir al mapa</Button>,
      });
    } catch (error) {
      console.error(error);

      refDialogLoading.current?.close();
      refDialog.current?.open({
        title: 'No se pudo subir el monitoreo',
        description:
          'Los datos quedaron guardados en este dispositivo y se sincronizarán más adelante.',
        showCloseButton: false,
        closeOnBackdrop: false,
        closeOnEscape: false,
        footer: <Button onClick={goToMap}>Ir al mapa</Button>,
      });
    }
  }

  if (loading) {
    return (
      <section className={cardClassName}>
        <LoadingActivity label={'Cargando lote y plagas...'} size={'lg'} />
      </section>
    );
  }

  if (!data || data.plagas.length === 0) {
    return (
      <section className={cardClassName}>
        <StatusMessage
          variant={'error'}
          title={
            data
              ? 'No hay plagas disponibles'
              : 'No se pudo cargar el monitoreo'
          }
          description={
            error ??
            'No se encontraron los datos necesarios para registrar el monitoreo.'
          }
          size={'lg'}
        />

        <div className={'mt-6 flex flex-wrap justify-center gap-3'}>
          {loteId !== null && (
            <Button variant={'secondary'} onClick={reload}>
              Reintentar
            </Button>
          )}

          <Button onClick={goToMap}>Ir al mapa</Button>
        </div>
      </section>
    );
  }

  const { lote, cultivo, plagas } = data;

  return (
    <section className={cardClassName}>
      <header className={'mb-6'}>
        <p
          className={
            'text-xs font-semibold tracking-wide text-indigo-600 uppercase'
          }
        >
          Lote {lote.id}
        </p>

        <h2
          className={
            'mt-1 text-2xl font-semibold tracking-tight text-slate-900'
          }
        >
          {lote.nombre}
        </h2>

        <p className={'mt-1 text-sm text-slate-500'}>
          Cultivo: {cultivo?.nombre ?? 'Sin cultivo'}
        </p>
      </header>

      <form
        noValidate={true}
        className={'space-y-5'}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className={'grid gap-4 sm:grid-cols-2'}>
          <div className={'min-w-0'}>
            <label htmlFor={plagaFieldId} className={labelClassName}>
              Plaga
            </label>

            <select
              id={plagaFieldId}
              aria-invalid={Boolean(errors.idPlaga) || undefined}
              className={`${fieldClassName} ${errors.idPlaga ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
              {...register('idPlaga', {
                required: 'Selecciona una plaga.',
              })}
            >
              <option value={''}>Selecciona una plaga</option>

              {plagas.map((plaga) => (
                <option key={plaga.id} value={plaga.id}>
                  {plaga.nombre}
                </option>
              ))}
            </select>

            {errors.idPlaga && (
              <p className={'mt-1 text-xs text-rose-600'} role={'alert'}>
                {errors.idPlaga.message}
              </p>
            )}
          </div>

          <TextField
            label={'Conteo'}
            type={'number'}
            inputMode={'numeric'}
            min={0}
            max={50}
            step={1}
            error={errors.conteo?.message}
            {...register('conteo', {
              valueAsNumber: true,
              required: 'Ingresa el conteo.',
              min: {
                value: 0,
                message: 'El conteo no puede ser negativo.',
              },
              max: {
                value: 50,
                message: 'El conteo no puede ser mayor a 50.',
              },
              validate: (value) =>
                Number.isInteger(value) || 'El conteo debe ser un entero.',
            })}
          />
        </div>

        <div className={'min-w-0'}>
          <label htmlFor={observacionFieldId} className={labelClassName}>
            Observación
          </label>

          <textarea
            id={observacionFieldId}
            rows={4}
            maxLength={MAX_OBSERVACION_LENGTH}
            aria-invalid={Boolean(errors.observacion) || undefined}
            className={`${fieldClassName} resize-y ${errors.observacion ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
            placeholder={'Describe lo observado en el lote...'}
            {...register('observacion', {
              required: 'Escribe una observación.',
              maxLength: {
                value: MAX_OBSERVACION_LENGTH,
                message: `Máximo ${MAX_OBSERVACION_LENGTH} caracteres.`,
              },
              validate: (value) =>
                value.trim().length > 0 || 'Escribe una observación.',
            })}
          />

          {errors.observacion && (
            <p className={'mt-1 text-xs text-rose-600'} role={'alert'}>
              {errors.observacion.message}
            </p>
          )}
        </div>

        <div>
          <span className={labelClassName}>Imágenes</span>

          <label
            htmlFor={archivosFieldId}
            className={
              'mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/40'
            }
          >
            <FontAwesomeIcon
              icon={faImages}
              aria-hidden={'true'}
              className={'size-5 text-indigo-600'}
            />

            <span className={'text-sm font-semibold text-slate-700'}>
              Seleccionar imágenes
            </span>

            <span className={'text-xs text-slate-500'}>
              Hasta {MAX_FILES} imágenes
            </span>
          </label>

          <input
            id={archivosFieldId}
            type={'file'}
            accept={'image/*'}
            multiple={true}
            className={'sr-only'}
            {...register('archivos', { validate: validateFiles(MAX_FILES) })}
          />

          {errors.archivos && (
            <p className={'mt-1 text-xs text-rose-600'} role={'alert'}>
              {errors.archivos.message}
            </p>
          )}

          {files.length > 0 && (
            <ul className={'mt-3 space-y-1.5'}>
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className={
                    'flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700'
                  }
                >
                  <span className={'min-w-0 truncate'}>{file.name}</span>

                  <span className={'shrink-0 text-xs text-slate-400'}>
                    {formatFileSize(file.size)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className={
            'flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end'
          }
        >
          <Button variant={'secondary'} onClick={goToMap}>
            Cancelar
          </Button>

          <Button type={'submit'} size={'lg'} disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar monitoreo'}
          </Button>
        </div>
      </form>
    </section>
  );
}
