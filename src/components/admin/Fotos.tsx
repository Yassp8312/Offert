import { useRef, useState } from 'react';
import { urlFoto, type Foto } from '../../lib/supabase';
import { prepararFoto, kb, type FotoComprimida } from '../../lib/comprimir';

export type ItemFoto =
  | { key: string; tipo: 'existente'; foto: Foto }
  | { key: string; tipo: 'nueva'; datos: FotoComprimida; preview: string };

type Props = { items: ItemFoto[]; setItems: (f: (prev: ItemFoto[]) => ItemFoto[]) => void; max?: number };

export default function Fotos({ items, setItems, max = 30 }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [procesando, setProcesando] = useState<{ hechas: number; total: number } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState('');

  async function agregar(archivos: FileList | File[]) {
    setError('');
    const lista = [...archivos].filter((f) => f.type.startsWith('image/'));
    const libres = max - items.length;
    if (lista.length > libres) setError(`Máximo ${max} fotos por propiedad. Se agregan las primeras ${Math.max(0, libres)}.`);
    const aProcesar = lista.slice(0, Math.max(0, libres));
    if (!aProcesar.length) return;
    setProcesando({ hechas: 0, total: aProcesar.length });
    for (const archivo of aProcesar) {
      try {
        const datos = await prepararFoto(archivo);
        const item: ItemFoto = { key: crypto.randomUUID(), tipo: 'nueva', datos, preview: URL.createObjectURL(datos.thumb) };
        setItems((prev) => [...prev, item]);
      } catch {
        setError(`No se pudo procesar "${archivo.name}". Prueba con otra foto.`);
      }
      setProcesando((p) => (p ? { ...p, hechas: p.hechas + 1 } : p));
    }
    setProcesando(null);
  }

  const mover = (i: number, d: number) => setItems((prev) => {
    const j = i + d;
    if (j < 0 || j >= prev.length) return prev;
    const n = [...prev];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  const portada = (i: number) => setItems((prev) => [prev[i], ...prev.filter((_, k) => k !== i)]);
  const quitar = (i: number) => setItems((prev) => prev.filter((_, k) => k !== i));

  const pesoTotal = items.reduce((s, it) => s + (it.tipo === 'nueva' ? it.datos.full.size : 0), 0);
  const pesoOriginal = items.reduce((s, it) => s + (it.tipo === 'nueva' ? it.datos.pesoOriginal : 0), 0);

  return (
    <div style={{ display: 'grid', gap: '.7rem' }}>
      {error && <div className="ad-error">{error}</div>}
      {procesando && <div className="ad-ok">Comprimiendo fotos… {procesando.hechas} de {procesando.total}</div>}
      {pesoOriginal > 0 && (
        <p className="ayuda" style={{ margin: 0, color: 'var(--gris)', fontSize: '.85rem' }}>
          Fotos nuevas: {kb(pesoOriginal)} → {kb(pesoTotal)} después de comprimir.
        </p>
      )}
      <div className="ad-fotos">
        {items.map((it, i) => (
          <div className={`ad-foto${i === 0 ? ' portada' : ''}`} key={it.key}>
            <img src={it.tipo === 'nueva' ? it.preview : urlFoto(it.foto.thumb_path)} alt={`Foto ${i + 1}`} />
            {i === 0 && <span className="ad-foto-etq">Portada</span>}
            {it.tipo === 'nueva' && <span className="ad-foto-peso">{kb(it.datos.full.size)}</span>}
            <div className="ad-foto-acc">
              <span style={{ display: 'flex', gap: '.2rem' }}>
                <button type="button" onClick={() => mover(i, -1)} aria-label="Mover a la izquierda" disabled={i === 0}>←</button>
                <button type="button" onClick={() => mover(i, 1)} aria-label="Mover a la derecha" disabled={i === items.length - 1}>→</button>
              </span>
              <span style={{ display: 'flex', gap: '.2rem' }}>
                {i !== 0 && <button type="button" onClick={() => portada(i)} title="Usar como portada">★</button>}
                <button type="button" onClick={() => quitar(i)} aria-label="Quitar foto">✕</button>
              </span>
            </div>
          </div>
        ))}
        {items.length < max && (
          <div
            className={`ad-subir${arrastrando ? ' arrastrando' : ''}`}
            role="button" tabIndex={0}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); agregar(e.dataTransfer.files); }}
          >
            <span><b style={{ fontSize: '1.6rem', display: 'block' }}>+</b>Agregar fotos<br /><small>o arrástralas aquí</small></span>
          </div>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden
        onChange={(e) => { if (e.target.files) agregar(e.target.files); e.target.value = ''; }} />
    </div>
  );
}
