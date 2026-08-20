import React from 'react';
import { Carpark } from '../types';
import { getLotStatusInfo } from '../utils/helpers';
import { Star, X } from 'lucide-react';

interface SavedCarparksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: Carpark[];
  onSelectCarpark: (carpark: Carpark) => void;
  onRemoveFavorite: (id: string) => void;
}

export const SavedCarparksDrawer: React.FC<SavedCarparksDrawerProps> = ({
  isOpen,
  onClose,
  favorites,
  onSelectCarpark,
  onRemoveFavorite,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs">
      <div
        id="favorites-drawer"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">Saved Carparks</h2>
              <p className="text-xs text-slate-500 font-medium">
                {favorites.length} {favorites.length === 1 ? 'carpark' : 'carparks'} pinned
              </p>
            </div>
          </div>

          <button
            id="close-favorites-drawer-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
          {favorites.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-200/70 text-slate-400 mx-auto flex items-center justify-center">
                <Star className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-700">No saved carparks yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Star carparks to pin them here for rapid access and instant lot tracking.
              </p>
            </div>
          ) : (
            favorites.map((cp) => {
              const statusInfo = getLotStatusInfo(cp.availableLots);
              return (
                <div
                  key={cp.id}
                  id={`favorite-item-${cp.id}`}
                  onClick={() => {
                    onSelectCarpark(cp);
                    onClose();
                  }}
                  className="p-4 bg-white rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-xs transition-all cursor-pointer group flex items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 uppercase">
                        {cp.agency}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">#{cp.carParkId}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 truncate">
                      {cp.development}
                    </h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                      <span className="w-1.5 h-1.5 rounded" style={{ backgroundColor: statusInfo.dotColor }}></span>
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right">
                      <span className={`text-xl font-black block leading-none ${statusInfo.textClass}`}>
                        {cp.availableLots}
                      </span>
                      <span className="block text-[9px] font-bold uppercase text-slate-400">lots</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(cp.id);
                      }}
                      className="p-1.5 text-slate-300 hover:text-rose-500 rounded transition-colors"
                      title="Remove from saved"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
