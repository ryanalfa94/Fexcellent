import { format, formatDistanceToNow } from 'date-fns';

export function formatWeight(weight: number | undefined, unit: 'kg' | 'lbs'): string {
  if (weight === undefined) return '—';
  return `${weight % 1 === 0 ? weight : weight.toFixed(1)} ${unit}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function formatTimerDisplay(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatWorkoutDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatDate(timestampMs: number): string {
  return format(new Date(timestampMs), 'MMM d, yyyy');
}

export function formatDateShort(timestampMs: number): string {
  return format(new Date(timestampMs), 'MMM d');
}

export function formatDateTime(timestampMs: number): string {
  return format(new Date(timestampMs), 'MMM d, yyyy • h:mm a');
}

export function formatRelativeTime(timestampMs: number): string {
  return formatDistanceToNow(new Date(timestampMs), { addSuffix: true });
}

export function formatVolume(volume: number, unit: 'kg' | 'lbs'): string {
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}k ${unit}`;
  return `${volume % 1 === 0 ? volume : volume.toFixed(1)} ${unit}`;
}
