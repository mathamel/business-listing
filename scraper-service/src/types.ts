export type Provider = 'yellowpages' | 'yelp' | 'fresha';

export type ProviderListing = {
  source: Provider;
  externalId?: string;
  title: string;
  website?: string;
  phone?: string;
  addressLine1?: string; addressLine2?: string;
  city?: string; state?: string; postalCode?: string; country?: string;
  summary?: string; imageUrl?: string;
  categoryText?: string;
  detailUrl: string;
};

export type CliArgs = {
  source: Provider;
  city: string;
  state?: string;
  country?: string;
  category: string;
  maxPages?: number;
  browserFallback?: boolean;
};


