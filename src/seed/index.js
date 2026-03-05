require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Staff = require('../models/Staff');
const ItemInventario = require('../models/ItemInventario');
const { PartidaIngreso, PartidaGasto } = require('../models/Presupuesto');
const Evento = require('../models/Evento');
const Media = require('../models/Media');
const Reporte = require('../models/Reporte');
const Servicio = require('../models/Servicio');
const ConfigSitio = require('../models/ConfigSitio');

//const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://admin_bomberos:Bomberos2024*@cluster0.i9qyami.mongodb.net/bombero?retryWrites=true&w=majority&appName=Cluster0';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://admin_bomberos:Bomberos2024*@cluster0.i9qyami.mongodb.net/bombero?retryWrites=true&w=majority&tls=true';

// ============ DATOS SEED ============

const usersSeed = [
  {
    name: 'Tcrnel. Cleto Espinoza Anchundia',
    email: 'primer.jefe@bomberos-isidro.gob.ec',
    role: 'SUPERADMIN',
    password: 'admin123',
    active: true
  },
  {
    name: 'María del Carmen Cercado Choez',
    email: 'tesorera@bomberos-isidro.gob.ec',
    role: 'TESORERIA',
    password: 'tesoreria123',
    active: true
  },
  {
    name: 'Ely Ladi Martillo Álvarez',
    email: 'talento.humano@bomberos-isidro.gob.ec',
    role: 'TALENTO_HUMANO',
    password: 'rrhh123',
    active: true
  },
  {
    name: 'Marcos Arriola Ávila',
    email: 'guardalmacen@bomberos-isidro.gob.ec',
    role: 'BODEGA',
    password: 'bodega123',
    active: true
  },
  {
    name: 'Cap. Segundo Jefe',
    email: 'segundo.jefe@bomberos-isidro.gob.ec',
    role: 'ADMIN_OPERATIVO',
    password: 'operativo123',
    active: true
  },
  {
    name: 'Inspector Preventivo',
    email: 'inspector@bomberos-isidro.gob.ec',
    role: 'INSPECTOR',
    password: 'inspector123',
    active: true
  }
];

const staffSeed = [
  { nombres: 'Coronel Cleto Espinoza', cargo: 'Primer Jefe', area: 'Comando', fotoUrl: '/bombero.jpg', orden: 1, activo: true, telefono: '0999-123-456', email: 'primer.jefe@bomberos-isidro.gob.ec', fechaIngreso: '2010-01-15' },
  { nombres: 'Eli Martillo', cargo: 'Secretaria', area: 'Administración', fotoUrl: '/bombero1.jpg', orden: 2, activo: true, telefono: '0999-234-567', email: 'secretaria@bomberos-isidro.gob.ec', fechaIngreso: '2012-07-20' },
  { nombres: 'María del Carmen Cercado', cargo: 'Tesorera', area: 'Administración', orden: 3, activo: true, telefono: '0999-345-678', email: 'tesorera@bomberos-isidro.gob.ec', fechaIngreso: '2015-03-10' }
];

