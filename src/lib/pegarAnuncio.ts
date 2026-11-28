// Lee un anuncio escrito para WhatsApp y saca los datos que pueda.
// Lo que no encuentre lo deja vacío; Gaby revisa antes de guardar.
import { EXTRAS, LOCALIDADES_HABANA, MUNICIPIOS_HABANA, PROVINCIAS } from './config';
import { limpiarTexto, numeroWhatsapp } from './formato';

export type DatosAnuncio = {
  titulo?: string;
  descripcion?: string;
  operacion?: string;
  tipo?: string;
  provincia?: string;
  municipio?: string;
  localidad?: string;
  habitaciones?: number;
  banos?: number;
  superficie?: number;
  precio?: number;
  moneda?: string;
  periodo?: string;
  telefonos?: string[];
  whatsapp?: string;
  extras?: string[];
};

const sinAcentos = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Emojis y símbolos decorativos al inicio/fin de una línea
const DECORACION = /^[\p{Extended_Pictographic}\p{Emoji_Presentation}️⃣*•\-–—\s]+|[\p{Extended_Pictographic}\p{Emoji_Presentation}️⃣*•\-–—\s]+$/gu;

function numero(txt: string) {
  // "120,000" / "120.000" / "120 000" -> 120000 ; "392.5" -> 392.5
  const t = txt.trim().replace(/\s/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ''));
  return Number(t.replace(',', '.'));
}

function capitalizarTitulo(t: string) {
  // Si viene TODO EN MAYÚSCULAS, lo pasamos a tipo oración
  const letras = t.replace(/[^\p{L}]/gu, '');
  if (letras && letras === letras.toUpperCase()) {
    let lower = t.toLowerCase();
    lower = lower.charAt(0).toUpperCase() + lower.slice(1);
    // Devolver mayúsculas a lugares conocidos
    const lugares = [...Object.keys(LOCALIDADES_HABANA), ...MUNICIPIOS_HABANA, ...PROVINCIAS];
    for (const lugar of lugares) {
      const re = new RegExp(`\\b${lugar.toLowerCase()}\\b`, 'g');
      lower = lower.replace(re, lugar);
    }
    return lower;
  }
  return t;
}

const PALABRAS_EXTRAS: [RegExp, string][] = [
  [/independiente/, 'Independiente'],
  [/piscina/, 'Piscina'],
  [/garaje|garage/, 'Garaje'],
  [/parqueo/, 'Parqueo'],
  [/jardin/, 'Jardín'],
  [/patio de tierra|terrenos? de tierra/, 'Patio de tierra'],
  [/\bpatio\b/, 'Patio'],
  [/terraza/, 'Terraza'],
  [/portal/, 'Portal'],
  [/balcon/, 'Balcón'],
  [/placa libre|azotea libre/, 'Azotea libre'],
  [/cisterna/, 'Cisterna'],
  [/tanque/, 'Tanque instalado'],
  [/agua (las )?24/, 'Agua las 24 horas'],
  [/220/, 'Electricidad 220v'],
  [/enrejad/, 'Enrejada'],
  [/amueblad/, 'Amueblado'],
  [/electrodomestic/, 'Electrodomésticos'],
  [/aire acondicionado|split/, 'Aire acondicionado'],
  [/comedor/, 'Comedor'],
  [/pasillo lateral/, 'Pasillo lateral'],
  [/playa|del mar\b|cuadras del mar/, 'Zona playa'],
  [/vista al mar/, 'Vista al mar'],
  [/gas (de la )?calle|gas de balon|gas licuado/, 'Gas de la calle'],
];

