// api/_db.js — MEJORA 1
// Solo renombrado de db.js -> _db.js + agregados contactos y catalogoPDF
// No cambia diseño, no cambia conexión, no cambia campos actuales

import mongoose from 'mongoose';

let cached = global.mongoose;
if (!cached) cached = global.mongoose = { conn: null, promise: null };

export async function connectDB(){
  if (cached.conn) return cached.conn;
  if (!cached.promise){
    if(!process.env.MONGODB_URI) throw new Error('Falta MONGODB_URI');
    cached.promise = mongoose.connect(process.env.MONGODB_URI, { dbName: 'proveedoresDB' }).then(m=>m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const marcaSchema = new mongoose.Schema({
  nombreMarca: { type: String, required: true },
  categoria: { type: String, default: 'General' },
  pais: { type: String, default: '' }
}, { collection: 'marcas', timestamps: true });

// NUEVO: contactos múltiples por empresa
const contactoSchema = new mongoose.Schema({
  nombre: { type: String, default: '' },
  puesto: { type: String, default: '' },
  telefono: { type: String, default: '' },
  correo: { type: String, default: '' },
}, { _id: false });

// NUEVO: catálogo PDF guardado en 【entity-MongoDB¦canonical_name=MongoDB】
const catalogoSchema = new mongoose.Schema({
  fileName: { type: String, default: '' },
  data: { type: String, default: '' }, // base64
  mime: { type: String, default: 'application/pdf' },
  size: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const ProveedorSchema = new mongoose.Schema({
  nombreProveedor: { type: String, required: true },
  nombre: { type: String },
  tipoProveedor: { type: String, default: 'general' },
  marcas: [String],
  contacto: String,
  telefono: String,
  correo: String,
  ciudad: String,
  ubicacion: String,
  direccion: String,
  tiempoCredito: String,
  montoCredito: String,
  montoEnvio: String,
  incoterm: String,
  estatus: { type: String, default: 'Activo' },
  activo: { type: Boolean, default: true },
  // NUEVOS CAMPOS — los viejos quedan igual
  contactos: [contactoSchema],
  catalogoURL: { type: String, default: '' },
  catalogoPDF: catalogoSchema,
}, { collection: 'proveedores', timestamps: true });

const TipoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true },
  descripcion: String,
  color: { type: String, default: 'general' }
}, { collection: 'tiposProveedor', timestamps: true });

const AppConfigSchema = new mongoose.Schema({
  clave: { type: String, required: true, unique: true },
  hash: { type: String, required: true },
  salt: { type: String, required: true }
}, { collection: 'appConfig', timestamps: true });

export const Marca = mongoose.models.Marca || mongoose.model('Marca', marcaSchema);
export const Proveedor = mongoose.models.Proveedor || mongoose.model('Proveedor', ProveedorSchema);
export const TipoProveedor = mongoose.models.TipoProveedor || mongoose.model('TipoProveedor', TipoSchema);
export const AppConfig = mongoose.models.AppConfig || mongoose.model('AppConfig', AppConfigSchema);