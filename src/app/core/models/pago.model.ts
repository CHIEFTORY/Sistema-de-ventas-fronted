export interface PagoAdmin {
  id: number;
  monto: number;
  moneda: string;
  metodoPago: string;
  estado: 'PENDIENTE' | 'COMPLETADO' | 'FALLIDO' | 'REEMBOLSADO' | 'EXPIRADO';
  fechaConfirmacion: string;
  pedidoId: number;
  usuarioEmail: string;
}
