import { useEffect, useMemo, useState } from 'react';
import { clienteNavegador, urlFoto, type Casa } from '../../lib/supabase';
import { ESTADOS } from '../../lib/config';
import { formatoPrecio, primeraFoto, urlCasa } from '../../lib/formato';

type Props = { onNueva: () => void; onEditar: (id: string) => void; avisar: (m: string) => void };

export default function ListaCasas({ onNueva, onEditar, avisar }: Props) {
  const sb = clienteNavegador();
  const [casas, setCasas] = useState<Casa[] | null>(null);
  const [error, setError] = useState('');
  const [busca, setBusca] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  async function cargar() {
    const { data, error } = await sb.from('casas')
      .select('id,ref,slug,titulo,precio,moneda,periodo,estado,publicada,destacada,visitas,localidad,municipio,updated_at,fotos(thumb_path,orden)')
      .order('updated_at', { ascending: false });
    if (error) setError(error.message);
    setCasas((data ?? []) as unknown as Casa[]);
  }
  useEffect(() => { cargar(); }, []);

  async function cambiar(c: Casa, campos: Partial<Casa>) {
    setCasas((l) => l?.map((x) => (x.id === c.id ? { ...x, ...campos } : x)) ?? null);
    const { error } = await sb.from('casas').update(campos).eq('id', c.id);
    if (error) { avisar('No se pudo guardar: ' + error.message); cargar(); }
    else avisar('Guardado');
  }

  async function borrar(c: Casa) {
    if (!confirm(`¿Borrar "${c.titulo}" (Ref. ${c.ref}) y todas sus fotos? No se puede deshacer.`)) return;
    const { data: fotos } = await sb.from('fotos').select('path,thumb_path').eq('casa_id', c.id);
    const rutas = (fotos ?? []).flatMap((f) => [f.path, f.thumb_path]);
    if (rutas.length) await sb.storage.from('fotos').remove(rutas);
    const { error } = await sb.from('casas').delete().eq('id', c.id);
    if (error) return avisar('No se pudo borrar: ' + error.message);
    setCasas((l) => l?.filter((x) => x.id !== c.id) ?? null);
    avisar('Propiedad borrada');
  }

  const visibles = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (casas ?? []).filter((c) =>
      (!filtroEstado || (filtroEstado === 'oculta' ? !c.publicada : c.estado === filtroEstado)) &&
      (!q || `${c.ref} ${c.titulo} ${c.localidad ?? ''} ${c.municipio ?? ''}`.toLowerCase().includes(q)));
  }, [casas, busca, filtroEstado]);

  const cuenta = (e: string) => (casas ?? []).filter((c) => c.estado === e).length;

  return (
    <div>
      <div className="ad-barra">
        <h1 style={{ margin: 0, fontSize: '1.7rem', flex: 1 }}>Propiedades</h1>
        <button className="btn btn-primario" onClick={onNueva}>+ Nueva propiedad</button>
      </div>
      {casas && (
        <div className="ad-resumen">
          <span><b>{casas.length}</b> en total</span>
          <span><b>{cuenta('disponible')}</b> disponibles</span>
          <span><b>{cuenta('reservada')}</b> reservadas</span>
          <span><b>{cuenta('vendida')}</b> vendidas</span>
        </div>
      )}
      <div className="ad-barra">
        <input type="search" placeholder="Buscar por título, zona o Ref." value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Todas</option>
          {Object.entries(ESTADOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          <option value="oculta">Ocultas</option>
        </select>
      </div>
      {error && <div className="ad-error">{error}</div>}
      {casas === null && <p>Cargando…</p>}
      {casas?.length === 0 && (
        <div className="vacio">
          <p>Todavía no hay propiedades. Empieza pegando un anuncio de WhatsApp.</p>
          <button className="btn btn-primario" onClick={onNueva}>Publicar la primera</button>
        </div>
      )}
      <div className="ad-lista">
        {visibles.map((c) => (
          <div className="ad-fila" key={c.id}>
            <img src={urlFoto(primeraFoto(c.fotos)?.thumb_path)} alt="" loading="lazy" />
            <div className="ad-fila-info">
              <b title={c.titulo}>{c.titulo}</b>
              <small>
                Ref. {c.ref} · {formatoPrecio(c.precio, c.moneda, c.periodo)} · {c.visitas} visitas
                {' '}{!c.publicada && <span className="ad-chip oculta">Oculta</span>}
                {' '}{c.destacada && <span className="ad-chip">Destacada</span>}
              </small>
            </div>
            <div className="ad-fila-acciones">
              <select value={c.estado} onChange={(e) => cambiar(c, { estado: e.target.value })} aria-label="Estado">
                {Object.entries(ESTADOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
              <label className="ad-toggle"><input type="checkbox" checked={c.publicada} onChange={(e) => cambiar(c, { publicada: e.target.checked })} /> Publicada</label>
              <label className="ad-toggle"><input type="checkbox" checked={c.destacada} onChange={(e) => cambiar(c, { destacada: e.target.checked })} /> Destacada</label>
              <a className="btn btn-borde btn-chico" href={urlCasa(c)} target="_blank" rel="noopener">Ver</a>
              <button className="btn btn-marino btn-chico" onClick={() => onEditar(c.id)}>Editar</button>
              <button className="btn btn-chico" style={{ background: '#fbe7e3', color: '#8a2a12' }} onClick={() => borrar(c)}>Borrar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
