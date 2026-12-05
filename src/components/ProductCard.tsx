import Link from "next/link";
import { formatFcfa } from "@/lib/pricing";

export interface ProductCardProps {
  slug: string;
  name: string;
  priceFcfa: number;
  categoryName: string;
  imageUrl?: string | null;
  isAvailable: boolean;
}

export function ProductCard({
  slug,
  name,
  priceFcfa,
  categoryName,
  imageUrl,
  isAvailable,
}: ProductCardProps) {
  return (
    <Link href={`/produits/${slug}`} className="group block">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center p-6 text-center text-xs uppercase tracking-widest text-[#57534E]">
            Photographie à ajouter
          </div>
        )}
        {!isAvailable && (
          <span className="absolute top-3 left-3 bg-[#1C1917] text-[#FAF7F2] text-xs px-3 py-1">
            Sur commande
          </span>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#57534E]">
            {categoryName}
          </p>
          <h3 className="font-editorial text-2xl text-[#1C1917] mt-0.5 group-hover:text-[#B85D3B] transition-colors">
            {name}
          </h3>
        </div>
        <p className="text-sm font-medium text-[#4A3728] whitespace-nowrap">
          {formatFcfa(priceFcfa)}
        </p>
      </div>
    </Link>
  );
}
