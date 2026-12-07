import colors from '@/constants/colors';
import Sizes from '@/constants/Sizes';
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

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [loading, setLoading] = useState(false);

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

  const handleRequestCode = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      Alert.alert('Error', 'Ingresa un correo electrónico válido.');
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.forgotPassword(cleanEmail);

      Alert.alert(
        'Solicitud enviada',
        response?.message ||
          'Si el correo está registrado, recibirás instrucciones o un código para restablecer tu contraseña.'
      );
      setStep('reset');
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message || 'No se pudo procesar la solicitud de recuperación.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Completa todos los campos obligatorios.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.forgotPassword(cleanEmail);

      Alert.alert(
        'Contraseña actualizada',
        response?.message || 'Tu contraseña ha sido actualizada correctamente.',
        [
          {
            text: 'Ir a Iniciar Sesión',
            onPress: () => router.replace('/'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message || 'No se pudo restablecer la contraseña.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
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

            <Text style={styles.title}>Recuperar contraseña</Text>
            <Text style={styles.subtitle}>
              {step === 'request'
                ? 'Ingresa tu correo para iniciar la recuperación de tu cuenta'
                : 'Ingresa el código (si aplica) y define tu nueva contraseña'}
            </Text>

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
                editable={step === 'request'}
              />
            </View>

            {step === 'reset' && (
              <>
                <Text style={styles.fieldLabel}>Código de verificación</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="key-outline"
                    size={19}
                    color="#64748B"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    placeholder="Código recibido (opcional si no usas OTP)"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    value={code}
                    onChangeText={setCode}
                    autoCapitalize="none"
                    autoCorrect={false}
                    selectionColor={primaryColor}
                  />
                </View>

                <Text style={styles.fieldLabel}>Nueva contraseña</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color="#64748B"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    placeholder="Mínimo 6 caracteres"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    value={newPassword}
                    onChangeText={setNewPassword}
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

                <Text style={styles.fieldLabel}>Confirmar contraseña</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={19}
                    color="#64748B"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    placeholder="Repite la nueva contraseña"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    selectionColor={primaryColor}
                  />
                </View>
              </>
            )}

            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: primaryColor },
                loading && styles.buttonDisabled,
              ]}
              onPress={step === 'request' ? handleRequestCode : handleResetPassword}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>
                    {step === 'request'
                      ? 'Continuar'
                      : 'Guardar nueva contraseña'}
                  </Text>
                  <Ionicons
                    name={
                      step === 'request' ? 'arrow-forward' : 'checkmark-circle'
                    }
                    size={18}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </TouchableOpacity>

            {step === 'reset' && (
              <TouchableOpacity
                onPress={() => setStep('request')}
                style={styles.secondaryLinkBtn}
                activeOpacity={0.7}
              >
                <Text style={[styles.secondaryLinkText, { color: primaryColor }]}>
                  Cambiar correo electrónico
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.divider} />

            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>¿Recordaste tu contraseña? </Text>
              <TouchableOpacity
                onPress={() => router.replace('/')}
                activeOpacity={0.7}
              >
                <Text style={[styles.footerLink, { color: primaryColor }]}>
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
    paddingVertical: 32,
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
    fontSize: 25,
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
    lineHeight: 18,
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
  primaryButton: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    shadowColor: colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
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
  secondaryLinkBtn: {
    marginTop: 14,
    alignItems: 'center',
  },
  secondaryLinkText: {
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 20,
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
  },
  footerLink: {
    fontWeight: '800',
    fontSize: 14,
  },
});