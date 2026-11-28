import imageCompression from 'browser-image-compression';

export type FotoComprimida = {
  full: Blob;
  thumb: Blob;
  ext: 'webp' | 'jpg';
  ancho: number;
  alto: number;
  pesoOriginal: number;
};

async function comprimir(file: File | Blob, maxLado: number, maxMB: number, tipo: 'image/webp' | 'image/jpeg') {
  return imageCompression(file as File, {
    maxWidthOrHeight: maxLado,
    maxSizeMB: maxMB,
    fileType: tipo,
    initialQuality: 0.8,
    useWebWorker: true,
  });
}

/**
 * Foto de celular de 4-5 MB -> ~150-350 KB (máx. 1600 px) + miniatura ~40 KB (520 px).
 * Si el navegador no sabe hacer WebP (Safari viejo), cae a JPEG.
 */
export async function prepararFoto(file: File): Promise<FotoComprimida> {
  let tipo: 'image/webp' | 'image/jpeg' = 'image/webp';
  let full = await comprimir(file, 1600, 0.35, tipo);
  if (full.type !== 'image/webp') {
    tipo = 'image/jpeg';
    full = await comprimir(file, 1600, 0.35, tipo);
  }
  const thumb = await comprimir(full, 520, 0.05, tipo);
  let ancho = 1600, alto = 1000;
  try {
    const bmp = await createImageBitmap(full);
    ancho = bmp.width; alto = bmp.height; bmp.close();
  } catch { /* sin dimensiones, no pasa nada */ }
  return { full, thumb, ext: tipo === 'image/webp' ? 'webp' : 'jpg', ancho, alto, pesoOriginal: file.size };
}

export const kb = (bytes: number) => bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