const inventarioSeed = [
  { categoria: 'VEHICULO', nombre: 'Tanquero Ford F-350', cantidad: 1, estado: 'OPERATIVO', ubicacion: 'Estación Principal', fechaIngreso: '2020-03-15', valorEstimado: 85000, notas: 'Vehículo principal para combate de incendios' },
  { categoria: 'VEHICULO', nombre: 'Unidad de Rescate Chevrolet', cantidad: 1, estado: 'OPERATIVO', donado: true, ubicacion: 'Estación Principal', fechaIngreso: '2021-07-20', valorEstimado: 120000, notas: 'Donado por el Municipio' },
  { categoria: 'VEHICULO', nombre: 'Motocicleta Honda XR250', cantidad: 1, estado: 'BUENO', ubicacion: 'Estación Principal', fechaIngreso: '2019-11-10', valorEstimado: 4500 },
  { categoria: 'VEHICULO', nombre: 'Ambulancia Ford Transit', cantidad: 1, estado: 'OPERATIVO', ubicacion: 'Estación Principal', fechaIngreso: '2022-02-28', valorEstimado: 65000 },
  { categoria: 'VEHICULO', nombre: 'Cuadraciclo de Rescate', cantidad: 1, estado: 'MANTENIMIENTO', ubicacion: 'Taller', fechaIngreso: '2018-09-15', valorEstimado: 8500, notas: 'En mantenimiento preventivo' },
  { categoria: 'EQUIPO_RESCATE', nombre: 'Motobomba Portable', cantidad: 3, estado: 'OPERATIVO', ubicacion: 'Bodega Principal', fechaIngreso: '2021-05-12', valorEstimado: 2500 },
  { categoria: 'EQUIPO_RESCATE', nombre: 'Escaleras Extensibles 24 pies', cantidad: 2, estado: 'BUENO', ubicacion: 'Vehículo Principal', fechaIngreso: '2020-01-08', valorEstimado: 1200 },
  { categoria: 'EQUIPO_RESCATE', nombre: 'Cuerdas de Rescate 11mm x 50m', cantidad: 8, estado: 'BUENO', ubicacion: 'Bodega de Rescate', fechaIngreso: '2022-08-15', valorEstimado: 350 },
  { categoria: 'EQUIPO_RESCATE', nombre: 'Camilla de Rescate', cantidad: 4, estado: 'OPERATIVO', ubicacion: 'Ambulancia', fechaIngreso: '2021-12-03', valorEstimado: 800 },
  { categoria: 'EPP', nombre: 'Cascos de Seguridad', cantidad: 15, estado: 'BUENO', ubicacion: 'Bodega EPP', fechaIngreso: '2023-01-20', valorEstimado: 85 },
  { categoria: 'EPP', nombre: 'Chaquetones Estructurales', cantidad: 12, estado: 'OPERATIVO', ubicacion: 'Vestidor', fechaIngreso: '2022-06-10', valorEstimado: 450 },
  { categoria: 'EPP', nombre: 'Botas de Seguridad', cantidad: 20, estado: 'BUENO', ubicacion: 'Vestidor', fechaIngreso: '2023-03-15', valorEstimado: 120 },
  { categoria: 'EPP', nombre: 'Equipos de Respiración Autónoma', cantidad: 6, estado: 'OPERATIVO', ubicacion: 'Sala de Equipos', fechaIngreso: '2020-11-25', valorEstimado: 3200, notas: 'Requieren inspección semestral' },
  { categoria: 'HERRAMIENTA', nombre: 'Hachas de Bombero', cantidad: 8, estado: 'BUENO', ubicacion: 'Vehículos', fechaIngreso: '2021-04-18', valorEstimado: 85 },
  { categoria: 'HERRAMIENTA', nombre: 'Sierra de Rescate Stihl', cantidad: 2, estado: 'OPERATIVO', ubicacion: 'Unidad de Rescate', fechaIngreso: '2022-01-12', valorEstimado: 1800 },
  { categoria: 'HERRAMIENTA', nombre: 'Extintores Polvo Químico 10kg', cantidad: 25, estado: 'OPERATIVO', ubicacion: 'Diversos', fechaIngreso: '2023-02-28', valorEstimado: 45, notas: 'Recarga anual programada' },
  { categoria: 'HERRAMIENTA', nombre: 'Mangueras de 2.5 pulgadas x 15m', cantidad: 20, estado: 'BUENO', ubicacion: 'Tanquero', fechaIngreso: '2022-09-05', valorEstimado: 180 },
  { categoria: 'ELECTRONICO', nombre: 'Radios Portátiles Motorola', cantidad: 12, estado: 'OPERATIVO', ubicacion: 'Comunicaciones', fechaIngreso: '2021-08-30', valorEstimado: 320 },
  { categoria: 'ELECTRONICO', nombre: 'GPS Garmin eTrex', cantidad: 4, estado: 'BUENO', ubicacion: 'Vehículos', fechaIngreso: '2020-06-14', valorEstimado: 180 },
  { categoria: 'ELECTRONICO', nombre: 'DVR Sistema de Videovigilancia', cantidad: 1, estado: 'OPERATIVO', donado: true, ubicacion: 'Sala de Control', fechaIngreso: '2019-12-20', valorEstimado: 850, notas: 'Donado por comerciante local' },
  { categoria: 'ELECTRONICO', nombre: 'Impresora Multifuncional HP', cantidad: 2, estado: 'OPERATIVO', ubicacion: 'Oficina Administrativa', fechaIngreso: '2022-04-08', valorEstimado: 280 },
  { categoria: 'ELECTRONICO', nombre: 'Aires Acondicionados Split 12000BTU', cantidad: 3, estado: 'OPERATIVO', donado: true, ubicacion: 'Oficinas', fechaIngreso: '2021-11-15', valorEstimado: 520, notas: 'Donados por empresarios locales' },
  { categoria: 'MOBILIARIO', nombre: 'Escritorios de Oficina', cantidad: 5, estado: 'BUENO', ubicacion: 'Oficinas', fechaIngreso: '2020-08-25', valorEstimado: 180 },
  { categoria: 'MOBILIARIO', nombre: 'Sillas Ergonómicas', cantidad: 8, estado: 'BUENO', ubicacion: 'Oficinas', fechaIngreso: '2021-03-10', valorEstimado: 95 },
  { categoria: 'MOBILIARIO', nombre: 'Archivadores Metálicos', cantidad: 6, estado: 'OPERATIVO', ubicacion: 'Archivo', fechaIngreso: '2019-07-22', valorEstimado: 150 }
];

