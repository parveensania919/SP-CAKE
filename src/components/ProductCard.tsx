import React from 'react';
import { CakeProduct } from '../types';
import { Sparkles, Star, Edit3, Camera, ShoppingBag, Eye, Heart, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProductCardProps {
  product: CakeProduct;
  onSelect: (product: CakeProduct) => void;
  onEditProduct?: (product: CakeProduct) => void;
  onQuickUploadPhoto?: (product: CakeProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onEditProduct,
  onQuickUploadPhoto,
}) => {
  const { isAdmin } = useAuth();

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-[#F0E4DC] hover:border-[#9C5D4B]/40 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative">
      {/* Admin Quick Edit Button */}
      {isAdmin && onEditProduct && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEditProduct(product);
          }}
          title="Edit Product (Admin)"
          className="absolute top-3 right-3 z-20 bg-[#332A26]/90 hover:bg-[#9C5D4B] text-white p-2 rounded-full shadow-lg backdrop-blur-xs transition-all hover:scale-110"
        >
          <Edit3 className="w-4 h-4" />
        </button>
      )}

      {/* Image Container */}
      <div
        onClick={() => onSelect(product)}
        className="relative h-60 sm:h-64 w-full overflow-hidden bg-[#FAF1EB] cursor-pointer"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#231C19]/60 via-transparent to-transparent opacity-35 group-hover:opacity-55 transition-opacity" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isFeatured && (
            <span className="bg-[#9C5D4B] text-white text-[10px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#F0DDD2]" /> Featured
            </span>
          )}
          {product.isPopular && !product.isFeatured && (
            <span className="bg-[#B85D43] text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs">
              Popular
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-[#3D6B82] text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs">
              New Arrival
            </span>
          )}
          {product.isPhotoCake && (
            <span className="bg-[#7A5A85] text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <Camera className="w-3 h-3" /> Photo Cake
            </span>
          )}
        </div>

        {/* Dietary tag bottom left */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
          {product.isEggless ? (
            <span className="bg-emerald-950/80 backdrop-blur-md text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-emerald-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              100% Eggless
            </span>
          ) : (
            <span className="bg-[#332A26]/85 backdrop-blur-md text-[#F0DDD2] text-[10px] font-semibold px-2 py-0.5 rounded-md border border-[#F0E4DC]/30">
              Egg & Eggless Options
            </span>
          )}
        </div>

        {/* Rating */}
        {product.rating && (
          <div className="absolute bottom-3 right-3 z-10 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-bold text-[#332A26] flex items-center gap-1 shadow-xs border border-[#F0E4DC]">
            <Star className="w-3 h-3 fill-[#E5983B] text-[#E5983B]" />
            <span>{product.rating.toFixed(1)}</span>
            {product.reviewsCount && (
              <span className="text-[#8C7E77] text-[10px]">({product.reviewsCount})</span>
            )}
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9C5D4B] mb-1">
            {product.category}
          </div>

          <h3
            onClick={() => onSelect(product)}
            className="font-serif-display text-lg sm:text-xl font-bold text-[#332A26] line-clamp-1 group-hover:text-[#9C5D4B] transition-colors cursor-pointer"
          >
            {product.name}
          </h3>

          <p className="text-[#7D6F68] text-xs line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>

          {/* Flavours pills preview */}
          {product.flavours && product.flavours.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {product.flavours.slice(0, 2).map((flv) => (
                <span
                  key={flv}
                  className="bg-[#FAF1EB] text-[#7B4232] border border-[#F0E4DC] text-[10px] px-2 py-0.5 rounded-full font-medium"
                >
                  {flv}
                </span>
              ))}
              {product.flavours.length > 2 && (
                <span className="text-[10px] text-[#A6978E] self-center">
                  +{product.flavours.length - 2} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 pt-3 border-t border-[#F5EAE4] flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] text-[#8C7E77] font-medium">Starting from</div>
            <div className="text-[#332A26] font-bold text-base sm:text-lg flex items-baseline gap-1">
              <span>₹{product.price.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-[#8C7E77] font-normal">/ 0.5 kg</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {product.isPhotoCake && onQuickUploadPhoto && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickUploadPhoto(product);
                }}
                title="Upload Photo to Cake"
                className="p-2 rounded-xl bg-[#F7EBE4] hover:bg-[#F0DDD2] text-[#7B4232] border border-[#E8D4C8] transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => onSelect(product)}
              id={`btn-order-product-${product.id}`}
              className="px-3.5 py-2 rounded-xl bg-[#332A26] hover:bg-[#9C5D4B] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#F0DDD2]" />
              <span>Customize</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
