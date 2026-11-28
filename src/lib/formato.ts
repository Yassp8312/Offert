import { NEGOCIO, OPERACIONES, PERIODOS, TIPOS } from './config';

const INVISIBLES = /[​-‏‪-‮⁠-⁤⁦-⁩﻿­]/g;

/** Quita los caracteres invisibles que se cuelan al copiar de WhatsApp. */
export function limpiarTexto(t: string) {
  return (t ?? '').replace(INVISIBLES, '').replace(/\r\n/g, '\n');
}

export function slugify(t: string) {
  return limpiarTexto(t)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

export function formatoPrecio(precio: number | null, moneda = 'USD', periodo?: string | null) {
  if (precio == null) return 'Precio a consultar';
  const n = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(precio);
  const simbolo = moneda === 'EUR' ? '€' : '$';
  const per = periodo ? ` / ${PERIODOS[periodo] ?? periodo}` : '';
  return `${simbolo}${n} ${moneda}${per}`;
}

export const nombreOperacion = (o: string) => OPERACIONES[o] ?? o;
export const nombreTipo = (t: string) => TIPOS[t] ?? t;

export function ubicacion(c: { localidad?: string | null; municipio?: string | null; provincia?: string | null }) {
  return [c.localidad, c.municipio, c.provincia].filter(Boolean).join(', ');
}

export function urlCasa(c: { ref: number; slug?: string | null }) {
  return `/casa/${c.ref}${c.slug ? '/' + c.slug : ''}`;
}

/** "+53 5 1484216" -> "5351484216"; "05 4495104" -> "5354495104" */
export function numeroWhatsapp(tel?: string | null) {
  if (!tel) return '';
  let d = tel.replace(/\D/g, '');
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length === 8) d = '53' + d;
  return d;
}

export function enlaceWhatsapp(numero: string | null | undefined, mensaje: string) {
  const n = numeroWhatsapp(numero) || NEGOCIO.whatsapp;
  return `https://wa.me/${n}?text=${encodeURIComponent(mensaje)}`;
}

export function enlaceTel(tel: string) {
  const d = numeroWhatsapp(tel);
  return `tel:+${d}`;
}

export function resumen(t: string, max = 160) {
  const limpio = limpiarTexto(t).replace(/\s+/g, ' ').trim();
  return limpio.length > max ? limpio.slice(0, max - 1).trimEnd() + '…' : limpio;
}

export function primeraFoto<T extends { orden: number }>(fotos?: T[] | null): T | undefined {
  if (!fotos?.length) return undefined;
  return [...fotos].sort((a, b) => a.orden - b.orden)[0];
}
