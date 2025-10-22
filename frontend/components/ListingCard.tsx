import Link from "next/link";
import {
  MapPinIcon,
  ClockIcon,
  StarIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";

type Props = {
  title: string;
  summary?: string;
  href?: string;
  imageUrl?: string;
  featuredImage?: any;
  featuredImageUrl?: string;
  category?: string;
  categoryHref?: string;
  businessTypeName?: string;
  rating?: number;
  location?: string;
  hours?: string;
  reviewsCount?: number;
  website?: string;
};

export default function ListingCard({
  title,
  summary,
  href,
  imageUrl,
  featuredImage,
  featuredImageUrl,
  category,
  categoryHref,
  businessTypeName,
  rating,
  location,
  hours,
  reviewsCount,
  website,
}: Props) {
  function resolveImageUrl() {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
    const mediaAttr = (featuredImage?.data?.attributes) || featuredImage;
    const fromMedia = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
    const candidate = featuredImageUrl || fromMedia || imageUrl;
    if (!candidate) return undefined;
    return candidate.startsWith("http") ? candidate : `${base}${candidate}`;
  }
  const resolved = resolveImageUrl();
  const CardInner = (
    <div className="glass-effect rounded-2xl overflow-hidden group card">
      <div className="relative h-48 overflow-hidden">
        {resolved ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolved}
            alt={title}
            loading="lazy"
            width={800}
            height={400}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gray-100" />
        )}
        {typeof rating === "number" && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1 text-sm">
            <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-medium text-gray-800">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>
      <div className="p-5">
        {(businessTypeName || category) && (
          <div className="mb-2">
            {category && categoryHref && !href ? (
              <Link href={categoryHref} className="text-xs font-medium text-purple-700 bg-purple-100 px-3 py-1 rounded-full hover:bg-purple-200">
                {category}
              </Link>
            ) : (
              <span className="text-xs font-medium text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                {businessTypeName || category}
              </span>
            )}
          </div>
        )}
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {summary && (
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{summary}</p>
        )}

        <div className="space-y-2 mt-4 text-sm text-gray-600">
          {location && (
            <div className="flex items-center gap-2">
              <MapPinIcon className="w-4 h-4" />
              <span>{location}</span>
            </div>
          )}
          {hours && (
            <div className="flex items-center gap-2">
              <ClockIcon className="w-4 h-4" />
              <span>{hours}</span>
            </div>
          )}
          {typeof reviewsCount === "number" && (
            <div className="flex items-center gap-2">
              <StarIcon className="w-4 h-4" />
              <span>{reviewsCount} reviews</span>
            </div>
          )}
          {website && (
            <div className="flex items-center gap-2">
              <GlobeAltIcon className="w-4 h-4" />
              <span className="truncate">{website}</span>
            </div>
          )}
        </div>

        {href && (
          <div className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white py-2 font-medium hover:opacity-90">
            View Details
          </div>
        )}
      </div>
    </div>
  );

  return href ? (
    <Link href={href} className="block">{CardInner}</Link>
  ) : (
    <div>{CardInner}</div>
  );
}


