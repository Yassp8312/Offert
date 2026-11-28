import { useEffect, useState, type FormEvent } from 'react';
import { clienteNavegador, type Casa, type Foto } from '../../lib/supabase';
import { ESTADOS, EXTRAS, MONEDAS, MUNICIPIOS_HABANA, NEGOCIO, OPERACIONES, PERIODOS, PROVINCIAS, TIPOS } from '../../lib/config';
import { limpiarTexto, numeroWhatsapp, slugify } from '../../lib/formato';
import { leerAnuncio } from '../../lib/pegarAnuncio';
import Fotos, { type ItemFoto } from './Fotos';

type Props = { id: string | null; onListo: (mensaje: string) => void; onCancelar: () => void };

type Datos = {
  titulo: string; descripcion: string; operacion: string; tipo: string; estado: string;
  destacada: boolean; publicada: boolean; provincia: string; municipio: string; localidad: string;
  habitaciones: string; banos: string; superficie: string; precio: string; moneda: string; periodo: string;
  extras: string[]; telefonos: string; whatsapp: string;
};

const VACIO: Datos = {
  titulo: '', descripcion: '', operacion: 'venta', tipo: 'casa', estado: 'disponible',
  destacada: false, publicada: true, provincia: 'La Habana', municipio: '', localidad: '',
  habitaciones: '', banos: '', superficie: '', precio: '', moneda: 'USD', periodo: 'mes',
  extras: [], telefonos: NEGOCIO.telefonos.join(', '), whatsapp: NEGOCIO.whatsapp,
};

const aTexto = (n: number | null | undefined) => (n == null ? '' : String(n));
const aNumero = (s: string) => { const n = Number(String(s).replace(/,/g, '')); return s.trim() === '' || Number.isNaN(n) ? null : n; };

