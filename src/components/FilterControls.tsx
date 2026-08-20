import React from 'react';
import { Search, X, MapPin, Sparkles, TrendingUp, Key } from 'lucide-react';
import { LotStatus, SortOption } from '../types';

interface FilterControlsProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedAgency: string;
  onAgencyChange: (agency: string) => void;
  selectedLotType: string;
  onLotTypeChange: (type: string) => void;
  selectedStatus: LotStatus;
  onStatusChange: (status: LotStatus) => void;
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  hasUserLocation: boolean;
  onLocateMe: () => void;
  isLocating: boolean;
  selectedArea: string;
  onAreaSelect: (area: string) => void;
  totalFiltered: number;
}

const POPULAR_AREAS = [
  'All Areas',
  'Orchard',
  'Marina',
  'Chinatown',
  'Bugis',
  'Jurong',
  'Tampines',
  'Bedok',
  'Woodlands',
  'Ang Mo Kio',
  'Sentosa',
];

export const FilterControls: React.FC<FilterControlsProps> = ({
  searchQuery,
  onSearchChange,
  selectedAgency,
  onAgencyChange,
  selectedLotType,
  onLotTypeChange,
  selectedStatus,
  onStatusChange,
  selectedSort,
  onSortChange,
  hasUserLocation,
  onLocateMe,
  isLocating,
  selectedArea,
  onAreaSelect,
  totalFiltered,
}) => {
  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-5">
      {/* Search Bar & GPS Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="carpark-search-input"
            type="text"
            placeholder="Search carpark by name, street, area, or ID (e.g. Suntec, VivoCity, Orchard, HE12)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all font-sans"
          />
          {searchQuery && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          id="gps-locate-btn"
          type="button"
          onClick={onLocateMe}
          disabled={isLocating}
          className={`px-4 py-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-2 whitespace-nowrap uppercase tracking-wider ${
            hasUserLocation
              ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <MapPin className={`w-4 h-4 ${hasUserLocation ? 'text-blue-600' : 'text-slate-500'} ${isLocating ? 'animate-bounce' : ''}`} />
          <span>{isLocating ? 'Locating...' : hasUserLocation ? 'Near Me (Active)' : 'Find Near Me'}</span>
        </button>
      </div>

      {/* Popular Area Quick Chips */}
      <div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold block mb-2">
          Popular Precincts
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {POPULAR_AREAS.map((area) => {
            const isSelected = (area === 'All Areas' && !selectedArea) || selectedArea === area;
            return (
              <button
                key={area}
                id={`area-chip-${area.toLowerCase().replace(/\s+/g, '-')}`}
                type="button"
                onClick={() => onAreaSelect(area === 'All Areas' ? '' : area)}
                className={`px-3 py-1.5 rounded font-bold text-[11px] whitespace-nowrap transition-colors border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </div>

      {/* Geometric Controls Grid: Agency, Lot Type, Availability Status, Sort */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
        {/* Agency Filter */}
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold block mb-2">
            Filter Agency
          </span>
          <div className="grid grid-cols-4 gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200 text-xs">
            {['ALL', 'HDB', 'LTA', 'URA'].map((ag) => (
              <button
                key={ag}
                type="button"
                onClick={() => onAgencyChange(ag)}
                className={`py-1.5 px-2 rounded font-bold text-[10px] tracking-wide transition-all ${
                  selectedAgency === ag
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {ag}
              </button>
            ))}
          </div>
        </div>

        {/* Lot Type */}
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold block mb-2">
            Vehicle Type
          </span>
          <select
            id="lot-type-select"
            value={selectedLotType}
            onChange={(e) => onLotTypeChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          >
            <option value="ALL">All Vehicle Types</option>
            <option value="C">🚗 Cars Only (C)</option>
            <option value="Y">🏍️ Motorcycles (Y)</option>
            <option value="H">🚛 Heavy Vehicles (H)</option>
          </select>
        </div>

        {/* Availability Status */}
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold block mb-2">
            Status
          </span>
          <select
            id="status-select"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value as LotStatus)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          >
            <option value="all">All Statuses</option>
            <option value="high">🟢 Available (&gt;50 lots)</option>
            <option value="medium">🔵 Moderate (10–50 lots)</option>
            <option value="low">🟡 Low (&lt;10 lots)</option>
            <option value="full">🔴 Full (0 lots)</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold block mb-2">
            Sort
          </span>
          <select
            id="sort-select"
            value={selectedSort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          >
            <option value="available-desc">Most Lots Available</option>
            <option value="available-asc">Least Lots Available</option>
            <option value="nearest" disabled={!hasUserLocation}>
              Nearest to Me {hasUserLocation ? '' : '(Enable GPS)'}
            </option>
            <option value="name-asc">Carpark Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Results counter indicator & Reset Button */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
        <span className="text-[11px] font-medium">
          Showing <strong className="text-slate-900 font-bold">{totalFiltered.toLocaleString()}</strong> matching locations
        </span>
        {(searchQuery || selectedAgency !== 'ALL' || selectedLotType !== 'ALL' || selectedStatus !== 'all' || selectedArea) && (
          <button
            id="reset-all-filters-btn"
            type="button"
            onClick={() => {
              onSearchChange('');
              onAgencyChange('ALL');
              onLotTypeChange('ALL');
              onStatusChange('all');
              onAreaSelect('');
            }}
            className="text-blue-600 hover:text-blue-800 font-bold text-xs underline"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
};
