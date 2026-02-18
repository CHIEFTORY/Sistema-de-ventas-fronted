export interface DetallePedidoResponseDTO {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoResponseDTO {

  id: number;
  fecha: string;

  subtotal: number;
  costoEnvio: number;
  total: number;

  estado: 'PENDIENTE' | 'PAGADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';
  estadoEnvio?: 'EN_PREPARACION' | 'DESPACHADO' | 'ENTREGADO';

  usuarioEmail: string;

  pais: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccionLinea1: string;
  direccionLinea2?: string;
  codigoPostal: string;
  telefonoContacto: string;

  detalles: DetallePedidoResponseDTO[];
}
