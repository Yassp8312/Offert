import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { clienteNavegador } from '../../lib/supabase';
import Login from './Login';
import ListaCasas from './ListaCasas';
import FormCasa from './FormCasa';

type Ruta = { vista: 'lista' } | { vista: 'form'; id: string | null };

function leerRuta(): Ruta {
  const h = location.hash;
  if (h === '#/nueva') return { vista: 'form', id: null };
  const m = h.match(/^#\/editar\/([\w-]+)$/);
  if (m) return { vista: 'form', id: m[1] };
  return { vista: 'lista' };
}

export default function AdminApp() {
  const sb = clienteNavegador();
  const [sesion, setSesion] = useState<Session | null | undefined>(undefined);
  const [esAdmin, setEsAdmin] = useState<boolean | null>(null);
  const [ruta, setRuta] = useState<Ruta>(leerRuta());
  const [aviso, setAviso] = useState('');
  const [recuperando, setRecuperando] = useState(false);
  const [claveNueva, setClaveNueva] = useState('');

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setSesion(data.session));
    const { data } = sb.auth.onAuthStateChange((evento, s) => {
      setSesion(s);
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true);
    });
    const alCambiar = () => setRuta(leerRuta());
    window.addEventListener('hashchange', alCambiar);
    return () => { data.subscription.unsubscribe(); window.removeEventListener('hashchange', alCambiar); };
  }, []);

  useEffect(() => {
    if (!sesion) { setEsAdmin(null); return; }
    sb.from('admins').select('user_id').eq('user_id', sesion.user.id).maybeSingle()
      .then(({ data }) => setEsAdmin(!!data));
  }, [sesion?.user.id]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(''), 3000);
    return () => clearTimeout(t);
  }, [aviso]);

  if (sesion === undefined) return <p className="contenedor ad-main">Cargando…</p>;
  if (!sesion) return <Login />;

  const ir = (h: string) => { location.hash = h; };

  if (recuperando) {
    return (
      <form className="ad-login panel" onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await sb.auth.updateUser({ password: claveNueva });
        if (error) return setAviso('No se pudo cambiar: ' + error.message);
        setRecuperando(false); setAviso('Contraseña cambiada');
      }}>
        <h1 style={{ fontSize: '1.5rem' }}>Nueva contraseña</h1>
        <label>Contraseña nueva<input type="password" minLength={8} required autoComplete="new-password" value={claveNueva} onChange={(e) => setClaveNueva(e.target.value)} /></label>
        <button className="btn btn-primario">Guardar</button>
        {aviso && <div className="ad-error">{aviso}</div>}
      </form>
    );
  }

  return (
    <>
      <header className="ad-top">
        <div className="contenedor">
          <a href="#/" style={{ textDecoration: 'none' }}><b style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem' }}>Ofert<span style={{ color: 'var(--terracota)' }}>tt</span></b> · Panel</a>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <a href="/" target="_blank" rel="noopener">Ver web ↗</a>
            <button className="ad-link" style={{ color: '#fff' }} onClick={() => sb.auth.signOut()}>Salir</button>
          </div>
        </div>
      </header>
      <main className="contenedor ad-main">
        {esAdmin === null && <p>Comprobando permisos…</p>}
        {esAdmin === false && (
          <div className="ad-error">
            Esta cuenta ({sesion.user.email}) no tiene permisos de administrador. Pídele a Jorge que la active.
          </div>
        )}
        {esAdmin && ruta.vista === 'lista' && <ListaCasas onNueva={() => ir('#/nueva')} onEditar={(id) => ir(`#/editar/${id}`)} avisar={setAviso} />}
        {esAdmin && ruta.vista === 'form' && (
          <FormCasa key={ruta.id ?? 'nueva'} id={ruta.id} onListo={(m) => { setAviso(m); ir('#/'); }} onCancelar={() => ir('#/')} />
        )}
      </main>
      {aviso && <div className="ad-toast" role="status">{aviso}</div>}
    </>
  );
}
