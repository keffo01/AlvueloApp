import { Establishment } from '../models/commons.model';
import { API_ENDPOINTS_ACTIVE } from '../constants/apiEndpoints';

export const fetchAllEstablishments = async (): Promise<Establishment[]> => {
  try {
    const response = await fetch(API_ENDPOINTS_ACTIVE.establishmentsList, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: 10 }), 
    });

    if (!response.ok) throw new Error(`Error: ${response.status}`);

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error("Error obteniendo establecimientos:", error);
    return [];
  }
};