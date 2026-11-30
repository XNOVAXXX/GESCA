import { Pressable, ScrollView, Text, TextInput } from 'react-native';
import { Logo } from '@/compartido/componentes/Logo.view';
import { colors } from '@/compartido/tema';
import type { IngresarProps } from './useIngresar';
import { styles } from '../Acceso.styles';

export function IngresarView(p: IngresarProps) {
  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <Logo />
      <Text style={styles.titulo}>Ingresar</Text>
      <Text style={styles.subtitulo}>Ingresa con tu correo y contraseña.</Text>
      {p.avisoSesion && <Text style={styles.avisoSesion}>{p.avisoSesion}</Text>}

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

      <Text style={styles.etiqueta}>Contraseña</Text>
      <TextInput
        style={styles.campo}
        value={p.contrasena}
        onChangeText={p.setContrasena}
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={p.ingresar}
      />

      {p.error && <Text style={styles.error}>{p.error}</Text>}

      <Pressable
        style={[styles.boton, p.enviando && styles.botonDeshabilitado]}
        disabled={p.enviando}
        onPress={p.ingresar}
        accessibilityRole="button"
      >
        <Text style={styles.textoBoton}>{p.enviando ? 'Ingresando…' : 'Ingresar'}</Text>
      </Pressable>

      <Pressable onPress={p.irACrearCuenta} accessibilityRole="link">
        <Text style={styles.enlace}>¿No tienes cuenta? Créala para reservar</Text>
      </Pressable>
    </ScrollView>
  );
}
