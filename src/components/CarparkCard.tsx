import React from 'react';
import { Carpark } from '../types';
import { getLotStatusInfo, getAgencyBadgeClass, getLotTypeBadgeClass } from '../utils/helpers';
import { formatDistance } from '../utils/geo';
import { MapPin, Navigation, Star, ArrowUpRight } from 'lucide-react';

interface CarparkCardProps {
  carpark: Carpark;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: (carpark: Carpark) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onOpenDetails: (carpark: Carpark, e: React.MouseEvent) => void;
}

export const CarparkCard: React.FC<CarparkCardProps> = ({
  carpark,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onOpenDetails,
}) => {
  const statusInfo = getLotStatusInfo(carpark.availableLots);
  const agencyClass = getAgencyBadgeClass(carpark.agency);
  const lotTypeClass = getLotTypeBadgeClass(carpark.lotType);

  // Estimate percentage for circular ring indicator
  const estimatedCapacity = Math.max(50, Math.round(carpark.availableLots * 1.5) || 100);
  const availabilityPercent =
    carpark.availableLots === 0
      ? 0
      : Math.min(100, Math.max(5, Math.round((carpark.availableLots / (carpark.availableLots + 35)) * 100)));

  const navUrl =
    carpark.lat && carpark.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${carpark.lat},${carpark.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(carpark.development + ' Singapore')}`;

  const zoneName = carpark.area
    ? carpark.area.toUpperCase()
    : carpark.development.toUpperCase().includes('CENTRAL') || carpark.development.toUpperCase().includes('ORCHARD')
    ? 'CENTRAL'
    : 'SINGAPORE';

  return (
    <div
      id={`carpark-card-${carpark.id}`}
      onClick={() => onSelect(carpark)}
      className={`group relative bg-white p-5 border rounded-xl shadow-xs flex flex-col justify-between transition-all duration-150 cursor-pointer ${
        isSelected
          ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/10'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`text-[10px] px-2 py-0.5 font-bold rounded uppercase ${agencyClass}`}>
            {carpark.agency}
          </span>
          <span className={`text-[10px] px-2 py-0.5 font-semibold rounded ${lotTypeClass}`}>
            {carpark.lotTypeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">
            #{carpark.carParkId}
          </span>
          <button
            id={`fav-btn-${carpark.id}`}
            type="button"
            onClick={(e) => onToggleFavorite(carpark.id, e)}
            className={`p-1 rounded transition-colors ${
              isFavorite
                ? 'text-amber-500 hover:text-amber-600'
                : 'text-slate-300 hover:text-slate-500'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Title & Zone */}
      <div className="space-y-1 my-1">
        <h4 className="font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
          {carpark.development}
        </h4>
        <p className="text-xs text-slate-500">
          Zone: <span className="font-semibold text-slate-600">{zoneName}</span>
        </p>
      </div>

      {/* Lots Count & Circular Ring Gauge */}
      <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
        <div className="flex flex-col">
          <span className={`text-3xl font-black ${statusInfo.textClass}`}>
            {carpark.availableLots}
          </span>
          <span className={`text-[10px] font-bold uppercase tracking-wider ${carpark.availableLots === 0 ? 'text-rose-600' : 'text-slate-400'}`}>
            {carpark.availableLots === 0 ? 'FULL' : carpark.availableLots === 1 ? 'Lot Available' : 'Lots Available'}
          </span>
        </div>

        {/* Geometric Balance Ring Gauge */}
        <div
          className={`w-12 h-12 rounded-full border-4 ${statusInfo.ringBorder} flex items-center justify-center text-[10px] font-bold ${statusInfo.ringText}`}
        >
          {carpark.availableLots === 0 ? '0%' : `${availabilityPercent}%`}
        </div>
      </div>

      {/* Footer Details & Navigation */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {carpark.distanceKm !== undefined && carpark.distanceKm !== null ? (
            <span className="flex items-center gap-1 font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[11px]">
              <Navigation className="w-3 h-3 rotate-45" />
              {formatDistance(carpark.distanceKm)}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {carpark.location ? 'GPS' : 'SG'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id={`details-btn-${carpark.id}`}
            type="button"
            onClick={(e) => onOpenDetails(carpark, e)}
            className="text-slate-500 hover:text-slate-800 font-semibold px-2 py-1 rounded hover:bg-slate-100 transition-colors text-[11px]"
          >
            Details
          </button>

          <a
            id={`navigate-link-${carpark.id}`}
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold px-2 py-1 rounded hover:bg-blue-50 transition-colors text-[11px]"
          >
            <span>Nav</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