const ingresosSeed = [
  { partida: '130101', denominacion: 'Tasas Generales', codificado: 45000, devengado: 42150, recaudado: 38420, saldoDevengar: 2850 },
  { partida: '130201', denominacion: 'Contribuciones de Mejoras', codificado: 25000, devengado: 23500, recaudado: 22100, saldoDevengar: 1500 },
  { partida: '130301', denominacion: 'Venta de Bienes', codificado: 5000, devengado: 3200, recaudado: 3200, saldoDevengar: 1800 },
  { partida: '130401', denominacion: 'Venta de Servicios', codificado: 15000, devengado: 14200, recaudado: 13850, saldoDevengar: 800 },
  { partida: '140101', denominacion: 'Rentas de Inversiones', codificado: 8000, devengado: 7200, recaudado: 7200, saldoDevengar: 800 },
  { partida: '180101', denominacion: 'Transferencias y Donaciones del Sector Público', codificado: 125000, devengado: 120000, recaudado: 115500, saldoDevengar: 5000 },
  { partida: '180201', denominacion: 'Transferencias del Sector Privado', codificado: 35000, devengado: 28500, recaudado: 26800, saldoDevengar: 6500 },
  { partida: '190101', denominacion: 'Otros Ingresos', codificado: 12000, devengado: 8750, recaudado: 8200, saldoDevengar: 3250 }
];

