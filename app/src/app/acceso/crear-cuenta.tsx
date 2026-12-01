import { CrearCuentaView } from '@/microservicios/usuarios/pantallas/crear-cuenta/CrearCuenta.view';
import { useCrearCuenta } from '@/microservicios/usuarios/pantallas/crear-cuenta/useCrearCuenta';

export default function CrearCuentaRoute() {
  return <CrearCuentaView {...useCrearCuenta()} />;
}
