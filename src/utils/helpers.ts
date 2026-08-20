export function getLotStatusInfo(lots: number): {
  status: 'high' | 'medium' | 'low' | 'full';
  label: string;
  badgeClass: string;
  dotColor: string;
  bgLight: string;
  ringBorder: string;
  ringText: string;
  textClass: string;
} {
  if (lots === 0) {
    return {
      status: 'full',
      label: 'FULL',
      badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
      dotColor: '#e11d48',
      bgLight: 'bg-rose-500',
      ringBorder: 'border-rose-100',
      ringText: 'text-rose-600',
      textClass: 'text-rose-600',
    };
  }
  if (lots < 10) {
    return {
      status: 'low',
      label: 'LOW (<10)',
      badgeClass: 'bg-orange-100 text-orange-700 border-orange-200',
      dotColor: '#ea580c',
      bgLight: 'bg-orange-500',
      ringBorder: 'border-orange-100',
      ringText: 'text-orange-600',
      textClass: 'text-orange-600',
    };
  }
  if (lots <= 50) {
    return {
      status: 'medium',
      label: 'MODERATE',
      badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
      dotColor: '#2563eb',
      bgLight: 'bg-blue-500',
      ringBorder: 'border-blue-100',
      ringText: 'text-blue-600',
      textClass: 'text-slate-900',
    };
  }
  return {
    status: 'high',
    label: 'AVAILABLE',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dotColor: '#059669',
    bgLight: 'bg-emerald-500',
    ringBorder: 'border-emerald-100',
    ringText: 'text-emerald-600',
    textClass: 'text-emerald-600',
  };
}

export function getAgencyBadgeClass(agency: string): string {
  switch (agency.toUpperCase()) {
    case 'HDB':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'LTA':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'URA':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getLotTypeBadgeClass(lotType: string): string {
  switch (lotType.toUpperCase()) {
    case 'C':
      return 'bg-slate-100 text-slate-800 border-slate-200';
    case 'Y':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'H':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function formatTimeAgo(isoString?: string): string {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function formatTimestampSGT(isoString?: string): string {
  if (!isoString) return '--:--:-- SGT';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-SG', { hour12: false, timeZone: 'Asia/Singapore' }) + ' SGT';
  } catch {
    return '14:42:05 SGT';
  }
}
