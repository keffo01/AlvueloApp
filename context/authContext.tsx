// context/authContext.tsx
import { profileRequest, setAuthTokenProvider } from '@/services/api.service';
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface UserData {
  email: string;
  role?: string;
  name?: string;
  phoneNumber?: string;
  photoProfile?: string;
  addresses?: any[];
  orders?: any[];
}

interface DecodedJwt {
  email?: string;
  sub?: string;
  role?: string;
  isNewUser?: boolean;
  exp?: number;
}

interface AuthContextType {
  userToken: string | null;
  userData: UserData | null;
  isNewUser: boolean;
  isLoading: boolean;
  setToken: (token: string) => Promise<void>;
  login: (token: string, isNew?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  updateUserData: (newData: Partial<UserData>) => void;
  refreshProfile: () => Promise<void>;
  completeOnboarding: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Conecta el token actual con profileRequest y orderRequest (con respaldo en SecureStore)
  useEffect(() => {
    setAuthTokenProvider(async () => {
      if (userToken) return userToken;
      return await SecureStore.getItemAsync('userToken');
    });
    return () => {
      setAuthTokenProvider(null);
    };
  }, [userToken]);

  const applyDecodedIdentity = useCallback((token: string): DecodedJwt | null => {
    try {
      const decoded: any = jwtDecode(token);

      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        return null;
      }

      const email = String(decoded.email || decoded.sub || '').trim().toLowerCase();
      const resolvedName = decoded.nickName || decoded.name || '';

      setUserData((prev) => ({
        ...prev,
        email: email || prev?.email || '',
        role: decoded.role || prev?.role || 'USER',
        ...(resolvedName ? { name: resolvedName } : {}),
      }));

      if (typeof decoded.isNewUser === 'boolean') {
        setIsNewUser(decoded.isNewUser);
      }

      return decoded;
    } catch (error) {
      console.error('Error al decodificar el JWT:', error);
      return null;
    }
  }, []);

  // Consulta perfil y foto de perfil en tiempo real desde la API protegida
  const refreshProfile = useCallback(async () => {
    try {
      const profileRes = await profileRequest('/get-profile', { method: 'GET' });

      const raw = profileRes.profile || profileRes.user || profileRes;
      const nestedProfile = raw.Profile || raw.profile || raw;

      const photoUrl =
        nestedProfile.photoProfile ||
        nestedProfile.photoUrl ||
        raw.photoProfile ||
        '';

      setUserData((prev) => ({
        email: String(raw.email || prev?.email || '').trim().toLowerCase(),
        role: raw.role || nestedProfile.role || prev?.role || 'USER',
        name:
          nestedProfile.nickName ||
          nestedProfile.name ||
          raw.nickName ||
          raw.name ||
          prev?.name ||
          '',
        phoneNumber:
          nestedProfile.phoneNumber ||
          raw.phoneNumber ||
          prev?.phoneNumber ||
          '',
        photoProfile: photoUrl
          ? `${photoUrl}${photoUrl.includes('?') ? '&' : '?'}t=${Date.now()}`
          : '',
        addresses: Array.isArray(raw.addresses)
          ? raw.addresses
          : Array.isArray(raw.addressData)
            ? raw.addressData
            : prev?.addresses || [],
      }));
    } catch (error) {
      console.warn('No se pudo refrescar el perfil desde API:', error);
    }
  }, []);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync('userToken');
        if (storedToken) {
          const decoded = applyDecodedIdentity(storedToken);
          if (decoded) {
            setUserToken(storedToken);
          } else {
            await SecureStore.deleteItemAsync('userToken');
            setUserToken(null);
            setUserData(null);
          }
        }
      } catch (e) {
        console.error('Error cargando sesión:', e);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, [applyDecodedIdentity]);

  // Refresca perfil automáticamente cuando hay un token válido activo
  useEffect(() => {
    if (userToken && !isLoading) {
      refreshProfile();
    }
  }, [userToken, isLoading, refreshProfile]);

  const setToken = useCallback(
    async (token: string) => {
      await SecureStore.setItemAsync('userToken', String(token));
      setUserToken(token);
      applyDecodedIdentity(token);
    },
    [applyDecodedIdentity]
  );

  const login = useCallback(
    async (token: string, isNew?: boolean) => {
      await SecureStore.setItemAsync('userToken', String(token));
      setUserToken(token);
      applyDecodedIdentity(token);
      if (typeof isNew === 'boolean') {
        setIsNewUser(isNew);
      }
    },
    [applyDecodedIdentity]
  );

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('userToken');
    setUserToken(null);
    setUserData(null);
    setIsNewUser(false);
  }, []);

  const updateUserData = useCallback((newData: Partial<UserData>) => {
    setUserData((prev) => (prev ? { ...prev, ...newData } : { email: '', ...newData }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setIsNewUser(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        userToken,
        userData,
        isNewUser,
        login,
        setToken,
        logout,
        updateUserData,
        refreshProfile,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
};