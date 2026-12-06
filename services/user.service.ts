import { profileRequest } from './api.service';

export interface Address {
  id: string;
  label: string;
  fullAddress: string;
  reference: string;
  coords: {
    latitude: number;
    longitude: number;
  };
}

function extractRawOrdersArray(rawData: any): any[] {
  if (!rawData) return [];

  // 1. Si el backend ya devuelve directamente el arreglo de órdenes
  if (Array.isArray(rawData)) {
    return rawData;
  }

  // 2. Si viene envuelto en { body: "..." } o { data: ... }
  const payload =
    typeof rawData?.body === 'string'
      ? JSON.parse(rawData.body)
      : rawData?.data && typeof rawData.data === 'object'
        ? rawData.data
        : rawData;

  if (Array.isArray(payload)) {
    return payload;
  }

  // 3. Si viene en payload.orders como Array
  if (Array.isArray(payload?.orders)) {
    return payload.orders;
  }

  // 4. Si viene en payload.orders como Map/Objeto
  if (payload?.orders && typeof payload.orders === 'object') {
    return Object.entries(payload.orders).map(([orderId, order]: [string, any]) => ({
      orderId: order?.orderId || orderId,
      ...order,
    }));
  }

  return [];
}

function normalizeOrdersList(rawData: any): any[] {
  const source = extractRawOrdersArray(rawData);

  return [...source]
    .filter((item) => item && typeof item === 'object')
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.orderData?.createdAt || 0).getTime() -
        new Date(a.createdAt || a.orderData?.createdAt || 0).getTime()
    );
}

export const UserService = {
  // Obtener perfil completo
  getProfile: async (email: string) => {
    return profileRequest(`/get-profile?email=${encodeURIComponent(email)}`, {
      method: 'GET',
    });
  },

  // Guardar o Actualizar dirección (Maneja tanto objeto como array)
  updateAddress: async (
    email: string,
    addressData: Address | Address[],
    hasAddress: boolean = true
  ) => {
    return profileRequest('/update-address', {
      method: 'POST',
      body: JSON.stringify({ email, addressData, hasAddress }),
    });
  },

  // El borrado ahora es simple usando updateAddress enviando la lista filtrada
  deleteAddress: async (email: string, updatedList: Address[]) => {
    return UserService.updateAddress(email, updatedList, updatedList.length > 0);
  },

  /**
   * Sube la imagen de perfil a S3 y actualiza DynamoDB
   * @param email Correo del usuario (ID)
   * @param base64Image Imagen en formato data:image/jpeg;base64,...
   */
  uploadProfilePicture: async (email: string, base64Image: string) => {
    try {
      const data = await profileRequest('/upload-profile-pic', {
        method: 'POST',
        body: JSON.stringify({ email, image: base64Image }),
      });

      if (!data || !data.profilePic) {
        throw new Error('Respuesta inesperada del servidor');
      }

      return data;
    } catch (error) {
      console.error('Error en el servicio:', error);
      throw error;
    }
  },

  // Actualizar datos personales
  updatePersonalData: async (payload: {
    email: string;
    phoneNumber: string;
    currentPassword?: string | null;
    newPassword?: string | null;
  }) => {
    try {
      const data = await profileRequest('/update-personal-data', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Error al actualizar datos'
      );
    }
  },

  // Obtener historial de órdenes del cliente vía orderRequest
  getMyOrders: async (email: string) => {
  try {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) {
      throw new Error('No se encontró el correo de la sesión activa.');
    }

    const data = await profileRequest(
      `/orders?email=${encodeURIComponent(cleanEmail)}`,
      { method: 'GET' }
    );

    const payload = typeof data?.body === 'string' ? JSON.parse(data.body) : data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.orders)
        ? payload.orders
        : [];

    return [...rawList]
      .filter((item) => item && typeof item === 'object')
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.orderData?.createdAt || 0).getTime() -
          new Date(a.createdAt || a.orderData?.createdAt || 0).getTime()
      );
  } catch (error: any) {
    throw new Error(
      error?.message || 'No se pudieron obtener las órdenes.'
    );
  }
},
};