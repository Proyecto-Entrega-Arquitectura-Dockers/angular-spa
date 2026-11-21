export interface Bien { id: number; nombre: string; descripcion: string; categoria: string; valorMinimo: number; activo: boolean; }
export interface Subasta { id: number; bienId: number; fechaInicio: string; fechaCierre: string; estado: string; ganadorCedula?: string; valorGanador?: number; }
export interface Oferta { id: number; subastaId: number; bienId: number; valor: number; estado: string; fecha: string; }
export interface CarritoItem { id: number; subastaId: number; valor: number; }
export interface Suscripcion { id: number; categoria: string; }
export interface ResultadoItem { subastaId: number; ok: boolean; mensaje: string; }
export interface Compra {
  numeroCompra: string; subastaId: number; bien: string; valorOferta: number; valorTotal: number; estado: string;
  urlPago?: string; valorPagado?: number; sinConfirmado: boolean; senConfirmado: boolean; detalle?: string;
  creadaEn: string; actualizadaEn: string;
}
export interface LoginRespuesta { token: string; nombre: string; rol: string; expiraEn?: number; }
export interface DatosBien { nombre: string; descripcion: string; categoria: string; valorMinimo: number; }
