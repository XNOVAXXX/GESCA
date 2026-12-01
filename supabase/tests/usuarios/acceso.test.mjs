// Prueba de extremo a extremo del acceso (INSOFT-23 y INSOFT-24) contra el Supabase local.
// Uso (desde app/, para tener @supabase/supabase-js):
//   SUPABASE_URL=... SUPABASE_ANON_KEY=... SUPABASE_SERVICE_ROLE_KEY=... node ../supabase/tests/usuarios/acceso.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';

// supabase-js se toma de app/node_modules (el directorio desde donde se ejecuta).
const { createClient } = createRequire(`${process.cwd()}/`)('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  throw new Error('Faltan SUPABASE_URL, SUPABASE_ANON_KEY o SUPABASE_SERVICE_ROLE_KEY');
}

const sinSesion = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, serviceKey, sinSesion);
const cliente = () => createClient(url, anonKey, sinSesion);
const sufijo = Date.now();

async function perfilPropio(c) {
  const { data: u } = await c.auth.getUser();
  const { data, error } = await c.schema('usuarios').from('perfiles').select('nombre, correo, rol').eq('id', u.user.id).single();
  assert.ifError(error);
  return data;
}

// --- INSOFT-23: Administrador con contraseña ---------------------------------------------
const correoAdmin = `admin.${sufijo}@pascualbravo.edu.co`;
const contrasena = 'Clave-segura-123';

await test('crear un administrador (Auth + rol en usuarios.perfiles)', async () => {
  const { data, error } = await admin.auth.admin.createUser({
    email: correoAdmin,
    password: contrasena,
    email_confirm: true,
    user_metadata: { nombre: 'Admin de Prueba' },
  });
  assert.ifError(error);
  const { error: e2 } = await admin.schema('usuarios').from('perfiles').update({ rol: 'admin' }).eq('id', data.user.id);
  assert.ifError(e2);
});

await test('contraseña incorrecta: rechazada sin decir qué dato falló', async () => {
  const { error } = await cliente().auth.signInWithPassword({ email: correoAdmin, password: 'otra-clave' });
  assert.ok(error, 'debía fallar');
  assert.equal(error.code, 'invalid_credentials');
});

await test('correo inexistente: mismo error que contraseña incorrecta', async () => {
  const { error } = await cliente().auth.signInWithPassword({ email: `nadie.${sufijo}@pascualbravo.edu.co`, password: contrasena });
  assert.ok(error, 'debía fallar');
  assert.equal(error.code, 'invalid_credentials');
});

await test('credenciales válidas: sesión con rol admin', async () => {
  const c = cliente();
  const { error } = await c.auth.signInWithPassword({ email: correoAdmin, password: contrasena });
  assert.ifError(error);
  const p = await perfilPropio(c);
  assert.equal(p.rol, 'admin');
  assert.equal(p.nombre, 'Admin de Prueba');
});

// --- INSOFT-24: Solicitante crea su cuenta con correo y contraseña (sin código) -----------
const correoExterno = `visitante.${sufijo}@gmail.com`;
const contrasenaExterno = 'Clave-visitante-123';

await test('solicitante nuevo con correo externo: crear cuenta abre sesión de inmediato', async () => {
  const c = cliente();
  const { data, error } = await c.auth.signUp({
    email: correoExterno,
    password: contrasenaExterno,
    options: { data: { nombre: 'Visitante Externo' } },
  });
  assert.ifError(error);
  assert.ok(data.session, 'debía abrir sesión sin confirmar el correo');
  const p = await perfilPropio(c);
  assert.equal(p.rol, 'solicitante');
  assert.equal(p.correo, correoExterno);
  assert.equal(p.nombre, 'Visitante Externo');
});

await test('solicitante: vuelve a entrar con su contraseña', async () => {
  const c = cliente();
  const { error } = await c.auth.signInWithPassword({ email: correoExterno, password: contrasenaExterno });
  assert.ifError(error);
  assert.equal((await perfilPropio(c)).rol, 'solicitante');
});

await test('un solicitante no puede subirse de rol', async () => {
  const c = cliente();
  await c.auth.signInWithPassword({ email: correoExterno, password: contrasenaExterno });
  const { data: u } = await c.auth.getUser();
  await c.schema('usuarios').from('perfiles').update({ rol: 'admin' }).eq('id', u.user.id);
  const p = await perfilPropio(c);
  assert.equal(p.rol, 'solicitante');
});