export function leerAnuncio(textoOriginal: string): DatosAnuncio {
  const texto = limpiarTexto(textoOriginal).trim();
  const plano = sinAcentos(texto);
  const lineas = texto.split('\n').map((l) => l.trim()).filter(Boolean);
  const d: DatosAnuncio = { descripcion: texto };

  // Título: primera línea sin emojis
  if (lineas[0]) d.titulo = capitalizarTitulo(lineas[0].replace(DECORACION, '').trim());

  // Operación
  const alquiler = /alquil|renta\b|se renta/.test(plano);
  const permuta = /permuta/.test(plano);
  const venta = /venta|vendo|se vende|precio/.test(plano);
  d.operacion = alquiler ? 'alquiler' : permuta && venta ? 'venta_permuta' : permuta ? 'permuta' : 'venta';

  // Tipo
  if (/penthouse|pent house/.test(plano)) d.tipo = 'penthouse';
  else if (/biplanta/.test(plano)) d.tipo = 'biplanta';
  else if (/apartamento|apto\b/.test(plano)) d.tipo = 'apartamento';
  else if (/\bfinca\b/.test(plano)) d.tipo = 'finca';
  else if (/\blocal\b/.test(plano)) d.tipo = 'local';
  else if (/^\W*terreno|solar\b/.test(plano)) d.tipo = 'terreno';
  else if (/independiente/.test(plano)) d.tipo = 'casa_independiente';
  else d.tipo = 'casa';

  // Habitaciones y baños
  const hab = plano.match(/(\d+)\s*(habitaciones|habitacion|hab\b|cuartos?|dormitorios?)/);
  if (hab) d.habitaciones = Number(hab[1]);
  const ban = plano.match(/(\d+)\s*banos?\b/);
  if (ban) d.banos = Number(ban[1]);

  // Superficie: preferir la línea que dice "superficie/total/área"
  const reM2 = /(\d[\d.,]*)\s*(m²|m2|mts2?|metros cuadrados|metros)/;
  const lineaSup = lineas.find((l) => /superficie|total|[aá]rea/i.test(l) && reM2.test(sinAcentos(l)));
  const mSup = (lineaSup ? sinAcentos(lineaSup) : plano).match(reM2);
  if (mSup) d.superficie = numero(mSup[1]);

  // Precio y moneda
  const lineaPrecio = lineas.find((l) => /precio|\$|usd|eur|€|cup|mlc/i.test(l) && /\d/.test(l)) ?? '';
  const mPrecio = lineaPrecio.match(/(\d{1,3}(?:[.,\s]\d{3})+|\d+(?:[.,]\d+)?)\s*(k\b|mil\b)?/i);
  if (mPrecio) {
    let p = numero(mPrecio[1]);
    if (mPrecio[2]) p *= 1000;
    if (p > 0) d.precio = p;
  }
  const lp = lineaPrecio.toLowerCase();
  d.moneda = /eur|€/.test(lp) ? 'EUR' : /mlc/.test(lp) ? 'MLC' : /cup|pesos cubanos|cuc/.test(lp) ? 'CUP' : 'USD';
  if (d.operacion === 'alquiler') {
    d.periodo = /noche/.test(plano) ? 'noche' : /\bdia\b|diario/.test(plano) ? 'dia' : 'mes';
  }

  // Teléfonos
  const tels = new Set<string>();
  for (const m of texto.matchAll(/\+?\d[\d\s\-()]{6,16}\d/g)) {
    const digitos = m[0].replace(/\D/g, '');
    const local = digitos.startsWith('53') && digitos.length === 10 ? digitos.slice(2) : digitos.replace(/^0/, '');
    if (local.length === 8 && /^[2-7]/.test(local)) tels.add(m[0].trim());
  }
  if (tels.size) {
    d.telefonos = [...tels];
    const movil = d.telefonos.find((t) => /^5[0-9]/.test(numeroWhatsapp(t).slice(2)));
    if (movil) d.whatsapp = numeroWhatsapp(movil);
  }

  // Ubicación
  for (const [loc, mun] of Object.entries(LOCALIDADES_HABANA)) {
    if (new RegExp(`\\b${sinAcentos(loc)}\\b`).test(plano)) {
      d.localidad = loc;
      d.municipio = mun;
      d.provincia = 'La Habana';
      break;
    }
  }
  if (!d.municipio) {
    const mun = MUNICIPIOS_HABANA.find((m) => plano.includes(sinAcentos(m.replace(/^La /, ''))));
    if (mun) { d.municipio = mun; d.provincia = 'La Habana'; }
  }
  if (!d.provincia) {
    const prov = PROVINCIAS.find((p) => plano.includes(sinAcentos(p)));
    if (prov) d.provincia = prov;
  }

  // Extras
  const extras = new Set<string>();
  for (const [re, nombre] of PALABRAS_EXTRAS) if (re.test(plano)) extras.add(nombre);
  d.extras = EXTRAS.filter((e) => extras.has(e));

  return d;
}
