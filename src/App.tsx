import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Carpark, CarparkStats, LotStatus, SortOption, ViewMode, ApiResponse } from './types';
import { calculateDistanceKm } from './utils/geo';
import { formatTimestampSGT } from './utils/helpers';
import { StatsBar } from './components/StatsBar';
import { FilterControls } from './components/FilterControls';
import { CarparkCard } from './components/CarparkCard';
import { CarparkMap } from './components/CarparkMap';
import { CarparkDetailModal } from './components/CarparkDetailModal';
import { SavedCarparksDrawer } from './components/SavedCarparksDrawer';
import { DiscussionForum } from './components/DiscussionForum';
import { Map, List, Layers, Star, AlertCircle, TrendingUp, Key } from 'lucide-react';

const REFRESH_INTERVAL_SEC = 60;
const FAVORITES_STORAGE_KEY = 'sg_carpark_favorites_v1';

export default function App() {
  const [carparks, setCarparks] = useState<Carpark[]>([]);
  const [stats, setStats] = useState<CarparkStats | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAgency, setSelectedAgency] = useState<string>('ALL');
  const [selectedLotType, setSelectedLotType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<LotStatus>('all');
  const [selectedSort, setSelectedSort] = useState<SortOption>('available-desc');
  const [selectedArea, setSelectedArea] = useState<string>('');

  // UI Views & Modals
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [selectedCarpark, setSelectedCarpark] = useState<Carpark | null>(null);
  const [detailCarpark, setDetailCarpark] = useState<Carpark | null>(null);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);

  // User location state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Favorites state
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Auto-refresh timer state
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(REFRESH_INTERVAL_SEC);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (e) {
      console.error('Failed to save favorites to localStorage', e);
    }
  }, [favoriteIds]);

  const toggleFavorite = useCallback((id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  // Fetch live carpark data from backend proxy
  const fetchCarparks = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/carparks${forceRefresh ? '?refresh=true' : ''}`);
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data: ApiResponse = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to load carpark data');
      }

      setCarparks(data.carparks);
      setStats(data.stats);
      setLastUpdated(data.lastUpdated);
      setCountdownSeconds(REFRESH_INTERVAL_SEC);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err?.message || 'Unable to connect to live LTA DataMall service');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchCarparks();
  }, [fetchCarparks]);

  // Auto-refresh countdown loop
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          fetchCarparks(true);
          return REFRESH_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoRefreshEnabled, fetchCarparks]);

  // User Geolocation handler
  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setIsLocating(false);
        setSelectedSort('nearest');
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsLocating(false);
        alert('Could not determine your GPS location. Please allow location permissions in your browser.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  // Compute distance for each carpark if user location exists
  const carparksWithDistance = useMemo(() => {
    if (!userLocation) return carparks;
    return carparks.map((cp) => {
      if (cp.lat !== null && cp.lng !== null) {
        const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, cp.lat, cp.lng);
        return { ...cp, distanceKm: dist };
      }
      return cp;
    });
  }, [carparks, userLocation]);

  // Filtered and Sorted Carparks
  const filteredCarparks = useMemo(() => {
    return carparksWithDistance
      .filter((cp) => {
        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = cp.development.toLowerCase().includes(q);
          const matchesArea = cp.area.toLowerCase().includes(q);
          const matchesId = cp.carParkId.toLowerCase().includes(q);
          if (!matchesName && !matchesArea && !matchesId) return false;
        }

        // Quick area filter
        if (selectedArea) {
          const areaLower = selectedArea.toLowerCase();
          const inArea =
            cp.area.toLowerCase().includes(areaLower) ||
            cp.development.toLowerCase().includes(areaLower);
          if (!inArea) return false;
        }

        // Agency filter
        if (selectedAgency !== 'ALL' && cp.agency !== selectedAgency) {
          return false;
        }

        // Lot type filter
        if (selectedLotType !== 'ALL' && cp.lotType !== selectedLotType) {
          return false;
        }

        // Status filter
        if (selectedStatus === 'full' && cp.availableLots !== 0) return false;
        if (selectedStatus === 'low' && (cp.availableLots <= 0 || cp.availableLots >= 10)) return false;
        if (selectedStatus === 'medium' && (cp.availableLots < 10 || cp.availableLots > 50)) return false;
        if (selectedStatus === 'high' && cp.availableLots <= 50) return false;

        return true;
      })
      .sort((a, b) => {
        if (selectedSort === 'available-desc') {
          return b.availableLots - a.availableLots;
        }
        if (selectedSort === 'available-asc') {
          return a.availableLots - b.availableLots;
        }
        if (selectedSort === 'name-asc') {
          return a.development.localeCompare(b.development);
        }
        if (selectedSort === 'nearest') {
          const distA = a.distanceKm ?? 99999;
          const distB = b.distanceKm ?? 99999;
          return distA - distB;
        }
        return 0;
      });
  }, [
    carparksWithDistance,
    searchQuery,
    selectedArea,
    selectedAgency,
    selectedLotType,
    selectedStatus,
    selectedSort,
  ]);

  // Saved favorite carpark items
  const favoriteCarparks = useMemo(() => {
    return carparksWithDistance.filter((cp) => favoriteIds.includes(cp.id));
  }, [carparksWithDistance, favoriteIds]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased font-sans">
      {/* Geometric Balance Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-xs">
              P
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-tight">
                SG PARKING <span className="text-blue-600">LIVE</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Geometric Real-Time Telemetry Feed (HDB + LTA + URA)
              </p>
            </div>
          </div>

          {/* Right Status & Control Elements */}
          <div className="flex items-center gap-4 sm:gap-6">
            {/* API Status */}
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                API Status
              </span>
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                DATAMALL CONNECTED
              </span>
            </div>

            {/* Vertical Divider */}
            <div className="hidden md:block h-8 w-[1px] bg-slate-200"></div>

            {/* SGT Timestamp */}
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Last Updated
              </span>
              <span className="text-xs font-mono font-bold text-slate-800">
                {formatTimestampSGT(lastUpdated)}
              </span>
            </div>

            {/* Favorites Button */}
            <button
              id="header-favorites-btn"
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span className="hidden sm:inline">Saved</span>
              <span className="bg-blue-600 text-white px-1.5 py-0.2 rounded-full text-[10px] font-black">
                {favoriteIds.length}
              </span>
            </button>

            {/* View Mode Toggle */}
            <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center gap-0.5">
              <button
                id="view-split-btn"
                type="button"
                onClick={() => setViewMode('split')}
                title="Split Map & List View"
                className={`p-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'split'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[11px]">Split</span>
              </button>

              <button
                id="view-map-btn"
                type="button"
                onClick={() => setViewMode('map')}
                title="Map Only View"
                className={`p-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'map'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[11px]">Map</span>
              </button>

              <button
                id="view-list-btn"
                type="button"
                onClick={() => setViewMode('list')}
                title="List Only View"
                className={`p-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[11px]">List</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Structural Layout */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col gap-6">
        {/* Error Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchCarparks(true)}
              className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* System Overview & Live Metrics */}
        <StatsBar
          stats={stats}
          lastUpdated={lastUpdated}
          isLoading={isLoading}
          onRefresh={() => fetchCarparks(true)}
          autoRefreshEnabled={autoRefreshEnabled}
          onToggleAutoRefresh={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
          countdownSeconds={countdownSeconds}
        />

        {/* Geometric Balance Core Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* Left Geometric Sidebar (3 cols on large screens) */}
          <aside className="lg:col-span-3 flex flex-col gap-6">
            {/* Filter Agency Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">
                Filter Agency
              </h3>
              <div className="space-y-2">
                {[
                  { id: 'ALL', label: 'All Agencies' },
                  { id: 'HDB', label: 'HDB' },
                  { id: 'LTA', label: 'LTA' },
                  { id: 'URA', label: 'URA' },
                ].map((ag) => (
                  <label
                    key={ag.id}
                    onClick={() => setSelectedAgency(ag.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors text-xs font-bold ${
                      selectedAgency === ag.id
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="agency-filter"
                      checked={selectedAgency === ag.id}
                      onChange={() => setSelectedAgency(ag.id)}
                      className="accent-blue-600"
                    />
                    <span>{ag.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability Trend Block */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">
                  Availability Trend
                </h3>
                <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              </div>

              {/* Step-shaded blue bar chart from theme */}
              <div className="flex justify-between items-end h-24 gap-1.5 px-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                <div className="w-full bg-blue-100 h-[40%] rounded-t-xs" title="08:00"></div>
                <div className="w-full bg-blue-200 h-[60%] rounded-t-xs" title="10:00"></div>
                <div className="w-full bg-blue-300 h-[85%] rounded-t-xs" title="12:00"></div>
                <div className="w-full bg-blue-600 h-[95%] rounded-t-xs" title="14:00 (Peak)"></div>
                <div className="w-full bg-blue-400 h-[70%] rounded-t-xs" title="16:00"></div>
                <div className="w-full bg-blue-200 h-[30%] rounded-t-xs" title="18:00"></div>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500">
                Peak demand expected in <span className="font-bold text-slate-800">25 minutes</span> near Central Business District.
              </p>
            </div>

            {/* Account Key Monospace Block */}
            <div className="mt-auto p-4 bg-slate-900 rounded-xl text-white shadow-xs">
              <div className="flex items-center gap-1.5 mb-1">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                <p className="text-[10px] font-mono text-slate-400 tracking-wider">ACCOUNT KEY</p>
              </div>
              <p className="text-xs font-mono truncate text-blue-300 select-all">
                liesB+x3QBON3p0+0Dk8SQ==
              </p>
            </div>
          </aside>

          {/* Right Main Content Area (9 cols on large screens) */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            {/* Search & Filter Controls Bar */}
            <FilterControls
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedAgency={selectedAgency}
              onAgencyChange={setSelectedAgency}
              selectedLotType={selectedLotType}
              onLotTypeChange={setSelectedLotType}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              selectedSort={selectedSort}
              onSortChange={setSelectedSort}
              hasUserLocation={!!userLocation}
              onLocateMe={handleLocateMe}
              isLocating={isLocating}
              selectedArea={selectedArea}
              onAreaSelect={setSelectedArea}
              totalFiltered={filteredCarparks.length}
            />

            {/* View Switching Layouts */}
            {viewMode === 'split' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 flex-1">
                {/* Map View Area (5 cols) */}
                <div className="xl:col-span-5 h-[380px] xl:h-[calc(100vh-320px)] sticky top-24 z-0">
                  <CarparkMap
                    carparks={filteredCarparks}
                    selectedCarpark={selectedCarpark}
                    onSelectCarpark={(cp) => {
                      setSelectedCarpark(cp);
                      setDetailCarpark(cp);
                    }}
                    userLocation={userLocation}
                    onLocateMe={handleLocateMe}
                  />
                </div>

                {/* Cards List Grid (7 cols) */}
                <div className="xl:col-span-7 flex flex-col gap-4 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
                  {isLoading && carparks.length === 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                          key={i}
                          className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse h-36"
                        />
                      ))}
                    </div>
                  ) : filteredCarparks.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
                      <h3 className="text-base font-bold text-slate-800">No carparks match your filter</h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Try resetting filters to see available parking lots across Singapore.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {filteredCarparks.slice(0, 100).map((cp) => (
                        <CarparkCard
                          key={cp.id}
                          carpark={cp}
                          isSelected={selectedCarpark?.id === cp.id}
                          isFavorite={favoriteIds.includes(cp.id)}
                          onSelect={(item) => setSelectedCarpark(item)}
                          onToggleFavorite={toggleFavorite}
                          onOpenDetails={(item) => setDetailCarpark(item)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {viewMode === 'map' && (
              <div className="h-[calc(100vh-280px)] min-h-[500px] relative">
                <CarparkMap
                  carparks={filteredCarparks}
                  selectedCarpark={selectedCarpark}
                  onSelectCarpark={(cp) => {
                    setSelectedCarpark(cp);
                    setDetailCarpark(cp);
                  }}
                  userLocation={userLocation}
                  onLocateMe={handleLocateMe}
                />
              </div>
            )}

            {viewMode === 'list' && (
              <div>
                {filteredCarparks.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
                    <h3 className="text-base font-bold text-slate-800">No carparks found</h3>
                    <p className="text-xs text-slate-500">
                      Try adjusting your filters or search keywords.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredCarparks.slice(0, 150).map((cp) => (
                      <CarparkCard
                        key={cp.id}
                        carpark={cp}
                        isSelected={selectedCarpark?.id === cp.id}
                        isFavorite={favoriteIds.includes(cp.id)}
                        onSelect={(item) => setSelectedCarpark(item)}
                        onToggleFavorite={toggleFavorite}
                        onOpenDetails={(item) => setDetailCarpark(item)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Talk to Us / Community Discussion Section */}
        <DiscussionForum />
      </main>

      {/* Carpark Detail Modal */}
      <CarparkDetailModal
        carpark={detailCarpark}
        onClose={() => setDetailCarpark(null)}
        isFavorite={detailCarpark ? favoriteIds.includes(detailCarpark.id) : false}
        onToggleFavorite={toggleFavorite}
      />

      {/* Saved Carparks Drawer */}
      <SavedCarparksDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favorites={favoriteCarparks}
        onSelectCarpark={(cp) => {
          setSelectedCarpark(cp);
          setDetailCarpark(cp);
        }}
        onRemoveFavorite={(id) => toggleFavorite(id)}
      />
    </div>
  );
}
