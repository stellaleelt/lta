import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Carpark } from '../types';
import { getLotStatusInfo } from '../utils/helpers';
import { Navigation, Compass } from 'lucide-react';

interface CarparkMapProps {
  carparks: Carpark[];
  selectedCarpark: Carpark | null;
  onSelectCarpark: (carpark: Carpark) => void;
  userLocation: { lat: number; lng: number } | null;
  onLocateMe?: () => void;
}

export const CarparkMap: React.FC<CarparkMapProps> = ({
  carparks,
  selectedCarpark,
  onSelectCarpark,
  userLocation,
  onLocateMe,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Center on Singapore
    const map = L.map(mapContainerRef.current, {
      center: [1.3521, 103.8198],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: false,
    });

    // Clean, crisp vector-like tile layer (CartoDB Positron / OSM style)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update user location marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userLocation) {
      const icon = L.divIcon({
        className: 'custom-user-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <span class="absolute inline-flex h-8 w-8 rounded-full bg-blue-400 opacity-60 animate-ping"></span>
            <div class="relative w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
      } else {
        userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon, zIndexOffset: 1000 }).addTo(map);
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
  }, [userLocation]);

  // Update carpark markers with Geometric Balance pill styling
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const validCarparks = carparks.filter((cp) => cp.lat !== null && cp.lng !== null);

    validCarparks.slice(0, 400).forEach((cp) => {
      const isSelected = selectedCarpark?.id === cp.id;

      let badgeBg = '#2563eb'; // blue
      let textColor = '#ffffff';
      if (cp.availableLots === 0) {
        badgeBg = '#e11d48'; // rose
      } else if (cp.availableLots < 10) {
        badgeBg = '#ea580c'; // orange
      } else if (cp.availableLots > 50) {
        badgeBg = '#059669'; // emerald
      }

      const isHighLots = cp.availableLots > 99;
      const lotsDisplay = isHighLots ? '99+' : cp.availableLots;

      const icon = L.divIcon({
        className: 'custom-carpark-marker',
        html: `
          <button type="button" class="group flex items-center justify-center transition-transform duration-150 ${
            isSelected ? 'scale-125 z-50 ring-4 ring-blue-600 rounded-md' : 'hover:scale-110'
          }" style="outline: none;">
            <div style="background-color: ${badgeBg}; color: ${textColor};" class="px-2 py-0.5 rounded shadow-sm text-[11px] font-black tracking-tight flex items-center gap-1 border border-white font-sans">
              <span>${lotsDisplay}</span>
            </div>
          </button>
        `,
        iconSize: [38, 22],
        iconAnchor: [19, 11],
      });

      const marker = L.marker([cp.lat!, cp.lng!], { icon });

      marker.on('click', () => {
        onSelectCarpark(cp);
      });

      marker.addTo(layer);
    });
  }, [carparks, selectedCarpark, onSelectCarpark]);

  // Pan to selected carpark when changed
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedCarpark || selectedCarpark.lat === null || selectedCarpark.lng === null) return;

    map.flyTo([selectedCarpark.lat, selectedCarpark.lng], 16, {
      duration: 0.8,
    });
  }, [selectedCarpark]);

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([1.3521, 103.8198], 12, { duration: 0.6 });
  };

  return (
    <div className="relative w-full h-full min-h-[360px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-xs">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Map Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        {onLocateMe && (
          <button
            id="map-locate-btn"
            type="button"
            onClick={onLocateMe}
            title="Locate my position"
            className="w-9 h-9 bg-white rounded-lg shadow-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:text-blue-600 hover:bg-slate-50 active:scale-95 transition-all"
          >
            <Compass className="w-4 h-4" />
          </button>
        )}
        <button
          id="map-reset-btn"
          type="button"
          onClick={handleResetView}
          title="Reset to Singapore overview"
          className="w-9 h-9 bg-white rounded-lg shadow-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:text-blue-600 hover:bg-slate-50 active:scale-95 transition-all"
        >
          <Navigation className="w-4 h-4 rotate-45" />
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 text-[11px] flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <span className="w-2.5 h-2.5 rounded bg-emerald-600"></span>
          <span>&gt;50</span>
        </div>
        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <span className="w-2.5 h-2.5 rounded bg-blue-600"></span>
          <span>10–50</span>
        </div>
        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <span className="w-2.5 h-2.5 rounded bg-orange-500"></span>
          <span>&lt;10</span>
        </div>
        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <span className="w-2.5 h-2.5 rounded bg-rose-600"></span>
          <span>Full</span>
        </div>
      </div>
    </div>
  );
};
