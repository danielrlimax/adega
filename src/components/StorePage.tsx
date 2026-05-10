import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, subscribe } from '../db/database';
import type { Product } from '../db/database';
import Header from './Header';
import ProductCard from './ProductCard';
import CartDrawer from './CartDrawer';
import Checkout from './Checkout';
import { SearchIcon, MapPinIcon, LockIcon } from './Icons';

const CATEGORIES = ['Todos', 'Vinhos', 'Destilados', 'Cervejas', 'Bebidas', 'Suprimentos'];

const StorePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const load = useCallback(() => setProducts(getProducts(true)), []);
  useEffect(() => { load(); return subscribe(load); }, [load]);

  const filtered = products.filter(p => {
    const mc = category === 'Todos' || p.category === category;
    const ms = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.subcategory.toLowerCase().includes(search.toLowerCase()) || (p.origin || '').toLowerCase().includes(search.toLowerCase());
    return mc && ms;
  });

  const getCatCount = (cat: string) => cat === 'Todos' ? products.length : products.filter(p => p.category === cat).length;

  if (checkoutOpen) return <Checkout onBack={() => setCheckoutOpen(false)} onComplete={() => { setCheckoutOpen(false); load(); }} />;

  return (
    <div className="min-h-screen bg-neutral-950">
      <Header onCartOpen={() => setCartOpen(true)} onCategoryFilter={setCategory} activeCategory={category} />

      {/* Hero */}
      <section className="bg-gradient-to-b from-neutral-900 to-neutral-950 border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex items-center gap-2 text-neutral-500 text-sm mb-3">
            <MapPinIcon size={14} />
            <span>Limeira, SP</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2">
            Adega Premium
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base mb-6 max-w-lg">
            Bebidas selecionadas, gelo, carvao e tudo para seu evento. Entrega rapida em Limeira e regiao.
          </p>
          
          {/* Search */}
          <div className="relative max-w-md">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar produtos..."
              className="w-full pl-10 pr-4 py-2.5 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-600 transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section className="bg-neutral-950 border-b border-neutral-800 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map(cat => {
              const count = getCatCount(cat);
              const isActive = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-amber-600 text-white'
                      : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  }`}
                >
                  {cat}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-amber-700 text-amber-100' : 'bg-neutral-700 text-neutral-400'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <p className="text-neutral-500 text-sm mb-4">
          {filtered.length} {filtered.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
        </p>
        
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-neutral-500 text-lg">Nenhum produto encontrado</p>
            <p className="text-neutral-600 text-sm mt-1">Tente outro termo de busca</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 border-t border-neutral-800 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-white font-bold text-lg">Adega Premium</h3>
              <p className="text-neutral-500 text-sm mt-1">Limeira, SP - CEP 13484-433</p>
            </div>
            <div className="flex items-center gap-6">
              <p className="text-neutral-600 text-xs">
                Venda de bebidas alcoolicas para maiores de 18 anos
              </p>
              <a 
                href="#/admin" 
                className="flex items-center gap-1.5 text-neutral-600 hover:text-neutral-400 text-xs transition-colors"
                title="Painel Administrativo"
              >
                <LockIcon size={12} />
                <span>Admin</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />
    </div>
  );
};

export default StorePage;
