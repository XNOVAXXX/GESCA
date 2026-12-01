// Reglas de acceso que se validan en pantalla antes de llamar a Supabase Auth.

export const LONGITUD_MINIMA_CONTRASENA = 6; // igual a minimum_password_length de Supabase Auth
export const DOMINIO_INSTITUCIONAL = '@pascualbravo.edu.co'; // RN05

// Sin expresiones regulares con retroceso: un "@" único, sin espacios y un dominio con punto interno.
export function validarCorreo(correo: string): string | null {
  const valor = correo.trim();
  const arroba = valor.indexOf('@');
  const dominio = valor.slice(arroba + 1);
  const valido =
    arroba > 0 &&
    arroba === valor.lastIndexOf('@') &&
    !/\s/.test(valor) &&
    dominio.includes('.') &&
    !dominio.startsWith('.') &&
    !dominio.endsWith('.');
  return valido ? null : 'Escribe un correo válido.';
}

export function validarContrasena(contrasena: string): string | null {
  return contrasena.length >= LONGITUD_MINIMA_CONTRASENA
    ? null
    : `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`;
}

// RN05: los correos externos necesitan aprobación de Coordinación.
export function esCorreoInstitucional(correo: string): boolean {
  return correo.trim().toLowerCase().endsWith(DOMINIO_INSTITUCIONAL);
}

export const MINUTOS_INACTIVIDAD = 15; // RNF02

export function sesionInactiva(ultimaActividad: number, ahora = Date.now()): boolean {
  return ahora - ultimaActividad >= MINUTOS_INACTIVIDAD * 60 * 1000;
}
