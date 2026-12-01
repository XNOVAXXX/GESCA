import { Pressable, ScrollView, Text, TextInput } from 'react-native';
import { Logo } from '@/compartido/componentes/Logo.view';
import { colors } from '@/compartido/tema';
import type { CrearCuentaProps } from './useCrearCuenta';
import { styles } from '../Acceso.styles';

export function CrearCuentaView(p: CrearCuentaProps) {
  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <Logo />
      <Text style={styles.titulo}>Crea tu cuenta</Text>
      <Text style={styles.subtitulo}>Con tu cuenta puedes solicitar espacios y seguir tus reservas.</Text>

      <Text style={styles.etiqueta}>Nombre completo</Text>
      <TextInput style={styles.campo} value={p.nombre} onChangeText={p.setNombre} autoComplete="name" />

      <Text style={styles.etiqueta}>Correo</Text>
      <TextInput
        style={styles.campo}
        value={p.correo}
        onChangeText={p.setCorreo}
        placeholder="nombre@pascualbravo.edu.co"
        placeholderTextColor={colors.textoSuave}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      {p.requiereCoordinacion && (
        <Text style={styles.aviso}>
          Tu correo no es institucional: tus solicitudes requerirán aprobación de Coordinación.
        </Text>
      )}

      <Text style={styles.etiqueta}>Contraseña</Text>
      <TextInput
        style={styles.campo}
        value={p.contrasena}
        onChangeText={p.setContrasena}
        placeholder="Mínimo 6 caracteres"
        placeholderTextColor={colors.textoSuave}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={p.crearCuenta}
      />

      {p.error && <Text style={styles.error}>{p.error}</Text>}

      <Pressable
        style={[styles.boton, p.enviando && styles.botonDeshabilitado]}
        disabled={p.enviando}
        onPress={p.crearCuenta}
        accessibilityRole="button"
      >
        <Text style={styles.textoBoton}>{p.enviando ? 'Creando cuenta…' : 'Crear cuenta'}</Text>
      </Pressable>

      <Pressable onPress={p.irAIngresar} accessibilityRole="link">
        <Text style={styles.enlace}>¿Ya tienes cuenta? Ingresa</Text>
      </Pressable>
    </ScrollView>
  );
}
