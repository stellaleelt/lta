export interface Carpark {
  id: string;
  carParkId: string;
  area: string;
  development: string;
  location: string;
  lat: number | null;
  lng: number | null;
  availableLots: number;
  lotType: string; // 'C' | 'H' | 'Y'
  lotTypeLabel: string;
  agency: string; // 'HDB' | 'LTA' | 'URA'
  distanceKm?: number | null;
}

export interface CarparkStats {
  totalCarparks: number;
  totalLots: number;
  agencyCounts: Record<string, { carparks: number; lots: number }>;
  lotTypeCounts: Record<string, { carparks: number; lots: number }>;
}

export interface ApiResponse {
  success: boolean;
  cached?: boolean;
  carparks: Carpark[];
  lastUpdated: string;
  totalLots: number;
  stats: CarparkStats;
  error?: string;
}

export type LotStatus = 'all' | 'high' | 'medium' | 'low' | 'full';
export type SortOption = 'available-desc' | 'available-asc' | 'nearest' | 'name-asc';
export type ViewMode = 'split' | 'map' | 'list';
