import colors from '@/constants/colors';
import Sizes from '@/constants/Sizes';
import { useAuth } from '@/context/authContext';
import { AuthService } from '@/services/auth.service';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert('Error', 'Por favor llena todos los campos');
      return;
    }

    setLoading(true);
    try {
      // Si ya obtienes el expoPushToken en algún helper, pásalo aquí; si no, queda omitido
      const payload: { email: string; password: string; expoPushToken?: string } = {
        email: cleanEmail,
        password,
      };

      const response = await AuthService.login(payload);
      const isSuccess = response.statusCode === 200 || Boolean(response.token);

      if (isSuccess && response.token) {

        const newUserFlag = Boolean(response.isNewUser);
        await login(response.token, newUserFlag);

        if (newUserFlag) {
          router.replace('/addresses/map');
        } else {
          router.replace('/(drawer)');
        }
        return;
      }

      Alert.alert('Error', response.message || 'Credenciales incorrectas');
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo conectar al servidor');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/images/logo.png')} style={styles.logo} />
      <Text style={styles.title}>¡Bienvenido!</Text>

      <TextInput
        placeholder="Correo electrónico"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        placeholder="Contraseña"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.loginButton}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Ingresar</Text>
        )}
      </TouchableOpacity>

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>¿No tienes una cuenta? </Text>
        <TouchableOpacity onPress={() => router.push('/register')}>
          <Text style={styles.signupLink}>Regístrate</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Recuperar contraseña </Text>
        <TouchableOpacity onPress={() => router.push('/forgot-password')}>
          <Text style={styles.signupLink}>aquí</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: Sizes.padding * 1.5,
    backgroundColor: colors.background,
  },
  logo: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: colors.text,
  },
  input: {
    backgroundColor: colors.white,
    padding: Sizes.padding,
    borderRadius: Sizes.radius,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loginButton: {
    backgroundColor: colors.primary,
    padding: Sizes.padding,
    borderRadius: Sizes.radius,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: Sizes.font,
  },
  // Estilos para el enlace de registro
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  signupText: {
    color: colors.lightText,
    fontSize: Sizes.font,
  },
  signupLink: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: Sizes.font,
  },
});