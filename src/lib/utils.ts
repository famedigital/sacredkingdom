import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount?: number | null, currency = 'USD') {
  if (amount == null || Number.isNaN(Number(amount))) return 'Upon Request';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function focalToObjectPosition(x?: number | null, y?: number | null) {
  const fx = typeof x === 'number' ? Math.max(0, Math.min(100, x)) : 50;
  const fy = typeof y === 'number' ? Math.max(0, Math.min(100, y)) : 50;
  return `${fx}% ${fy}%`;
}

export function optimizeCloudinaryUrl(url?: string | null, width = 1200): string {
  if (!url) return '/og-default.jpg';
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !url.includes('f_auto')) {
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return url;
}