export default function FormCasa({ id, onListo, onCancelar }: Props) {
  const sb = clienteNavegador();
  const [d, setD] = useState<Datos>(VACIO);
  const [fotos, setFotos] = useState<ItemFoto[]>([]);
  const [fotosOriginales, setFotosOriginales] = useState<Foto[]>([]);
  const [ref, setRef] = useState<number | null>(null);
  const [cargando, setCargando] = useState(!!id);
  const [guardando, setGuardando] = useState('');
  const [error, setError] = useState('');
  const [anuncio, setAnuncio] = useState('');
  const [leido, setLeido] = useState('');
  const [extraNuevo, setExtraNuevo] = useState('');

  useEffect(() => {
    if (!id) return;
    sb.from('casas').select('*, fotos(*)').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) { setError('No se encontró la propiedad.'); setCargando(false); return; }
      const c = data as Casa;
      setRef(c.ref);
      setD({
        titulo: c.titulo, descripcion: c.descripcion, operacion: c.operacion, tipo: c.tipo, estado: c.estado,
        destacada: c.destacada, publicada: c.publicada, provincia: c.provincia, municipio: c.municipio ?? '',
        localidad: c.localidad ?? '', habitaciones: aTexto(c.habitaciones), banos: aTexto(c.banos),
        superficie: aTexto(c.superficie), precio: aTexto(c.precio), moneda: c.moneda, periodo: c.periodo ?? 'mes',
        extras: c.extras ?? [], telefonos: (c.telefonos ?? []).join(', '), whatsapp: c.whatsapp ?? '',
      });
      const fs = [...(c.fotos ?? [])].sort((a, b) => a.orden - b.orden);
      setFotosOriginales(fs);
      setFotos(fs.map((f) => ({ key: f.id, tipo: 'existente', foto: f })));
      setCargando(false);
    });
  }, [id]);

  // Avisar si se va con cambios sin guardar
  const [sucio, setSucio] = useState(false);
  useEffect(() => {
    if (!sucio) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [sucio]);

  const set = <K extends keyof Datos>(k: K, v: Datos[K]) => { setD((x) => ({ ...x, [k]: v })); setSucio(true); };
  const toggleExtra = (e: string) => set('extras', d.extras.includes(e) ? d.extras.filter((x) => x !== e) : [...d.extras, e]);

  function rellenarDesdeAnuncio() {
    if (!anuncio.trim()) return;
    const a = leerAnuncio(anuncio);
    const encontrados: string[] = [];
    setD((x) => {
      const n = { ...x };
      const poner = <K extends keyof Datos>(k: K, v: Datos[K] | undefined, etiqueta: string) => {
        if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) return;
        n[k] = v; encontrados.push(etiqueta);
      };
      poner('titulo', a.titulo, 'título');
      poner('descripcion', a.descripcion, 'descripción');
      poner('operacion', a.operacion, 'operación');
      poner('tipo', a.tipo, 'tipo');
      poner('provincia', a.provincia, 'provincia');
      poner('municipio', a.municipio, 'municipio');
      poner('localidad', a.localidad, 'zona');
      poner('habitaciones', aTexto(a.habitaciones), 'habitaciones');
      poner('banos', aTexto(a.banos), 'baños');
      poner('superficie', aTexto(a.superficie), 'm²');
      poner('precio', aTexto(a.precio), 'precio');
      poner('moneda', a.moneda, 'moneda');
      poner('periodo', a.periodo, 'periodo');
      poner('telefonos', a.telefonos?.join(', '), 'teléfonos');
      poner('whatsapp', a.whatsapp, 'WhatsApp');
      if (a.extras?.length) { n.extras = [...new Set([...x.extras, ...a.extras])]; encontrados.push(`${a.extras.length} extras`); }
      return n;
    });
    setSucio(true);
    setLeido(encontrados.length ? `Listo. Encontré: ${encontrados.join(', ')}. Revisa que todo esté bien.` : 'No encontré datos; rellena a mano.');
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!d.titulo.trim()) return setError('Ponle un título.');
    const casaId = id ?? crypto.randomUUID();
    const titulo = limpiarTexto(d.titulo).trim();
    const telefonos = d.telefonos.split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);
    const fila = {
      id: casaId,
      titulo,
      slug: slugify(d.localidad && !titulo.toLowerCase().includes(d.localidad.trim().toLowerCase()) ? `${titulo} ${d.localidad}` : titulo),
      descripcion: limpiarTexto(d.descripcion).trim(),
      operacion: d.operacion, tipo: d.tipo, estado: d.estado, destacada: d.destacada, publicada: d.publicada,
      provincia: d.provincia, municipio: d.municipio.trim() || null, localidad: d.localidad.trim() || null,
      habitaciones: aNumero(d.habitaciones), banos: aNumero(d.banos), superficie: aNumero(d.superficie),
      precio: aNumero(d.precio), moneda: d.moneda, periodo: d.operacion === 'alquiler' ? d.periodo : null,
      extras: d.extras, telefonos, whatsapp: numeroWhatsapp(d.whatsapp || telefonos[0]) || null,
    };

    try {
      setGuardando('Guardando datos…');
      const { error: e1 } = id
        ? await sb.from('casas').update(fila).eq('id', id)
        : await sb.from('casas').insert(fila);
      if (e1) throw e1;

      // Fotos quitadas
      const quedan = new Set(fotos.filter((f) => f.tipo === 'existente').map((f) => (f as any).foto.id));
      const quitadas = fotosOriginales.filter((f) => !quedan.has(f.id));
      if (quitadas.length) {
        setGuardando('Quitando fotos…');
        await sb.storage.from('fotos').remove(quitadas.flatMap((f) => [f.path, f.thumb_path]));
        await sb.from('fotos').delete().in('id', quitadas.map((f) => f.id));
      }

      // Subir nuevas y ordenar
      const nuevas = fotos.filter((f) => f.tipo === 'nueva').length;
      let subidas = 0;
      for (let i = 0; i < fotos.length; i++) {
        const it = fotos[i];
        if (it.tipo === 'existente') {
          if (it.foto.orden !== i) await sb.from('fotos').update({ orden: i }).eq('id', it.foto.id);
          continue;
        }
        subidas++;
        setGuardando(`Subiendo foto ${subidas} de ${nuevas}…`);
        const base = `casas/${casaId}/${crypto.randomUUID()}`;
        const tipo = it.datos.ext === 'webp' ? 'image/webp' : 'image/jpeg';
        const path = `${base}.${it.datos.ext}`;
        const thumb = `${base}_t.${it.datos.ext}`;
        const opts = { contentType: tipo, cacheControl: '31536000', upsert: false };
        const [r1, r2] = await Promise.all([
          sb.storage.from('fotos').upload(path, it.datos.full, opts),
          sb.storage.from('fotos').upload(thumb, it.datos.thumb, opts),
        ]);
        if (r1.error) throw r1.error;
        if (r2.error) throw r2.error;
        const { error: e3 } = await sb.from('fotos').insert({
          casa_id: casaId, path, thumb_path: thumb, orden: i, ancho: it.datos.ancho, alto: it.datos.alto,
        });
        if (e3) throw e3;
      }
      setSucio(false);
      onListo(id ? 'Cambios guardados' : 'Propiedad publicada');
    } catch (err: any) {
      setError('Algo falló al guardar: ' + (err?.message ?? err) + '. Revisa la conexión e intenta de nuevo.');
      setGuardando('');
    }
  }

  if (cargando) return <p>Cargando…</p>;

  const extrasTodos = [...new Set([...EXTRAS, ...d.extras])];

  return (
    <form className="ad-form" onSubmit={guardar}>
      <div className="ad-barra">
        <button type="button" className="ad-link" onClick={() => (!sucio || confirm('Hay cambios sin guardar. ¿Salir igual?')) && onCancelar()}>← Volver</button>
        <h1 style={{ margin: 0, fontSize: '1.6rem' }}>{id ? `Editar Ref. ${ref}` : 'Nueva propiedad'}</h1>
      </div>

      <details className="ad-bloque ad-pegar" open={!id}>
        <summary style={{ cursor: 'pointer' }}><h2 style={{ display: 'inline' }}>⚡ Pegar anuncio</h2></summary>
        <p className="ayuda" style={{ marginTop: '.6rem' }}>Pega aquí el anuncio tal como lo mandas por WhatsApp y toca “Rellenar”. Después revisa los campos.</p>
        <textarea rows={7} value={anuncio} onChange={(e) => setAnuncio(e.target.value)} placeholder="🏡 CASA EN VENTA EN GUANABO 🏡&#10;3 habitaciones, 2 baños…&#10;💰 Precio: $120,000 USD" />
        <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primario" onClick={rellenarDesdeAnuncio} disabled={!anuncio.trim()}>Rellenar formulario</button>
          {leido && <span className="ad-ok" style={{ flex: 1 }}>{leido}</span>}
        </div>
      </details>

      <section className="ad-bloque">
        <h2>Fotos</h2>
        <p className="ayuda">La primera es la portada. Se comprimen solas antes de subir, así que puedes usar las fotos del celular directamente.</p>
        <Fotos items={fotos} setItems={(f) => { setFotos(f); setSucio(true); }} />
      </section>

      <section className="ad-bloque">
        <h2>Lo básico</h2>
        <label>Título<input required value={d.titulo} onChange={(e) => set('titulo', e.target.value)} placeholder="Casa independiente con piscina en Guanabo" maxLength={140} /></label>
        <div className="ad-rejilla">
          <label>Operación
            <select value={d.operacion} onChange={(e) => set('operacion', e.target.value)}>
              {Object.entries(OPERACIONES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </label>
          <label>Tipo
            <select value={d.tipo} onChange={(e) => set('tipo', e.target.value)}>
              {Object.entries(TIPOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </label>
          <label>Estado
            <select value={d.estado} onChange={(e) => set('estado', e.target.value)}>
              {Object.entries(ESTADOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </label>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <label className="ad-toggle"><input type="checkbox" checked={d.publicada} onChange={(e) => set('publicada', e.target.checked)} /> Publicada (visible en la web)</label>
          <label className="ad-toggle"><input type="checkbox" checked={d.destacada} onChange={(e) => set('destacada', e.target.checked)} /> Destacada en el inicio</label>
        </div>
      </section>

      <section className="ad-bloque">
        <h2>Precio y características</h2>
        <div className="ad-rejilla">
          <label>Precio<input inputMode="numeric" value={d.precio} onChange={(e) => set('precio', e.target.value)} placeholder="120000" /></label>
          <label>Moneda
            <select value={d.moneda} onChange={(e) => set('moneda', e.target.value)}>
              {MONEDAS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          {d.operacion === 'alquiler' && (
            <label>Por
              <select value={d.periodo} onChange={(e) => set('periodo', e.target.value)}>
                {Object.entries(PERIODOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
            </label>
          )}
          <label>Habitaciones<input type="number" min={0} max={50} value={d.habitaciones} onChange={(e) => set('habitaciones', e.target.value)} /></label>
          <label>Baños<input type="number" min={0} max={50} value={d.banos} onChange={(e) => set('banos', e.target.value)} /></label>
          <label>Superficie (m²)<input inputMode="decimal" value={d.superficie} onChange={(e) => set('superficie', e.target.value)} /></label>
        </div>
        <div>
          <span style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--gris)' }}>Extras</span>
          <div className="ad-chips" style={{ marginTop: '.4rem' }}>
            {extrasTodos.map((e) => (
              <button type="button" key={e} aria-pressed={d.extras.includes(e)} onClick={() => toggleExtra(e)}>{e}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '.5rem', marginTop: '.6rem', maxWidth: 420 }}>
            <input value={extraNuevo} onChange={(e) => setExtraNuevo(e.target.value)} placeholder="Otro extra…"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (extraNuevo.trim()) { set('extras', [...new Set([...d.extras, extraNuevo.trim()])]); setExtraNuevo(''); } } }} />
            <button type="button" className="btn btn-borde btn-chico" onClick={() => { if (extraNuevo.trim()) { set('extras', [...new Set([...d.extras, extraNuevo.trim()])]); setExtraNuevo(''); } }}>Añadir</button>
          </div>
        </div>
      </section>

      <section className="ad-bloque">
        <h2>Ubicación</h2>
        <p className="ayuda">No pongas la dirección exacta: basta con la zona.</p>
        <div className="ad-rejilla">
          <label>Provincia
            <select value={d.provincia} onChange={(e) => set('provincia', e.target.value)}>
              {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>Municipio
            <input list="municipios" value={d.municipio} onChange={(e) => set('municipio', e.target.value)} placeholder="La Habana del Este" />
            <datalist id="municipios">{MUNICIPIOS_HABANA.map((m) => <option key={m} value={m} />)}</datalist>
          </label>
          <label>Zona / reparto<input value={d.localidad} onChange={(e) => set('localidad', e.target.value)} placeholder="Guanabo" /></label>
        </div>
      </section>

      <section className="ad-bloque">
        <h2>Descripción</h2>
        <p className="ayuda">Escríbela como quieras: emojis, listas, saltos de línea… se ve tal cual.</p>
        <textarea rows={12} value={d.descripcion} onChange={(e) => set('descripcion', e.target.value)} />
      </section>

      <section className="ad-bloque">
        <h2>Contacto de esta propiedad</h2>
        <div className="ad-rejilla">
          <label>Teléfonos (separados por coma)<input value={d.telefonos} onChange={(e) => set('telefonos', e.target.value)} /></label>
          <label>WhatsApp<input value={d.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="+53 5 1484216" /></label>
        </div>
      </section>

      {error && <div className="ad-error">{error}</div>}
      <div className="ad-guardar">
        {guardando && <span style={{ alignSelf: 'center', color: 'var(--gris)' }}>{guardando}</span>}
        <button type="button" className="btn btn-borde" onClick={() => (!sucio || confirm('Hay cambios sin guardar. ¿Salir igual?')) && onCancelar()} disabled={!!guardando}>Cancelar</button>
        <button className="btn btn-primario" disabled={!!guardando}>{id ? 'Guardar cambios' : 'Publicar propiedad'}</button>
      </div>
    </form>
  );
}
