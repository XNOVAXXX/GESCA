// Pruebas del microservicio de usuarios con Supabase simulado (no se conecta a internet).
import { iniciarSesionConContrasena, registrarSolicitante } from './usuarios.api';
import { supabase } from '@/compartido/supabase';

jest.mock('@/compartido/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      getSession: jest.fn(),
    },
    schema: jest.fn(),
  },
}));

const auth = supabase.auth as jest.Mocked<typeof supabase.auth>;
const schema = supabase.schema as jest.Mock;

describe('Acceso de usuarios', () => {
  it('1. una contraseña incorrecta da un error que no revela qué dato falló (INSOFT-23)', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials' } } as never);

    await expect(iniciarSesionConContrasena('laura@pascualbravo.edu.co', 'mala')).rejects.toThrow(
      'Correo o contraseña incorrectos.',
    );
  });

  it('2. crear cuenta con correo y contraseña abre sesión como solicitante, sin código (INSOFT-24)', async () => {
    const solicitante = { id: 'u1', nombre: 'Ana Pérez', correo: 'ana@gmail.com', rol: 'solicitante' };
    auth.signUp.mockResolvedValue({ data: { session: { user: { id: 'u1' } } }, error: null } as never);
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } } } as never);
    const maybeSingle = jest.fn().mockResolvedValue({ data: solicitante, error: null });
    schema.mockReturnValue({
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
    });

    await expect(registrarSolicitante(' Ana Pérez ', 'Ana@Gmail.com', 'secreta1')).resolves.toEqual(solicitante);
    expect(auth.signUp).toHaveBeenCalledWith({
      email: 'ana@gmail.com',
      password: 'secreta1',
      options: { data: { nombre: 'Ana Pérez' } },
    });
  });
});
