import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

interface LTACarparkRaw {
  CarParkID: string;
  Area: string;
  Development: string;
  Location: string;
  AvailableLots: number;
  LotType: string;
  Agency: string;
}

interface ProcessedCarpark {
  id: string;
  carParkId: string;
  area: string;
  development: string;
  location: string;
  lat: number | null;
  lng: number | null;
  availableLots: number;
  lotType: string; // 'C' | 'H' | 'Y' | etc.
  lotTypeLabel: string;
  agency: string; // 'HDB' | 'LTA' | 'URA'
}

let cachedData: {
  carparks: ProcessedCarpark[];
  lastUpdated: string;
  totalLots: number;
  stats: {
    totalCarparks: number;
    totalLots: number;
    agencyCounts: Record<string, { carparks: number; lots: number }>;
    lotTypeCounts: Record<string, { carparks: number; lots: number }>;
  };
} | null = null;

let lastFetchTime = 0;
const CACHE_TTL_MS = 45 * 1000; // 45 seconds cache TTL

function parseCoordinates(locStr: string): { lat: number | null; lng: number | null } {
  if (!locStr || typeof locStr !== 'string') return { lat: null, lng: null };
  const cleaned = locStr.trim().replace(/,/g, ' ');
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const lat = parseFloat(parts[0]);
    const lng = parseFloat(parts[1]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= 1.1 && lat <= 1.55 && lng >= 103.5 && lng <= 104.2) {
      return { lat, lng };
    }
  }
  return { lat: null, lng: null };
}

function getLotTypeLabel(lotType: string): string {
  switch (lotType?.toUpperCase()) {
    case 'C':
      return 'Car';
    case 'H':
      return 'Heavy Vehicle';
    case 'Y':
      return 'Motorcycle';
    default:
      return lotType || 'Vehicle';
  }
}

async function fetchAllCarparks(): Promise<typeof cachedData> {
  const accountKey = process.env.LTA_ACCOUNT_KEY || 'liesB+x3QBON3p0+0Dk8SQ==';
  const baseUrl = 'https://datamall2.mytransport.sg/ltaodataservice/CarParkAvailabilityv2';

  const allRawItems: LTACarparkRaw[] = [];
  
  // DataMall returns max 500 items per request. Fetch until complete.
  let skip = 0;
  let hasMore = true;
  let page = 0;
  const maxPages = 15; // Safeguard

  while (hasMore && page < maxPages) {
    const url = `${baseUrl}?$skip=${skip}`;
    try {
      const response = await fetch(url, {
        headers: {
          AccountKey: accountKey,
          accept: 'application/json',
        },
      });

      if (!response.ok) {
        console.error(`LTA DataMall API error: status ${response.status} for skip ${skip}`);
        break;
      }

      const data = (await response.json()) as { value?: LTACarparkRaw[] };
      const items = data.value || [];
      allRawItems.push(...items);

      if (items.length < 500) {
        hasMore = false;
      } else {
        skip += 500;
        page++;
      }
    } catch (err) {
      console.error(`Failed to fetch carpark batch at skip=${skip}:`, err);
      break;
    }
  }

  // If fetch failed completely and we have previous cache, return previous cache
  if (allRawItems.length === 0 && cachedData) {
    return cachedData;
  }

  let totalLots = 0;
  const agencyCounts: Record<string, { carparks: number; lots: number }> = {};
  const lotTypeCounts: Record<string, { carparks: number; lots: number }> = {};

  const processed: ProcessedCarpark[] = allRawItems.map((item, idx) => {
    const { lat, lng } = parseCoordinates(item.Location);
    const availableLots = Math.max(0, parseInt(String(item.AvailableLots), 10) || 0);
    const agency = (item.Agency || 'OTHER').toUpperCase();
    const lotType = (item.LotType || 'C').toUpperCase();

    totalLots += availableLots;

    if (!agencyCounts[agency]) agencyCounts[agency] = { carparks: 0, lots: 0 };
    agencyCounts[agency].carparks += 1;
    agencyCounts[agency].lots += availableLots;

    if (!lotTypeCounts[lotType]) lotTypeCounts[lotType] = { carparks: 0, lots: 0 };
    lotTypeCounts[lotType].carparks += 1;
    lotTypeCounts[lotType].lots += availableLots;

    return {
      id: `${item.CarParkID || 'cp'}-${item.LotType || 'c'}-${idx}`,
      carParkId: item.CarParkID || `CP-${idx}`,
      area: (item.Area || '').trim(),
      development: (item.Development || 'Carpark').trim(),
      location: item.Location || '',
      lat,
      lng,
      availableLots,
      lotType,
      lotTypeLabel: getLotTypeLabel(lotType),
      agency,
    };
  });

  const result = {
    carparks: processed,
    lastUpdated: new Date().toISOString(),
    totalLots,
    stats: {
      totalCarparks: processed.length,
      totalLots,
      agencyCounts,
      lotTypeCounts,
    },
  };

  cachedData = result;
  lastFetchTime = Date.now();
  return result;
}

// API Routes
app.get('/api/carparks', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const now = Date.now();

    if (!cachedData || forceRefresh || now - lastFetchTime > CACHE_TTL_MS) {
      const data = await fetchAllCarparks();
      return res.json({
        success: true,
        cached: false,
        ...data,
      });
    }

    return res.json({
      success: true,
      cached: true,
      ...cachedData,
    });
  } catch (error: any) {
    console.error('Error serving carpark data:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Failed to fetch carpark availability',
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Live Carpark Availability Server running on http://localhost:${PORT}`);
  });
}

startServer();
