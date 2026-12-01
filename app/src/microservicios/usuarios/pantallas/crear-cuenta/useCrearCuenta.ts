import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { mensajeDe } from '@/compartido/errores';
import { esCorreoInstitucional, validarContrasena, validarCorreo } from '@/microservicios/usuarios/usuarios.reglas';
import { registrarSolicitante } from '@/microservicios/usuarios/usuarios.api';

// INSOFT-24: el solicitante crea su cuenta con nombre, correo y contraseña, sin código por correo.
export function useCrearCuenta() {
  const { volver } = useLocalSearchParams<{ volver?: string }>();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const crearCuenta = async () => {
    const encontrado = !nombre.trim()
      ? 'Escribe tu nombre completo.'
      : (validarCorreo(correo) ?? validarContrasena(contrasena));
    if (encontrado) {
      setError(encontrado);
      return;
    }

    setError(null);
    setEnviando(true);
    try {
      await registrarSolicitante(nombre, correo, contrasena);
      setContrasena('');
      router.replace((volver ?? '/') as never);
    } catch (e) {
      setError(mensajeDe(e, 'No se pudo crear la cuenta.'));
    } finally {
      setEnviando(false);
    }
  };

  // RN05: el dominio del correo decide quién aprueba las solicitudes.
  const requiereCoordinacion = correo.trim() !== '' && !validarCorreo(correo) && !esCorreoInstitucional(correo);

  const irAIngresar = () =>
    router.replace(volver ? { pathname: '/acceso/ingresar', params: { volver } } : '/acceso/ingresar');

  return {
    nombre,
    setNombre,
    correo,
    setCorreo,
    contrasena,
    setContrasena,
    error,
    enviando,
    requiereCoordinacion,
    crearCuenta,
    irAIngresar,
  };
}

export type CrearCuentaProps = ReturnType<typeof useCrearCuenta>;