const gastosSeed = [
  { partida: '510101', denominacion: 'Remuneraciones Básicas', codificado: 185000, comprometido: 180000, devengado: 175200, pagado: 175200, saldoComprometer: 5000, saldoDevengar: 4800 },
  { partida: '510201', denominacion: 'Remuneraciones Complementarias', codificado: 45000, comprometido: 42000, devengado: 40500, pagado: 39800, saldoComprometer: 3000, saldoDevengar: 1500 },
  { partida: '510301', denominacion: 'Remuneraciones Temporales', codificado: 25000, comprometido: 22500, devengado: 20100, pagado: 20100, saldoComprometer: 2500, saldoDevengar: 2400 },
  { partida: '510401', denominacion: 'Aportes Patronales', codificado: 32000, comprometido: 30500, devengado: 29200, pagado: 29200, saldoComprometer: 1500, saldoDevengar: 1300 },
  { partida: '530101', denominacion: 'Servicios Básicos', codificado: 18000, comprometido: 16800, devengado: 15900, pagado: 15600, saldoComprometer: 1200, saldoDevengar: 900 },
  { partida: '530201', denominacion: 'Servicios Generales', codificado: 25000, comprometido: 23200, devengado: 22100, pagado: 21800, saldoComprometer: 1800, saldoDevengar: 1100 },
  { partida: '530301', denominacion: 'Traslados, Instalaciones y Viáticos', codificado: 8000, comprometido: 6500, devengado: 5800, pagado: 5800, saldoComprometer: 1500, saldoDevengar: 700 },
  { partida: '530801', denominacion: 'Bienes de Uso y Consumo', codificado: 35000, comprometido: 32500, devengado: 30200, pagado: 29800, saldoComprometer: 2500, saldoDevengar: 2300 },
  { partida: '530901', denominacion: 'Medicinas y Productos Farmacéuticos', codificado: 12000, comprometido: 11200, devengado: 10500, pagado: 10500, saldoComprometer: 800, saldoDevengar: 700 },
  { partida: '531401', denominacion: 'Suministros para Actividades Agropecuarias', codificado: 5000, comprometido: 3200, devengado: 2800, pagado: 2800, saldoComprometer: 1800, saldoDevengar: 400 },
  { partida: '570101', denominacion: 'Seguros', codificado: 15000, comprometido: 14200, devengado: 13800, pagado: 13800, saldoComprometer: 800, saldoDevengar: 400 },
  { partida: '580101', denominacion: 'Transferencias Corrientes al Sector Público', codificado: 8000, comprometido: 6500, devengado: 6200, pagado: 6200, saldoComprometer: 1500, saldoDevengar: 300 }
];

const eventosSeed = [
  { titulo: 'Capacitación en Rescate Vehicular', fecha: '2024-02-15', categoria: 'CAPACITACION', resumen: 'Curso de técnicas avanzadas de rescate vehicular', cuerpo: 'Capacitación dirigida a todo el personal operativo sobre técnicas modernas de rescate.', galeria: [], autor: 'Tcrnel. Cleto Espinoza Anchundia', publicado: true, destacado: false },
  { titulo: 'Simulacro de Incendio Forestal', fecha: '2024-03-10', categoria: 'SIMULACRO', resumen: 'Ejercicio de evacuación y combate de incendios', cuerpo: 'Simulacro coordinado con otras instituciones para preparar respuesta ante incendios forestales.', galeria: [], autor: 'Tcrnel. Cleto Espinoza Anchundia', publicado: true, destacado: true },
  { titulo: 'Reunión de Planificación 2024', fecha: '2024-01-20', categoria: 'REUNION', resumen: 'Planificación estratégica del año 2024', cuerpo: 'Reunión con todo el personal para definir objetivos y metas del año.', galeria: [], autor: 'Tcrnel. Cleto Espinoza Anchundia', publicado: true, destacado: false },
  { titulo: 'Día del Bombero Ecuatoriano', fecha: '2024-04-25', categoria: 'EVENTO_ESPECIAL', resumen: 'Celebración del Día del Bombero', cuerpo: 'Acto cívico y social en conmemoración del Día del Bombero Ecuatoriano.', galeria: [], autor: 'Cap. Segundo Jefe', publicado: true, destacado: true }
];

const mediaSeed = [
  { titulo: 'Unidad de Rescate en Acción', url: '/bombero.jpg', creditos: 'Cuerpo de Bomberos Isidro Ayora', seccion: 'HERO', orden: 1, activo: true, fechaSubida: '2024-01-15' },
  { titulo: 'Capacitación en Rescate', url: '/bombero1.jpg', creditos: 'Departamento de Capacitación', seccion: 'GALERIA', orden: 1, activo: true, fechaSubida: '2024-02-20' },
  { titulo: 'Equipo de trabajo', url: '/bombero.jpg', creditos: 'CBBIA', seccion: 'GALERIA', orden: 2, activo: true, fechaSubida: '2024-03-10' },
  { titulo: 'Desfile institucional', url: '/bombero1.jpg', creditos: 'CBBIA', seccion: 'EVENTOS', orden: 1, activo: true, fechaSubida: '2024-04-05' }
];

