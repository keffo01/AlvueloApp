import colors from '@/constants/colors';
import Sizes from '@/constants/Sizes';
import { useAuth } from '@/context/authContext';
import { AuthService } from '@/services/auth.service';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [nickName, setNickName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login, updateUserData } = useAuth();
  const router = useRouter();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 55,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const primaryColor = colors.primary || '#1E88E5';
  const buttonColor = colors.secondary || primaryColor;

  const handleRegister = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanNickName = nickName.trim();
    const cleanPhone = phoneNumber.trim();

    if (!cleanEmail || !cleanNickName || !cleanPhone || !password) {
      return Alert.alert('Error', 'Por favor completa todos los campos.');
    }

    setLoading(true);
    try {
      const payload = {
        email: cleanEmail,
        nickName: cleanNickName,
        phoneNumber: cleanPhone,
        password,
      };

      const response = await AuthService.register(payload);
      console.log('Respuesta del registro:', JSON.stringify(response));

      if (response.statusCode == 400) {
        return Alert.alert('Error', response.message || 'Por favor vuelve a intentarlo.');
      }

      if (response.statusCode == 409) {
        return Alert.alert('Atención', 'Este correo electrónico ya está registrado.');
      }

      if (response.statusCode == 500) {
        return Alert.alert('Servidor', 'Error del servidor. Inténtalo más tarde.');
      }

      if (response.statusCode === 201 && response.token) {
        // Guarda el token en SecureStore y marca isNewUser = true en el contexto
        await login(response.token, true);

        // Asegura que email, nombre y teléfono queden disponibles de inmediato en userData
        updateUserData({
          email: cleanEmail,
          name: cleanNickName,
          phoneNumber: cleanPhone,
        });

        Alert.alert('¡Bienvenido!', 'Por favor, registra tu dirección inicial.');
      } else {
        Alert.alert('Error', response.message || 'No se pudo crear la cuenta.');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo conectar con el servidor.');
      console.error('Error en registro:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Cabecera superior curva */}
      <View style={[styles.topAccent, { backgroundColor: primaryColor }]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.card,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.logoRing}>
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
              />
            </View>

            <Text style={styles.title}>¡Bienvenido!</Text>
            <Text style={styles.subtitle}>
              Crea tu cuenta para empezar a pedir en Al Vuelo
            </Text>

            {/* Nombre de usuario */}
            <Text style={styles.fieldLabel}>Nombre de usuario</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={19}
                color="#64748B"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Tu nombre o apodo"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={nickName}
                onChangeText={setNickName}
                autoCapitalize="words"
                selectionColor={primaryColor}
              />
            </View>

            {/* Número de teléfono */}
            <Text style={styles.fieldLabel}>Número de teléfono</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="call-outline"
                size={19}
                color="#64748B"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Ej. 7000-0000"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                autoCapitalize="none"
                keyboardType="phone-pad"
                selectionColor={primaryColor}
              />
            </View>

            {/* Correo electrónico */}
            <Text style={styles.fieldLabel}>Correo electrónico</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={19}
                color="#64748B"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="ejemplo@correo.com"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                selectionColor={primaryColor}
              />
            </View>

            {/* Contraseña */}
            <Text style={styles.fieldLabel}>Contraseña</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={19}
                color="#64748B"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Crea una contraseña"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor={primaryColor}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>

            {/* Botón Registrarse */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                { backgroundColor: buttonColor },
                loading && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>Registrarse</Text>
                  <Ionicons name="checkmark-circle-outline" size={19} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Enlace a Iniciar Sesión */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>¿Ya tienes una cuenta? </Text>
              <TouchableOpacity
                onPress={() => router.push('/')}
                activeOpacity={0.7}
              >
                <Text style={[styles.signupLink, { color: primaryColor }]}>
                  Iniciar Sesión
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background || '#F4F7FB',
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 210,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Sizes.padding ? Sizes.padding * 1.25 : 20,
    paddingVertical: 28,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  logoRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  logo: {
    width: 74,
    height: 74,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 22,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    marginBottom: 14,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
    height: '100%',
  },
  eyeButton: {
    paddingLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerButton: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 20,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: '#64748B',
    fontSize: 14,
  },
  signupLink: {
    fontWeight: '800',
    fontSize: 14,
  },
});