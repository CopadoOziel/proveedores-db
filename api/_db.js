import mongoose from 'mongoose';
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error('Falta MONGODB_URI');
let cached = global.mongoose;
if (!cached) cached = global.mongoose = { conn: null, promise: null };
export async function getDb() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(MONGODB_URI, { dbName: 'proveedoresDB', bufferCommands: false }).then(m => m);
  cached.conn = await cached.promise;
  return cached.conn.connection.db;
}
const contactoSchema = new mongoose.Schema({ nombre: String, puesto: String, telefono: String, correo: String }, { _id: false });
const catalogoSchema = new mongoose.Schema({ fileName: String, data: String, mime: String, size: Number, uploadedAt: { type: Date, default: Date.now } }, { _id: false });
const proveedorSchema = new mongoose.Schema({
  nombreProveedor: String, nombre: String, tipoProveedor: String, marcas: [String],
  contacto: String, telefono: String, correo: String, ciudad: String, ubicacion: String, direccion: String,
  estatus: { type: String, default: 'Activo' },
  tiempoCredito: String, montoCredito: String, montoEnvio: String, incoterm: String,
  contactos: [contactoSchema], catalogoURL: String, catalogoPDF: catalogoSchema
}, { collection: 'proveedores', timestamps: true });
const marcaSchema = new mongoose.Schema({ nombreMarca: String }, { collection: 'marcas', timestamps: true });
const tipoSchema = new mongoose.Schema({ nombreTipo: String, color: String }, { collection: 'tiposProveedor', timestamps: true });
export const Proveedor = mongoose.models.Proveedor || mongoose.model('Proveedor', proveedorSchema);
export const Marca = mongoose.models.Marca || mongoose.model('Marca', marcaSchema);
export const TipoProveedor = mongoose.models.TipoProveedor || mongoose.model('TipoProveedor', tipoSchema);