const reportesSeed = [
  { titulo: 'Fuga de gas en el centro', descripcion: 'Se detectó una fuga de gas en la calle principal, cerca del parque central.', categoria: 'Emergencia', prioridad: 'ALTA', estado: 'EN_PROCESO', autor: { nombre: 'María González', email: 'maria@email.com', telefono: '0987654321' }, ubicacion: 'Calle Principal, Centro de Isidro Ayora', imagenes: [], respuesta: 'Equipo de emergencia enviado.', administrador: 'Tcrnel. Cleto Espinoza' },
  { titulo: 'Bomba de agua dañada', descripcion: 'La bomba de agua de la estación principal no está funcionando correctamente.', categoria: 'Infraestructura', prioridad: 'MEDIA', estado: 'CORREGIDO', autor: { nombre: 'Carlos Mendoza', email: 'carlos@email.com', telefono: '0998765432' }, ubicacion: 'Estación Principal de Bomberos', imagenes: [], respuesta: 'Bomba reparada y funcionando.', administrador: 'Marcos Arriola' },
  { titulo: 'Quema agrícola sin permiso', descripcion: 'Se observa quema agrícola sin permisos en sector rural.', categoria: 'Prevención', prioridad: 'ALTA', estado: 'PENDIENTE', autor: { nombre: 'Pedro López', email: 'pedro@email.com' }, ubicacion: 'Sector La Unión', imagenes: [] }
];

const serviciosSeed = [
  { nombre: 'Rescate Vehicular', descripcion: 'Atención de accidentes de tránsito, extracción de víctimas.', tipo: 'RESCATE', icono: 'Car', activo: true, orden: 1 },
  { nombre: 'Rescate en Espacios Confinados', descripcion: 'Operaciones de rescate en pozos, tanques, túneles.', tipo: 'RESCATE', icono: 'HardHat', activo: true, orden: 2 },
  { nombre: 'Rescate en Estructuras Colapsadas', descripcion: 'Búsqueda y rescate en edificaciones colapsadas.', tipo: 'RESCATE', icono: 'Building2', activo: true, orden: 3 },
  { nombre: 'Combate de Incendios Estructurales', descripcion: 'Extinción de incendios en edificaciones.', tipo: 'INCENDIO', icono: 'Flame', activo: true, orden: 4 },
  { nombre: 'Combate de Incendios Forestales', descripcion: 'Extinción de incendios forestales y rurales.', tipo: 'INCENDIO', icono: 'TreePine', activo: true, orden: 5 },
  { nombre: 'Materiales Peligrosos', descripcion: 'Atención a derrames y fugas de materiales peligrosos.', tipo: 'MATERIALES_PELIGROSOS', icono: 'AlertTriangle', activo: true, orden: 6 },
  { nombre: 'Rescate Fluvial', descripcion: 'Operaciones de rescate en ríos y cuerpos de agua.', tipo: 'FLUVIAL', icono: 'Waves', activo: true, orden: 7 },
  { nombre: 'Inspecciones de Prevención', descripcion: 'Inspecciones a establecimientos comerciales.', tipo: 'PREVENCION', icono: 'ClipboardCheck', activo: true, orden: 8 },
  { nombre: 'Capacitación Comunitaria', descripcion: 'Charlas y talleres para la comunidad.', tipo: 'CAPACITACION', icono: 'GraduationCap', activo: true, orden: 9 }
];

