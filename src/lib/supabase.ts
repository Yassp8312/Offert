import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Claves PÚBLICAS (publishable): pueden ir en el navegador, la seguridad la dan las políticas RLS.
// Se pueden sobrescribir con un .env (ver .env.example).
export const SUPABASE_URL = (import.meta.env.PUBLIC_SUPABASE_URL as string) || 'https://tnjxzacufqwprsvsqdis.supabase.co';
export const SUPABASE_KEY = (import.meta.env.PUBLIC_SUPABASE_KEY as string) || 'sb_publishable_HxdNGEua7P9Pront0sj81Q_Caes7yZr';

/** Cliente para el servidor (páginas públicas): sin sesión. */
export function clientePublico() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let navegador: SupabaseClient<any> | null = null;
/** Cliente para el panel admin (navegador): guarda la sesión de Gaby. */
export function clienteNavegador() {
  if (!navegador) navegador = createClient<any>(SUPABASE_URL, SUPABASE_KEY);
  return navegador;
}

export function urlFoto(path?: string | null) {
  if (!path) return '/sin-foto.svg';
  return `${SUPABASE_URL}/storage/v1/object/public/fotos/${path}`;
}

export type Foto = {
  id: string;
  casa_id: string;
  path: string;
  thumb_path: string;
  orden: number;
  ancho?: number | null;
  alto?: number | null;
};

export type Casa = {
  id: string;
  ref: number;
  slug: string;
  titulo: string;
  descripcion: string;
  operacion: string;
  tipo: string;
  provincia: string;
  municipio: string | null;
  localidad: string | null;
  habitaciones: number | null;
  banos: number | null;
  superficie: number | null;
  precio: number | null;
  moneda: string;
  periodo: string | null;
  extras: string[];
  telefonos: string[];
  whatsapp: string | null;
  estado: string;
  destacada: boolean;
  publicada: boolean;
  visitas: number;
  created_at: string;
  updated_at: string;
  fotos?: Foto[];
};

/** Campos para tarjetas del catálogo + primera foto */
export const SELECT_TARJETA =
  'id,ref,slug,titulo,operacion,tipo,provincia,municipio,localidad,habitaciones,banos,superficie,precio,moneda,periodo,estado,destacada,created_at,fotos(thumb_path,orden)';
