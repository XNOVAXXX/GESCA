import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { mensajeDe } from '@/compartido/errores';
import { validarCorreo } from '@/microservicios/usuarios/usuarios.reglas';
import { iniciarSesionConContrasena } from '@/microservicios/usuarios/usuarios.api';
import { AVISO_INACTIVIDAD } from '@/microservicios/usuarios/usuarios.tipos';

// INSOFT-23/24: ingreso con correo y contraseña para todos los roles.
export function useIngresar() {
  const { motivo, volver } = useLocalSearchParams<{ motivo?: string; volver?: string }>();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const ingresar = async () => {
    const errorCorreo = validarCorreo(correo);
    if (errorCorreo || !contrasena) {
      setError(errorCorreo ?? 'Escribe tu contraseña.');
      return;
    }

    setError(null);
    setEnviando(true);
    try {
      const perfil = await iniciarSesionConContrasena(correo, contrasena);
      setContrasena('');
      if (perfil.rol !== 'solicitante') router.replace('/panel');
      else router.replace((volver ?? '/') as never);
    } catch (e) {
      setError(mensajeDe(e, 'No se pudo iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  };

  const irACrearCuenta = () =>
    router.replace(volver ? { pathname: '/acceso/crear-cuenta', params: { volver } } : '/acceso/crear-cuenta');

  const avisoSesion = motivo === 'inactividad' ? AVISO_INACTIVIDAD : null;

  return { avisoSesion, correo, setCorreo, contrasena, setContrasena, error, enviando, ingresar, irACrearCuenta };
}

export type IngresarProps = ReturnType<typeof useIngresar>;
