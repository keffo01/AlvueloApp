import Colors from '@/constants/colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/authContext';
import { UserService } from '../../services/user.service';

export default function UpdatePersonalData() {
  const { userData, updateUserData, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  // Estados del formulario
  const [phone, setPhone] = useState(userData?.phoneNumber || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Visibilidad de contraseñas
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Animación de entrada
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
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

  useEffect(() => {
    if (userData?.phoneNumber && !phone) {
      setPhone(userData.phoneNumber);
    }
  }, [userData?.phoneNumber, phone]);

  const handleUpdate = async () => {
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      return Alert.alert('Error', 'El teléfono es obligatorio.');
    }

    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        return Alert.alert('Error', 'Completa todos los campos de contraseña.');
      }
      if (newPassword !== confirmPassword) {
        return Alert.alert('Error', 'Las nuevas contraseñas no coinciden.');
      }
      if (newPassword.length < 6) {
        return Alert.alert(
          'Error',
          'La nueva contraseña debe tener al menos 6 caracteres.'
        );
      }
    }

    try {
      setLoading(true);
      await UserService.updatePersonalData({
        email: userData?.email || '',
        phoneNumber: trimmedPhone,
        currentPassword: currentPassword || null,
        newPassword: newPassword || null,
      });

      updateUserData({ phoneNumber: trimmedPhone });
      if (refreshProfile) {
        await refreshProfile();
      }

      Alert.alert('¡Éxito!', 'Datos actualizados correctamente.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message || 'No se pudo actualizar la información.'
      );
    } finally {
      setLoading(false);
    }
  };

  const primaryColor = Colors.primary || '#1E88E5';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen
        options={{
          title: 'Datos Personales',
          headerStyle: { backgroundColor: primaryColor },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
        }}
      />

      {/* Cabecera de color de marca */}
      <View style={[styles.topAccent, { backgroundColor: primaryColor }]} />

      <Animated.View
        style={[
          styles.contentWrapper,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Tarjeta 1: Contacto */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconBadge, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="call-outline" size={20} color={primaryColor} />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.titleSection}>Información de Contacto</Text>
              <Text style={styles.subtitle}>
                Mantén tu número al día para entregas rápidas
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Número de Teléfono</Text>
          <View style={styles.inputWrapper}>
            <Ionicons
              name="phone-portrait-outline"
              size={18}
              color="#64748B"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="Ej: 77778888"
              placeholderTextColor="#94A3B8"
            />
          </View>
        </View>

        {/* Tarjeta 2: Seguridad / Contraseña */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconBadge, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color="#2E7D32"
              />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.titleSection}>Cambiar Contraseña</Text>
              <Text style={styles.subtitle}>
                Deja en blanco si no deseas cambiarla
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Contraseña Actual</Text>
          <View style={styles.inputWrapper}>
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color="#64748B"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry={!showCurrentPass}
              placeholder="********"
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              onPress={() => setShowCurrentPass((prev) => !prev)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showCurrentPass ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nueva Contraseña</Text>
          <View style={styles.inputWrapper}>
            <Ionicons
              name="key-outline"
              size={18}
              color="#64748B"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNewPass}
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              onPress={() => setShowNewPass((prev) => !prev)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showNewPass ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirmar Nueva Contraseña</Text>
          <View style={styles.inputWrapper}>
            <Ionicons
              name="checkmark-done-outline"
              size={18}
              color="#64748B"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPass}
              placeholder="********"
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPass((prev) => !prev)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showConfirmPass ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Botón Guardar Cambios */}
        <TouchableOpacity
          style={[
            styles.btnUpdate,
            { backgroundColor: loading ? '#94A3B8' : primaryColor },
          ]}
          onPress={handleUpdate}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={styles.btnText}>Guardar Cambios</Text>
            </>
          )}
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F4F7FB',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  topAccent: {
    height: 84,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  contentWrapper: {
    marginTop: -46,
    paddingHorizontal: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  titleSection: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 6,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  eyeButton: {
    padding: 4,
    marginLeft: 6,
  },
  btnUpdate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 6,
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});