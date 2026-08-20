import React, { useState } from 'react';
import { Carpark } from '../types';
import { getLotStatusInfo, getAgencyBadgeClass, getLotTypeBadgeClass } from '../utils/helpers';
import { X, Navigation, Copy, Check, Star, ArrowUpRight, MapPin } from 'lucide-react';

interface CarparkDetailModalProps {
  carpark: Carpark | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const CarparkDetailModal: React.FC<CarparkDetailModalProps> = ({
  carpark,
  onClose,
  isFavorite,
  onToggleFavorite,
}) => {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  if (!carpark) return null;

  const statusInfo = getLotStatusInfo(carpark.availableLots);
  const agencyClass = getAgencyBadgeClass(carpark.agency);
  const lotTypeClass = getLotTypeBadgeClass(carpark.lotType);

  const googleMapsUrl =
    carpark.lat && carpark.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${carpark.lat},${carpark.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(carpark.development + ' Singapore')}`;

  const appleMapsUrl =
    carpark.lat && carpark.lng
      ? `https://maps.apple.com/?daddr=${carpark.lat},${carpark.lng}`
      : `https://maps.apple.com/?q=${encodeURIComponent(carpark.development + ' Singapore')}`;

  const wazeUrl =
    carpark.lat && carpark.lng
      ? `https://waze.com/ul?ll=${carpark.lat},${carpark.lng}&navigate=yes`
      : `https://waze.com/ul?q=${encodeURIComponent(carpark.development + ' Singapore')}`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const availabilityPercent =
    carpark.availableLots === 0
      ? 0
      : Math.min(100, Math.max(5, Math.round((carpark.availableLots / (carpark.availableLots + 35)) * 100)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div
        id="carpark-detail-modal"
        className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Banner in Geometric Balance Theme */}
        <div className="p-5 bg-slate-900 text-white relative">
          <button
            id="close-modal-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${agencyClass}`}>
              {carpark.agency}
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${lotTypeClass}`}>
              {carpark.lotTypeLabel}
            </span>
            {carpark.area && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                ZONE: {carpark.area.toUpperCase()}
              </span>
            )}
          </div>

          <h2 className="text-xl font-bold text-white pr-8 leading-tight">
            {carpark.development}
          </h2>
          <p className="text-slate-400 text-xs mt-1 font-mono">
            CARPARK ID: #{carpark.carParkId}
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Main Lot Availability Geometric Block */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                Availability Status
              </span>
              <span className={`text-3xl font-black block mt-0.5 ${statusInfo.textClass}`}>
                {carpark.availableLots}{' '}
                <span className="text-sm font-bold text-slate-600">
                  {carpark.availableLots === 1 ? 'Lot' : 'Lots'}
                </span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider mt-1 inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-2 h-2 rounded" style={{ backgroundColor: statusInfo.dotColor }}></span>
                {statusInfo.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 rounded-full border-4 ${statusInfo.ringBorder} flex items-center justify-center text-xs font-bold ${statusInfo.ringText}`}
              >
                {availabilityPercent}%
              </div>

              <button
                id="modal-fav-toggle-btn"
                type="button"
                onClick={() => onToggleFavorite(carpark.id)}
                className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-1 ${
                  isFavorite
                    ? 'bg-amber-50 border-amber-300 text-amber-600'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Star className={`w-5 h-5 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`} />
                <span className="text-[9px] font-bold">{isFavorite ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Agency</span>
              <span className="text-slate-900 font-bold text-sm block">{carpark.agency}</span>
              <span className="text-slate-500 text-[11px]">
                {carpark.agency === 'HDB' ? 'Housing & Development Board' : carpark.agency === 'LTA' ? 'Land Transport Authority' : 'Urban Redevelopment Authority'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Vehicle Type</span>
              <span className="text-slate-900 font-bold text-sm block">{carpark.lotTypeLabel} ({carpark.lotType})</span>
              <span className="text-slate-500 text-[11px]">
                {carpark.lotType === 'C' ? 'Standard Passenger Cars' : carpark.lotType === 'Y' ? 'Motorcycles' : 'Heavy Vehicles'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1 col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Coordinates (Lat, Lng)</span>
                {carpark.lat && carpark.lng && (
                  <button
                    type="button"
                    onClick={() => handleCopy(`${carpark.lat}, ${carpark.lng}`, 'coords')}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-bold text-xs"
                  >
                    {copiedText === 'coords' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedText === 'coords' ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
              <span className="text-slate-800 font-mono text-xs block">
                {carpark.lat && carpark.lng ? `${carpark.lat.toFixed(5)}, ${carpark.lng.toFixed(5)}` : 'Not provided'}
              </span>
            </div>
          </div>

          {/* Navigation Action Links */}
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 block mb-2">
              Direct Navigation
            </span>
            <div className="grid grid-cols-3 gap-2">
              <a
                id="modal-google-maps-btn"
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors flex flex-col items-center text-center gap-1 font-bold text-xs"
              >
                <Navigation className="w-4 h-4 rotate-45" />
                <span>Google Maps</span>
              </a>

              <a
                id="modal-apple-maps-btn"
                href={appleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors flex flex-col items-center text-center gap-1 font-bold text-xs"
              >
                <MapPin className="w-4 h-4 text-slate-600" />
                <span>Apple Maps</span>
              </a>

              <a
                id="modal-waze-btn"
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors flex flex-col items-center text-center gap-1 font-bold text-xs"
              >
                <ArrowUpRight className="w-4 h-4 text-slate-600" />
                <span>Waze</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
          <button
            id="modal-done-btn"
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
