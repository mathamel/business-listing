import slugifyModule from 'slugify';
const slugify = ((slugifyModule as any).default ?? slugifyModule) as (input: string, opts?: any) => string;
import type { ProviderListing } from '../types.js';

const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:3000';

export function normalizePhone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D+/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return undefined;
}

export function toStrapiPayload(item: ProviderListing, categoryId?: number) {
  const slug = slugify(item.title, { lower: true, strict: true } as any);
  return {
    title: item.title,
    slug,
    summary: item.summary || '',
    website: item.website || null,
    email: null,
    phone: normalizePhone(item.phone) || null,
    enableBooking: false,
    addressLine1: item.addressLine1 || null,
    addressLine2: item.addressLine2 || null,
    city: item.city || null,
    district: null,
    state: item.state || null,
    postalCode: item.postalCode || null,
    country: item.country || null,
    ...(categoryId ? { category: categoryId } : {}),
    imageUrl: item.imageUrl || `${PUBLIC_SITE_URL}/salon-placeholder.svg`,
  };
}


