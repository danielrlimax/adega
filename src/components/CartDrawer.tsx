import React from 'react';
import { useCart } from '../store/CartContext';
import { CloseIcon, PlusIcon, MinusIcon, TrashIcon } from './Icons';
import { formatCurrency } from '../utils/format';

type Props = { isOpen: boolean; onClose: () => void; onCheckout: () => void };

const CartDrawer: React.FC<Props> = ({ isOpen, onClose, onCheckout }) => {
  const { items, removeItem, updateQuantity, subtotal, totalItems } = useCart();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-neutral-900 border-l border-neutral-800 z-50 transition-transform duration-300 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-800">
          <h2 className="text-white font-bold text-lg">
            Carrinho {totalItems > 0 && <span className="text-neutral-400 font-normal">({totalItems})</span>}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-800 text-neutral-400 transition-colors">
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-500">
              <p className="text-lg">Carrinho vazio</p>
              <p className="text-sm mt-1">Adicione produtos para continuar</p>
            </div>
          ) : items.map(item => (
            <div key={item.product.id} className="bg-neutral-800 rounded-lg p-3">
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-neutral-700 rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-neutral-400 text-xs">{item.product.volume}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white text-sm font-medium truncate">{item.product.name}</h4>
                  <p className="text-amber-500 font-semibold text-sm mt-0.5">{formatCurrency(item.product.price)}</p>
                </div>
                <button onClick={() => removeItem(item.product.id)} className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors self-start">
                  <TrashIcon size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-700">
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-8 h-8 rounded bg-neutral-700 hover:bg-neutral-600 text-white flex items-center justify-center transition-colors">
                    <MinusIcon size={14} />
                  </button>
                  <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} disabled={item.quantity >= item.product.stock} className="w-8 h-8 rounded bg-neutral-700 hover:bg-neutral-600 text-white flex items-center justify-center transition-colors disabled:opacity-40">
                    <PlusIcon size={14} />
                  </button>
                </div>
                <p className="text-white font-bold">{formatCurrency(item.product.price * item.quantity)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t border-neutral-800 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">Subtotal</span>
              <span className="text-white font-bold text-xl">{formatCurrency(subtotal)}</span>
            </div>
            <button onClick={onCheckout} className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors">
              Finalizar Pedido
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