const configSeed = {
  key: 'main',
  mision: 'Proteger la vida, los bienes y el medio ambiente de los habitantes del cantón Isidro Ayora, mediante la prevención, atención de emergencias y gestión de riesgos con personal capacitado y equipamiento adecuado.',
  vision: 'Ser una institución líder en la prevención y atención de emergencias a nivel provincial, reconocida por su eficiencia, profesionalismo y compromiso con la comunidad.',
  valores: ['Servicio', 'Disciplina', 'Honor', 'Abnegación', 'Compromiso', 'Integridad', 'Trabajo en equipo'],
  direccion: 'Isidro Ayora, Guayas, Ecuador',
  telefono: '593-4-2710-100',
  email: 'info@bomberos-isidro.gob.ec',
  redesSociales: { facebook: 'https://facebook.com/bomberosisidroayora', instagram: 'https://instagram.com/bomberosisidroayora' },
  coordenadas: { lat: -2.15, lng: -79.71 }
};

// ============ EJECUTAR SEED ============

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Limpiar todas las colecciones
    console.log('🗑️  Limpiando base de datos...');
    await Promise.all([
      User.deleteMany({}),
      Staff.deleteMany({}),
      ItemInventario.deleteMany({}),
      PartidaIngreso.deleteMany({}),
      PartidaGasto.deleteMany({}),
      Evento.deleteMany({}),
      Media.deleteMany({}),
      Reporte.deleteMany({}),
      Servicio.deleteMany({}),
      ConfigSitio.deleteMany({})
    ]);

    // Insertar usuarios (password se hashea automáticamente en pre-save)
    console.log('👤 Insertando usuarios...');
    for (const userData of usersSeed) {
      const user = new User(userData);
      await user.save();
    }
    console.log(`   ✓ ${usersSeed.length} usuarios creados`);

    // Insertar personal
    console.log('👥 Insertando personal...');
    await Staff.insertMany(staffSeed);
    console.log(`   ✓ ${staffSeed.length} miembros de personal creados`);

    // Insertar inventario
    console.log('📦 Insertando inventario...');
    await ItemInventario.insertMany(inventarioSeed);
    console.log(`   ✓ ${inventarioSeed.length} items de inventario creados`);

    // Insertar presupuesto
    console.log('💰 Insertando presupuesto...');
    await PartidaIngreso.insertMany(ingresosSeed);
    await PartidaGasto.insertMany(gastosSeed);
    console.log(`   ✓ ${ingresosSeed.length} partidas de ingreso creadas`);
    console.log(`   ✓ ${gastosSeed.length} partidas de gasto creadas`);

    // Insertar eventos
    console.log('📅 Insertando eventos...');
    await Evento.insertMany(eventosSeed);
    console.log(`   ✓ ${eventosSeed.length} eventos creados`);

    // Insertar media/galería
    console.log('🖼️  Insertando galería...');
    await Media.insertMany(mediaSeed);
    console.log(`   ✓ ${mediaSeed.length} elementos de media creados`);

    // Insertar reportes
    console.log('📋 Insertando reportes...');
    await Reporte.insertMany(reportesSeed);
    console.log(`   ✓ ${reportesSeed.length} reportes creados`);

    // Insertar servicios
    console.log('🚒 Insertando servicios...');
    await Servicio.insertMany(serviciosSeed);
    console.log(`   ✓ ${serviciosSeed.length} servicios creados`);

    // Insertar configuración
    console.log('⚙️  Insertando configuración del sitio...');
    await ConfigSitio.create(configSeed);
    console.log('   ✓ Configuración creada');

    console.log('\n🎉 ¡Seed completado exitosamente!');
    console.log('='.repeat(50));
    console.log('Credenciales de acceso:');
    console.log('  Admin: primer.jefe@bomberos-isidro.gob.ec / admin123');
    console.log('  Tesorería: tesorera@bomberos-isidro.gob.ec / tesoreria123');
    console.log('  RRHH: talento.humano@bomberos-isidro.gob.ec / rrhh123');
    console.log('  Bodega: guardalmacen@bomberos-isidro.gob.ec / bodega123');
    console.log('  Operativo: segundo.jefe@bomberos-isidro.gob.ec / operativo123');
    console.log('  Inspector: inspector@bomberos-isidro.gob.ec / inspector123');
    console.log('='.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  }
}

seed();
