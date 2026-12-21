// Catálogo de ejemplo. Nombres y precios son de muestra hasta tener los datos reales del cliente.
export const MARCA = {
  nombre: 'Tu Marca',          // Por confirmar
  lema: 'Accesorios que te hacen brillar',
  whatsapp: '',                // Por confirmar: número con indicativo, ej. 573001234567
  instagram: '',               // Por confirmar
};

export const CATEGORIAS = [
  { id: 'collares', nombre: 'Collares', vista: 'cuello' },
  { id: 'aretes', nombre: 'Aretes', vista: 'oreja' },
  { id: 'pulseras', nombre: 'Pulseras', vista: 'muneca' },
  { id: 'anillos', nombre: 'Anillos', vista: 'mano' },
  { id: 'bolsos', nombre: 'Bolsos', vista: 'bolso' },
];

// metal: plata | rosa (oro rosa) | blanco (rodio brillante)
export const PRODUCTOS = [
  { id: 'luna', cat: 'collares', nombre: 'Collar Luna', precio: 89000, tipo: 'collarLuna', metales: ['plata', 'rosa'],
    frase: 'Una media luna con circón que cae justo en tu clavícula.' },
  { id: 'perlas', cat: 'collares', nombre: 'Perlas Clásicas', precio: 119000, tipo: 'collarPerlas', metales: ['plata', 'rosa'],
    frase: 'Perlas nacaradas para un look elegante de día y de noche.' },
  { id: 'gota', cat: 'collares', nombre: 'Gota Rosa', precio: 99000, tipo: 'collarGota', metales: ['plata', 'rosa'],
    frase: 'Cadena larga con cristal rosa en forma de gota.' },
  { id: 'choker', cat: 'collares', nombre: 'Choker Brillo', precio: 75000, tipo: 'choker', metales: ['plata', 'rosa'],
    frase: 'Ajustado al cuello, con una línea de cristales.' },

  { id: 'argollas', cat: 'aretes', nombre: 'Argollas Clásicas', precio: 59000, tipo: 'argollas', metales: ['plata', 'rosa'],
    frase: 'Las que combinan con todo.' },
  { id: 'perlagota', cat: 'aretes', nombre: 'Perla Colgante', precio: 65000, tipo: 'aretePerla', metales: ['plata', 'rosa'],
    frase: 'Una perla que se mueve contigo.' },
  { id: 'corazon', cat: 'aretes', nombre: 'Corazón Rosa', precio: 69000, tipo: 'areteCorazon', metales: ['plata', 'rosa'],
    frase: 'Un corazón de cristal rosa, delicado y coqueto.' },

  { id: 'tennis', cat: 'pulseras', nombre: 'Tennis Cristal', precio: 109000, tipo: 'tennis', metales: ['plata', 'rosa'],
    frase: 'Una fila de cristales que brilla con cada movimiento.' },
  { id: 'esclava', cat: 'pulseras', nombre: 'Esclava Plata', precio: 79000, tipo: 'esclava', metales: ['plata', 'rosa'],
    frase: 'Rígida, pulida y minimalista.' },
  { id: 'cuarzo', cat: 'pulseras', nombre: 'Perlas & Cuarzo', precio: 72000, tipo: 'pulseraPerlas', metales: ['plata', 'rosa'],
    frase: 'Perlas y cuarzo rosa intercalados.' },

  { id: 'solitario', cat: 'anillos', nombre: 'Solitario', precio: 85000, tipo: 'solitario', metales: ['plata', 'rosa'],
    frase: 'El clásico que nunca falla.' },
  { id: 'infinito', cat: 'anillos', nombre: 'Aro Fino', precio: 49000, tipo: 'aro', metales: ['rosa', 'plata'],
    frase: 'Fino, para usar solo o combinado.' },

  { id: 'blush', cat: 'bolsos', nombre: 'Bandolera Blush', precio: 189000, tipo: 'bolsoAcolchado', metales: ['plata', 'rosa'],
    colores: ['#f2c4d0', '#f7f2ef', '#2b2326'], frase: 'Acolchada, con cadena plateada. Cabe todo lo esencial.' },
  { id: 'medialuna', cat: 'bolsos', nombre: 'Media Luna Perla', precio: 169000, tipo: 'bolsoLuna', metales: ['plata', 'rosa'],
    colores: ['#f7f2ef', '#f2c4d0', '#c9ccd3'], frase: 'Forma de media luna con correa de perlas.' },
];

// Etiquetas de ejemplo para la vitrina (cambiar cuando el cliente diga cuáles son sus novedades y favoritos)
export const ETIQUETAS = { luna: 'Favorito', gota: 'Nuevo', tennis: 'Favorito', corazon: 'Nuevo', blush: 'Nuevo', perlas: 'Clásico' };

export const PRESETS = {
  // look inicial de la portada
  portada: ['luna', 'perlagota', 'tennis', 'solitario'],
};

// Juego "Descubre tu brillo"
export const QUIZ = [
  { q: '¿A dónde vas hoy?', ops: [
    { t: 'Oficina o clases', s: 'Algo fino que combine con todo', img: 'esclava', tags: ['minimal'] },
    { t: 'Cita o cena', s: 'Delicado, para lucir de cerca', img: 'gota', tags: ['romantico'] },
    { t: 'Fiesta', s: 'Que brille con cada luz', img: 'tennis', tags: ['brillo'] },
  ] },
  { q: '¿Qué te define?', ops: [
    { t: 'Menos es más', s: 'Líneas limpias y sutiles', img: 'infinito', tags: ['minimal'] },
    { t: 'Dulce y delicada', s: 'Corazones, rosa y perlas', img: 'corazon', tags: ['romantico'] },
    { t: 'Que me noten', s: 'Cristales y mucho brillo', img: 'choker', tags: ['brillo'] },
  ] },
  { q: '¿Qué tono te enamora?', ops: [
    { t: 'Plata', s: 'Fría, luminosa y moderna', sw: 'linear-gradient(135deg,#f7f8fa,#b9bdc6 45%,#ffffff 60%,#a3a8b2)', tags: ['plata'] },
    { t: 'Oro rosa', s: 'Cálido y romántico', sw: 'linear-gradient(135deg,#fde3d6,#e8a98f 45%,#fff1ea 60%,#d4917a)', tags: ['rosa'] },
    { t: 'Perla', s: 'Clásica y elegante', sw: 'radial-gradient(circle at 35% 30%,#ffffff,#f3ebe6 45%,#d9cdc6)', tags: ['perla'] },
  ] },
];

export const LOOKS = {
  minimal:   { nombre: 'Minimal Chic', frase: 'Piezas finas que dicen mucho sin hacer ruido.', ids: ['luna', 'argollas', 'esclava', 'infinito'] },
  romantico: { nombre: 'Romántica', frase: 'Dulce, delicada y con un toque de rosa.', ids: ['gota', 'corazon', 'cuarzo', 'solitario', 'medialuna'] },
  brillo:    { nombre: 'Brillo Total', frase: 'Para las noches en que todas te miran.', ids: ['choker', 'perlagota', 'tennis', 'solitario', 'blush'] },
};

export const fmt = n => '$' + n.toLocaleString('es-CO');
