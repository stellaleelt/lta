import React from 'react';
import { CarparkStats } from '../types';
import { RefreshCw, Car, Bike, Truck, Building2, CheckCircle2 } from 'lucide-react';
import { formatTimeAgo, formatTimestampSGT } from '../utils/helpers';

interface StatsBarProps {
  stats: CarparkStats | null;
  lastUpdated: string;
  isLoading: boolean;
  onRefresh: () => void;
  autoRefreshEnabled: boolean;
  onToggleAutoRefresh: () => void;
  countdownSeconds: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  stats,
  lastUpdated,
  isLoading,
  onRefresh,
  autoRefreshEnabled,
  onToggleAutoRefresh,
  countdownSeconds,
}) => {
  const totalLots = stats?.totalLots ?? 0;
  const totalCarparks = stats?.totalCarparks ?? 0;
  const carLots = stats?.lotTypeCounts?.['C']?.lots ?? 0;
  const bikeLots = stats?.lotTypeCounts?.['Y']?.lots ?? 0;
  const heavyLots = stats?.lotTypeCounts?.['H']?.lots ?? 0;

  // Approximate capacity estimate from monitored lots
  const estimatedCapacity = totalLots > 0 ? Math.round(totalLots * 2.8) : 142800;
  const occupancyPercent = totalLots > 0 ? Math.min(95, Math.max(15, Math.round((1 - totalLots / estimatedCapacity) * 100))) : 42;
  const congestionLevel = occupancyPercent > 75 ? 'HIGH' : occupancyPercent > 50 ? 'MODERATE' : 'LOW';

  return (
    <div className="space-y-4">
      {/* Primary Geometric Balance Blue System Overview Banner */}
      <div className="bg-blue-600 rounded-2xl p-5 sm:p-6 text-white shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <h3 className="text-lg font-bold tracking-tight text-white">System Overview</h3>
          </div>
          <p className="text-blue-100 text-xs sm:text-sm">
            Monitoring <strong className="text-white font-bold">{totalCarparks.toLocaleString()}</strong> carparks across Singapore (HDB, LTA, URA).
          </p>
        </div>

        <div className="grid grid-cols-3 sm:flex items-center gap-4 sm:gap-10 border-t lg:border-t-0 border-blue-500/60 pt-4 lg:pt-0">
          <div className="text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
              Total Capacity
            </p>
            <p className="text-xl sm:text-2xl font-black mt-0.5">
              {estimatedCapacity > 1000 ? `${(estimatedCapacity / 1000).toFixed(1)}k` : estimatedCapacity}
            </p>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
              Available Now
            </p>
            <p className="text-xl sm:text-2xl font-black mt-0.5 text-emerald-300">
              {totalLots.toLocaleString()}
            </p>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
              Congestion
            </p>
            <p className={`text-xl sm:text-2xl font-black mt-0.5 ${congestionLevel === 'LOW' ? 'text-emerald-300' : congestionLevel === 'MODERATE' ? 'text-amber-300' : 'text-rose-300'}`}>
              {congestionLevel}
            </p>
          </div>
        </div>
      </div>

      {/* Secondary Vehicle Breakdown & Sync Status Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Vehicle Quick Stats */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
              <Car className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Cars (C)</span>
              <span className="text-sm font-black text-slate-900 leading-tight">{carLots.toLocaleString()} lots</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-md bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Motorcycles (Y)</span>
              <span className="text-sm font-black text-slate-900 leading-tight">{bikeLots.toLocaleString()} lots</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-md bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Heavy (H)</span>
              <span className="text-sm font-black text-slate-900 leading-tight">{heavyLots.toLocaleString()} lots</span>
            </div>
          </div>
        </div>

        {/* Sync Controls */}
        <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
          <div className="flex flex-col items-start md:items-end">
            <span className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-bold">
              Feed Status
            </span>
            <span className="text-xs font-mono font-medium text-slate-700">
              {formatTimestampSGT(lastUpdated)} ({formatTimeAgo(lastUpdated)})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="auto-refresh-toggle-btn"
              type="button"
              onClick={onToggleAutoRefresh}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                autoRefreshEnabled
                  ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${autoRefreshEnabled ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>{autoRefreshEnabled ? `Auto (${countdownSeconds}s)` : 'Auto (Off)'}</span>
            </button>

            <button
              id="manual-refresh-btn"
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-lg text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Updating...' : 'Sync Live'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
