// services/apiConfig.ts
import { API_ENDPOINTS_ACTIVE } from '../constants/apiEndpoints';

// Proveedor dinámico del token (inyectado desde authContext o almacenamiento)
let getAuthToken: (() => string | null | Promise<string | null>) | null = null;

export const setAuthTokenProvider = (
  provider: (() => string | null | Promise<string | null>) | null
) => {
  getAuthToken = provider;
};

function joinUrl(base: string, endpoint: string): string {
  const cleanBase = base.replace(/\/+$/, '');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${cleanBase}${cleanEndpoint}`;
}

async function buildHeaders(
  options: RequestInit,
  includeAuth: boolean
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (includeAuth && getAuthToken) {
    const token = await getAuthToken();
    if (token && !headers['Authorization'] && !headers['authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
}

async function executeRequest(
  baseUrl: string,
  endpoint: string,
  options: RequestInit = {},
  includeAuth = true
) {
  const url = joinUrl(baseUrl, endpoint);
  const headers = await buildHeaders(options, includeAuth);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const error = new Error(errorBody.message || `Error HTTP ${response.status}`) as Error & {
      statusCode?: number;
    };
    error.statusCode = response.status;
    throw error;
  }

  return response.json();
}

// Endpoints de autenticación (login, register, etc. no requieren token previo)
export const authRequest = async (endpoint: string, options: RequestInit = {}) => {
  return executeRequest(API_ENDPOINTS_ACTIVE.auth, endpoint, options, false);
};

// Endpoints protegidos de perfil, foto y datos personales
export const profileRequest = async (endpoint: string, options: RequestInit = {}) => {
  return executeRequest(API_ENDPOINTS_ACTIVE.profile, endpoint, options, true);
};

// Endpoints protegidos de órdenes (crear orden, historial de órdenes, etc.)
export const orderRequest = async (endpoint: string, options: RequestInit = {}) => {
  return executeRequest(API_ENDPOINTS_ACTIVE.orders, endpoint, options, true);
};