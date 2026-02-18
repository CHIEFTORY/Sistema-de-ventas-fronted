export interface PedidoAdmin {
  id: number;
  nombreUsuario: string;
  email: string;
  fecha: string; // LocalDateTime llega como string ISO
  total: number;
  estado: 'PENDIENTE' | 'PAGADO' | 'ENVIADO' | 'CANCELADO' | 'ENTREGADO';
}
