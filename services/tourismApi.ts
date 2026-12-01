import { getApiBaseUrl, getWhitelabelHostId } from './authApi';

const BASE = '/api/v1/tourism';

export type TourismSpot = {
  id: string;
  hostId: string;
  title: string;
  description: string | null;
  category: string;
  neighborhood: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  imageUrl: string | null;
  map3dEnabled: boolean;
  visitingTips: string | null;
  published: boolean;
  sortOrder: number;
  createdAt: string;
};

export type TourismItineraryStop = {
  id: string;
  spotId: string;
  sortOrder: number;
  note: string | null;
  spot?: TourismSpot;
};

export type TourismItinerary = {
  id: string;
  hostId: string;
  title: string;
  description: string | null;
  durationLabel: string | null;
  imageUrl: string | null;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  stops: TourismItineraryStop[];
};

export const TOURISM_CATEGORY_LABEL: Record<string, string> = {
  praia: 'Praia',
  lagoa: 'Lagoa',
  cultura: 'Cultura',
  natureza: 'Natureza',
  gastronomia: 'Gastronomia',
  mirante: 'Mirante',
  historia: 'História',
};

export const TOURISM_CATEGORY_COLOR: Record<string, string> = {
  praia: '#0284C7',
  lagoa: '#0F766E',
  cultura: '#7C3AED',
  natureza: '#16A34A',
  gastronomia: '#EA580C',
  mirante: '#CA8A04',
  historia: '#B45309',
};

async function tourismRequest<T>(path: string): Promise<T> {
  const hostId = getWhitelabelHostId();
  const url = `${getApiBaseUrl()}${path}${path.includes('?') ? '&' : '?'}hostId=${encodeURIComponent(hostId)}`;
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `Falha ao carregar turismo (${response.status})`);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export function listTourismSpots(): Promise<TourismSpot[]> {
  return tourismRequest<TourismSpot[]>(`${BASE}/spots?init=0&end=80`);
}

export function getTourismSpot(id: string): Promise<TourismSpot> {
  return tourismRequest<TourismSpot>(`${BASE}/spots/${encodeURIComponent(id)}`);
}

export function listTourismItineraries(): Promise<TourismItinerary[]> {
  return tourismRequest<TourismItinerary[]>(`${BASE}/itineraries?init=0&end=40`);
}

export function getTourismItinerary(id: string): Promise<TourismItinerary> {
  return tourismRequest<TourismItinerary>(`${BASE}/itineraries/${encodeURIComponent(id)}`);
}

export function tourismCategoryLabel(category: string): string {
  return TOURISM_CATEGORY_LABEL[category] ?? category;
}

export function tourismCategoryColor(category: string): string {
  return TOURISM_CATEGORY_COLOR[category] ?? '#0066CC';
}
