import React from 'react';
import type { Product } from '../db/database';
import { useCart } from '../store/CartContext';
import { PlusIcon, CheckIcon } from './Icons';
import { formatCurrency } from '../utils/format';

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addItem, items } = useCart();
  const inCart = items.find(i => i.product.id === product.id);
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800 hover:border-neutral-700 transition-all">
      {/* Image placeholder with category color */}
      <div className="relative aspect-square bg-neutral-800 flex items-center justify-center p-4">
        <ProductIcon category={product.category} subcategory={product.subcategory} />
        
        {/* Badge */}
        <span className="absolute top-2 left-2 px-2 py-0.5 bg-neutral-900/80 backdrop-blur text-neutral-300 text-[10px] font-medium rounded">
          {product.subcategory}
        </span>
        
        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="text-white font-medium text-sm">Esgotado</span>
          </div>
        )}
        
        {/* Low stock warning */}
        {!isOutOfStock && product.stock <= 5 && (
          <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-red-600/90 text-white text-[10px] font-medium rounded">
            Restam {product.stock}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight mb-1">
          {product.name}
        </h3>
        
        <div className="flex items-center gap-2 text-neutral-500 text-xs mb-3">
          {product.volume && <span>{product.volume}</span>}
          {product.origin && <span>• {product.origin}</span>}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-amber-500 font-bold text-lg">
            {formatCurrency(product.price)}
          </span>
          
          <button
            onClick={() => !isOutOfStock && addItem(product)}
            disabled={isOutOfStock}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
              isOutOfStock
                ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                : inCart
                  ? 'bg-green-600 text-white'
                  : 'bg-amber-600 hover:bg-amber-500 text-white'
            }`}
          >
            {inCart ? <CheckIcon size={18} /> : <PlusIcon size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

// Simple product icons based on category
const ProductIcon: React.FC<{ category: string; subcategory: string }> = ({ category, subcategory }) => {
  const baseClass = "w-20 h-20 opacity-60";
  
  if (category === 'Vinhos') {
    const color = subcategory === 'Tinto' ? '#7f1d1d' : subcategory === 'Branco' ? '#a3a385' : subcategory === 'Rose' ? '#be185d' : '#d4af37';
    return (
      <svg viewBox="0 0 64 64" className={baseClass}>
        <rect x="28" y="4" width="8" height="6" rx="1" fill="#a3a385"/>
        <rect x="29" y="10" width="6" height="20" fill="#1a1a1a"/>
        <path d="M29 30 Q29 38 24 42 L24 42 L40 42 Q40 38 35 30 Z" fill="#1a1a1a"/>
        <rect x="24" y="42" width="16" height="18" rx="2" fill="#1a1a1a"/>
        <rect x="26" y="44" width="12" height="10" rx="1" fill="#f5f5f0"/>
        <rect x="28" y="46" width="8" height="1.5" rx="0.5" fill={color}/>
        <rect x="29" y="49" width="6" height="1" rx="0.5" fill="#999"/>
      </svg>
    );
  }
  
  if (category === 'Destilados') {
    return (
      <svg viewBox="0 0 64 64" className={baseClass}>
        <rect x="26" y="4" width="12" height="6" rx="2" fill="#d4af37"/>
        <rect x="28" y="10" width="8" height="18" fill="#2a2a2a"/>
        <path d="M28 28 Q28 34 22 38 L22 38 L42 38 Q42 34 36 28 Z" fill="#2a2a2a"/>
        <rect x="22" y="38" width="20" height="22" rx="2" fill="#2a2a2a"/>
        <rect x="25" y="42" width="14" height="12" rx="1" fill="#f5f5f0"/>
        <rect x="27" y="45" width="10" height="1.5" rx="0.5" fill="#d4af37"/>
        <rect x="28" y="48" width="8" height="1" rx="0.5" fill="#888"/>
      </svg>
    );
  }
  
  if (category === 'Cervejas') {
    return (
      <svg viewBox="0 0 64 64" className={baseClass}>
        <rect x="22" y="8" width="20" height="4" rx="2" fill="#888"/>
        <rect x="24" y="12" width="16" height="44" rx="3" fill="#2a2a2a"/>
        <rect x="27" y="22" width="10" height="16" rx="1" fill="#f5f5f0"/>
        <rect x="29" y="26" width="6" height="2" rx="0.5" fill="#d4af37"/>
        <rect x="30" y="30" width="4" height="1" rx="0.5" fill="#888"/>
      </svg>
    );
  }
  
  if (category === 'Bebidas') {
    return (
      <svg viewBox="0 0 64 64" className={baseClass}>
        <rect x="22" y="6" width="20" height="4" rx="2" fill="#666"/>
        <rect x="20" y="10" width="24" height="48" rx="4" fill="#0ea5e9"/>
        <rect x="24" y="20" width="16" height="20" rx="2" fill="#f5f5f0"/>
        <rect x="27" y="25" width="10" height="2" rx="0.5" fill="#0284c7"/>
        <rect x="28" y="30" width="8" height="1" rx="0.5" fill="#666"/>
      </svg>
    );
  }
  
  if (category === 'Suprimentos') {
    if (subcategory === 'Gelo') {
      return (
        <svg viewBox="0 0 64 64" className={baseClass}>
          <rect x="8" y="8" width="20" height="20" rx="3" fill="#67e8f9" opacity="0.7"/>
          <rect x="36" y="8" width="20" height="20" rx="3" fill="#67e8f9" opacity="0.5"/>
          <rect x="8" y="36" width="20" height="20" rx="3" fill="#67e8f9" opacity="0.5"/>
          <rect x="36" y="36" width="20" height="20" rx="3" fill="#67e8f9" opacity="0.7"/>
        </svg>
      );
    }
    if (subcategory === 'Carvao') {
      return (
        <svg viewBox="0 0 64 64" className={baseClass}>
          <rect x="12" y="16" width="40" height="36" rx="3" fill="#3a3a3a"/>
          <path d="M20 36 L32 22 L44 36" fill="none" stroke="#f97316" strokeWidth="3"/>
          <path d="M26 40 L32 30 L38 40" fill="none" stroke="#fb923c" strokeWidth="2"/>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className={baseClass}>
        <rect x="16" y="16" width="32" height="32" rx="4" fill="#525252"/>
        <rect x="20" y="20" width="24" height="24" rx="2" fill="#737373"/>
      </svg>
    );
  }
  
  // Default
  return (
    <svg viewBox="0 0 64 64" className={baseClass}>
      <rect x="20" y="12" width="24" height="40" rx="4" fill="#404040"/>
    </svg>
  );
};

export default ProductCard;
