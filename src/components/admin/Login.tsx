import { useState, type FormEvent } from 'react';
import { clienteNavegador } from '../../lib/supabase';

export default function Login() {
  const sb = clienteNavegador();
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modo, setModo] = useState<'entrar' | 'recuperar'>('entrar');
  const [ok, setOk] = useState('');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(''); setOk(''); setCargando(true);
    if (modo === 'entrar') {
      const { error } = await sb.auth.signInWithPassword({ email, password: clave });
      if (error) setError(error.message.includes('Invalid') ? 'Correo o contraseña incorrectos.' : error.message);
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
      if (error) setError(error.message); else setOk('Te mandamos un correo para cambiar la contraseña.');
    }
    setCargando(false);
  }

  return (
    <form className="ad-login panel" onSubmit={enviar}>
      <div>
        <h1 style={{ fontSize: '1.7rem', marginBottom: '.2rem' }}>Ofert<span style={{ color: 'var(--terracota)' }}>tt</span> · Panel</h1>
        <p style={{ margin: 0, color: 'var(--gris)' }}>{modo === 'entrar' ? 'Entra para gestionar las propiedades.' : 'Recupera tu contraseña.'}</p>
      </div>
      {error && <div className="ad-error">{error}</div>}
      {ok && <div className="ad-ok">{ok}</div>}
      <label>Correo<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {modo === 'entrar' && (
        <label>Contraseña<input type="password" required autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} /></label>
      )}
      <button className="btn btn-primario" disabled={cargando}>{cargando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Enviar correo'}</button>
      <button type="button" className="ad-link" onClick={() => setModo(modo === 'entrar' ? 'recuperar' : 'entrar')}>
        {modo === 'entrar' ? '¿Olvidaste la contraseña?' : 'Volver a entrar'}
      </button>
    </form>
  );
}
