import React from 'react';
import { useCart } from '../store/CartContext';
import { CartIcon } from './Icons';

type Props = {
  onCartOpen: () => void;
  onCategoryFilter: (cat: string) => void;
  activeCategory: string;
};

const Header: React.FC<Props> = ({ onCartOpen, onCategoryFilter }) => {
  const { totalItems } = useCart();

  return (
    <header className="bg-neutral-900 border-b border-neutral-800 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button 
            onClick={() => onCategoryFilter('Todos')}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 2h8l-1 7a5 5 0 0 1-3 4.5A5 5 0 0 1 9 9L8 2z" />
                <path d="M12 13.5V22" />
                <path d="M8 22h8" />
              </svg>
            </div>
            <span className="text-white font-bold text-lg hidden sm:block">Adega Premium</span>
          </button>

          {/* Cart */}
          <button
            onClick={onCartOpen}
            className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-white"
          >
            <CartIcon size={20} />
            <span className="text-sm font-medium hidden sm:block">Carrinho</span>
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-600 rounded-full text-xs font-bold text-white flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
