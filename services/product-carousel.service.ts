import { API_ENDPOINTS_ACTIVE } from '../constants/apiEndpoints';

export const fetchCarouselProducts = async () => {
  try {
    const response = await fetch(API_ENDPOINTS_ACTIVE.productCarousel, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: 10 }), // Ajusta el límite según necesites
    });

    if (!response.ok) {
      throw new Error(`Error en el servidor: ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error("Error obteniendo productos estrella:", error);
    return [];
  }
};