// Todo lo que Gaby podría querer cambiar sin tocar el resto del código.

export const NEGOCIO = {
  nombre: 'Oferttt',
  nombreCompleto: 'Diplomacia Inmobiliaria Oferttt',
  agente: 'Gabriel Marin',
  lema: 'Casas en venta, alquiler y permuta en Cuba',
  telefonos: ['+53 5 1484216', '05 4495104'],
  whatsapp: '5351484216', // sin + ni espacios
  ciudad: 'La Habana, Cuba',
};

export const CREDITO = {
  texto: 'Web por Jorge',
  enlace: 'https://jorge-coffee.onrender.com/',
};

export const OPERACIONES: Record<string, string> = {
  venta: 'Venta',
  alquiler: 'Alquiler',
  permuta: 'Permuta',
  venta_permuta: 'Venta o permuta',
};

export const TIPOS: Record<string, string> = {
  casa: 'Casa',
  casa_independiente: 'Casa independiente',
  apartamento: 'Apartamento',
  biplanta: 'Biplanta',
  penthouse: 'Penthouse',
  terreno: 'Terreno',
  local: 'Local',
  finca: 'Finca',
};

export const ESTADOS: Record<string, string> = {
  disponible: 'Disponible',
  reservada: 'Reservada',
  vendida: 'Vendida',
};

export const MONEDAS = ['USD', 'EUR', 'CUP', 'MLC'] as const;

export const PERIODOS: Record<string, string> = { mes: 'mes', noche: 'noche', dia: 'día' };

export const PROVINCIAS = [
  'Pinar del Río', 'Artemisa', 'La Habana', 'Mayabeque', 'Matanzas', 'Cienfuegos',
  'Villa Clara', 'Sancti Spíritus', 'Ciego de Ávila', 'Camagüey', 'Las Tunas',
  'Holguín', 'Granma', 'Santiago de Cuba', 'Guantánamo', 'Isla de la Juventud',
];

export const MUNICIPIOS_HABANA = [
  'Playa', 'Plaza de la Revolución', 'Centro Habana', 'La Habana Vieja', 'Regla',
  'La Habana del Este', 'Guanabacoa', 'San Miguel del Padrón', 'Diez de Octubre',
  'Cerro', 'Marianao', 'La Lisa', 'Boyeros', 'Arroyo Naranjo', 'Cotorro',
];

// Repartos/localidades conocidas -> municipio (sirve para "Pegar anuncio")
export const LOCALIDADES_HABANA: Record<string, string> = {
  'Guanabo': 'La Habana del Este', 'Boca Ciega': 'La Habana del Este',
  'Santa María del Mar': 'La Habana del Este', 'Tarará': 'La Habana del Este',
  'Alamar': 'La Habana del Este', 'Cojímar': 'La Habana del Este',
  'Campo Florido': 'La Habana del Este', 'Reparto Bahía': 'La Habana del Este',
  'Brisas del Mar': 'La Habana del Este', 'Peñalver': 'Guanabacoa',
  'Vedado': 'Plaza de la Revolución', 'Nuevo Vedado': 'Plaza de la Revolución',
  'Miramar': 'Playa', 'Siboney': 'Playa', 'Kohly': 'Playa', 'Náutico': 'Playa',
  'Flores': 'Playa', 'Jaimanitas': 'Playa', 'Santa Fe': 'Playa', 'Buena Vista': 'Playa',
  'Santos Suárez': 'Diez de Octubre', 'Lawton': 'Diez de Octubre',
  'La Víbora': 'Diez de Octubre', 'Víbora': 'Diez de Octubre', 'Sevillano': 'Diez de Octubre',
  'Casino Deportivo': 'Cerro', 'Altahabana': 'Boyeros', 'Santiago de las Vegas': 'Boyeros',
  'Fontanar': 'Boyeros', 'Mantilla': 'Arroyo Naranjo', 'Párraga': 'Arroyo Naranjo',
  'Los Pinos': 'Arroyo Naranjo', 'La Coronela': 'La Lisa', 'Alturas de La Lisa': 'La Lisa',
  'Casablanca': 'Regla', 'Luyanó': 'Diez de Octubre',
};

export const EXTRAS = [
  'Independiente', 'Piscina', 'Garaje', 'Parqueo', 'Jardín', 'Patio', 'Patio de tierra',
  'Terraza', 'Portal', 'Balcón', 'Azotea libre', 'Cisterna', 'Tanque instalado',
  'Agua las 24 horas', 'Electricidad 220v', 'Enrejada', 'Amueblado', 'Electrodomésticos',
  'Aire acondicionado', 'Comedor', 'Hall', 'Pasillo lateral', 'Puerta calle',
  'Zona playa', 'Vista al mar', 'Gas de la calle', 'Teléfono fijo',
];

export const POR_PAGINA = 12;
