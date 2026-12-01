// Microservicio de USUARIOS: Supabase Auth + tabla usuarios.perfiles (RNF01, RN05).
// Todos los roles entran con correo y contraseña; el solicitante crea su cuenta él mismo.
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/compartido/supabase';
import type { Perfil, Rol } from './usuarios.tipos';

const CREDENCIALES_INVALIDAS = 'Correo o contraseña incorrectos.';

export async function iniciarSesionConContrasena(correo: string, contrasena: string): Promise<Perfil> {
  const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: contrasena });
  // Mismo mensaje para cualquier fallo: no revela si el correo existe.
  if (error) throw new Error(CREDENCIALES_INVALIDAS);

  const perfil = await obtenerPerfil();
  if (!perfil) {
    await supabase.auth.signOut();
    throw new Error(CREDENCIALES_INVALIDAS);
  }
  return perfil;
}

// Crea la cuenta de un solicitante con correo y contraseña, sin código ni enlace por correo.
// Requiere "Confirm email" apagado en Supabase Auth; si está encendido, Supabase no abre sesión.
export async function registrarSolicitante(nombre: string, correo: string, contrasena: string): Promise<Perfil> {
  const { data, error } = await supabase.auth.signUp({
    email: correo.trim().toLowerCase(),
    password: contrasena,
    options: { data: { nombre: nombre.trim() } },
  });
  if (error?.code === 'user_already_exists' || error?.status === 422) {
    throw new Error('Ya existe una cuenta con ese correo. Ingresa con tu contraseña.');
  }
  if (error?.code === 'weak_password') throw new Error('La contraseña es muy débil. Usa al menos 6 caracteres.');
  if (error) throw new Error('No se pudo crear la cuenta. Inténtalo de nuevo.');
  if (!data.session) throw new Error('La cuenta se creó, pero no se pudo abrir la sesión. Intenta ingresar.');

  const perfil = await obtenerPerfil();
  if (!perfil) throw new Error('No encontramos tu perfil. Inténtalo de nuevo.');
  return perfil;
}

export async function cerrarSesion(): Promise<void> {
  await supabase.auth.signOut();
}

export async function obtenerPerfil(): Promise<Perfil | null> {
  const { data: sesion } = await supabase.auth.getSession();
  const id = sesion.session?.user.id;
  if (!id) return null;

  const { data, error } = await supabase
    .schema('usuarios')
    .from('perfiles')
    .select('id, nombre, correo, rol')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error('No se pudo cargar tu perfil.');
  return data as Perfil | null;
}

// Avisa cada vez que la sesión empieza o termina. Devuelve la función para dejar de escuchar.
export function escucharSesion(alCambiar: (haySesion: boolean) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion: Session | null) => alCambiar(!!sesion));
  return () => data.subscription.unsubscribe();
}

// INSOFT-27: el administrador ve todos los perfiles (la RLS solo se los muestra a admin y coordinador).
export async function listarPerfiles(): Promise<Perfil[]> {
  const { data, error } = await supabase
    .schema('usuarios')
    .from('perfiles')
    .select('id, nombre, correo, rol')
    .order('nombre');
  if (error) throw new Error('No se pudieron cargar los usuarios.');
  return (data ?? []) as Perfil[];
}

// La base de datos decide si se puede: solo un admin cambia roles y siempre debe quedar un admin.
export async function cambiarRol(id: string, rol: Rol): Promise<void> {
  const { data, error } = await supabase
    .schema('usuarios')
    .from('perfiles')
    .update({ rol })
    .eq('id', id)
    .select('id');
  if (error?.code === 'P0001') throw new Error(error.message);
  if (error || !data?.length) throw new Error('No se pudo cambiar el rol.');
}
