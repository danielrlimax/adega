import React, { useState, useEffect } from 'react';
import { useCart } from '../store/CartContext';
import { createOrder } from '../db/database';
import { calculateShipping, fetchAddress, formatCep } from '../utils/shipping';
import { formatCurrency, formatPhone } from '../utils/format';
import { ArrowLeftIcon, TruckIcon, CheckIcon } from './Icons';
import toast from 'react-hot-toast';

type Props = { onBack: () => void; onComplete: () => void };

const Checkout: React.FC<Props> = ({ onBack, onComplete }) => {
  const { items, subtotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', cep: '', address: '', number: '', complement: '', neighborhood: '', city: '', state: '', notes: '' });
  const [shipping, setShipping] = useState({ cost: 0, estimatedDays: 0, distance: 0 });

  const up = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const total = subtotal + shipping.cost;
  const inputCls = "w-full px-3 py-2.5 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-600 transition-colors";

  useEffect(() => {
    const c = form.cep.replace(/\D/g, '');
    if (c.length === 8) {
      setShippingLoading(true);
      setShipping(calculateShipping(c));
      fetchAddress(c).then(a => {
        if (a) setForm(p => ({ ...p, address: a.logradouro || p.address, neighborhood: a.bairro || p.neighborhood, city: a.localidade || p.city, state: a.uf || p.state }));
        setShippingLoading(false);
      });
    }
  }, [form.cep]);

  const v1 = () => { if (!form.name.trim()) { toast.error('Informe seu nome'); return false; } if (form.phone.replace(/\D/g, '').length < 10) { toast.error('Telefone invalido'); return false; } return true; };
  const v2 = () => { if (form.cep.replace(/\D/g, '').length !== 8) { toast.error('CEP invalido'); return false; } if (!form.address.trim()) { toast.error('Informe o endereco'); return false; } if (!form.number.trim()) { toast.error('Informe o numero'); return false; } if (!form.city.trim()) { toast.error('Informe a cidade'); return false; } return true; };

  const submit = () => {
    setLoading(true);
    try {
      const addr = `${form.address}, ${form.number}${form.complement ? ' - ' + form.complement : ''}, ${form.neighborhood}, ${form.city} - ${form.state}`;
      createOrder({
        customer_name: form.name, customer_phone: form.phone, customer_email: form.email,
        address: addr, cep: form.cep, city: form.city, state: form.state,
        shipping_cost: shipping.cost, subtotal, total, status: 'pendente', notes: form.notes,
        items: items.map(i => ({ product_id: i.product.id, product_name: i.product.name, quantity: i.quantity, unit_price: i.product.price })),
      });
      clearCart();
      toast.success('Pedido realizado!');
      setStep(4);
      setTimeout(() => onComplete(), 2500);
    } catch { toast.error('Erro ao processar'); }
    finally { setLoading(false); }
  };

  if (step === 4) return (
    <div className="fixed inset-0 bg-neutral-950 z-50 flex items-center justify-center p-4">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckIcon size={32} className="text-white" />
        </div>
        <h2 className="text-white text-2xl font-bold mb-2">Pedido Confirmado</h2>
        <p className="text-neutral-400">Seu pedido foi recebido e sera processado em breve.</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-neutral-950 z-50 overflow-y-auto">
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={step === 1 ? onBack : () => setStep(step - 1)} className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors">
            <ArrowLeftIcon size={20} />
          </button>
          <div>
            <h2 className="text-white font-bold text-lg">Finalizar Pedido</h2>
            <p className="text-neutral-500 text-sm">Passo {step} de 3</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-6">
          {[1,2,3].map(s => <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-amber-600' : 'bg-neutral-800'}`} />)}
        </div>

        {/* Step 1: Personal */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 space-y-4">
              <h3 className="text-white font-semibold">Seus Dados</h3>
              <div><label className="block text-neutral-400 text-sm mb-1">Nome completo *</label><input type="text" value={form.name} onChange={e => up('name', e.target.value)} className={inputCls} placeholder="Seu nome" /></div>
              <div><label className="block text-neutral-400 text-sm mb-1">Telefone *</label><input type="tel" value={form.phone} onChange={e => up('phone', formatPhone(e.target.value))} className={inputCls} placeholder="(19) 99999-9999" /></div>
              <div><label className="block text-neutral-400 text-sm mb-1">E-mail (opcional)</label><input type="email" value={form.email} onChange={e => up('email', e.target.value)} className={inputCls} placeholder="seu@email.com" /></div>
            </div>
            <button onClick={() => v1() && setStep(2)} className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors">Continuar</button>
          </div>
        )}

        {/* Step 2: Address */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 space-y-4">
              <h3 className="text-white font-semibold">Endereco de Entrega</h3>
              <div>
                <label className="block text-neutral-400 text-sm mb-1">CEP *</label>
                <div className="relative">
                  <input type="text" value={form.cep} onChange={e => up('cep', formatCep(e.target.value))} className={inputCls} placeholder="00000-000" />
                  {shippingLoading && <div className="absolute right-3 top-1/2 -translate-y-1/2"><div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /></div>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2"><label className="block text-neutral-400 text-sm mb-1">Logradouro *</label><input type="text" value={form.address} onChange={e => up('address', e.target.value)} className={inputCls} placeholder="Rua, Av..." /></div>
                <div><label className="block text-neutral-400 text-sm mb-1">Numero *</label><input type="text" value={form.number} onChange={e => up('number', e.target.value)} className={inputCls} placeholder="123" /></div>
              </div>
              <div><label className="block text-neutral-400 text-sm mb-1">Complemento</label><input type="text" value={form.complement} onChange={e => up('complement', e.target.value)} className={inputCls} placeholder="Apt, Bloco..." /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-neutral-400 text-sm mb-1">Bairro</label><input type="text" value={form.neighborhood} onChange={e => up('neighborhood', e.target.value)} className={inputCls} /></div>
                <div><label className="block text-neutral-400 text-sm mb-1">Cidade *</label><input type="text" value={form.city} onChange={e => up('city', e.target.value)} className={inputCls} /></div>
                <div><label className="block text-neutral-400 text-sm mb-1">UF *</label><input type="text" value={form.state} onChange={e => up('state', e.target.value.toUpperCase().slice(0,2))} className={inputCls} placeholder="SP" /></div>
              </div>
              <div><label className="block text-neutral-400 text-sm mb-1">Observacoes</label><textarea value={form.notes} onChange={e => up('notes', e.target.value)} rows={2} className={inputCls + ' resize-none'} placeholder="Instrucoes de entrega..." /></div>
            </div>
            
            {shipping.cost > 0 && (
              <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-600/20 rounded-lg flex items-center justify-center flex-shrink-0"><TruckIcon size={20} className="text-amber-500" /></div>
                <div className="flex-1"><p className="text-white font-medium">Frete: {formatCurrency(shipping.cost)}</p><p className="text-neutral-500 text-sm">{shipping.estimatedDays} dia{shipping.estimatedDays !== 1 ? 's' : ''} uteis</p></div>
              </div>
            )}
            <button onClick={() => v2() && setStep(3)} className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors">Revisar Pedido</button>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 space-y-3">
              <h3 className="text-white font-semibold">Itens do Pedido</h3>
              {items.map(i => (
                <div key={i.product.id} className="flex justify-between items-center py-2 border-b border-neutral-800 last:border-0">
                  <div><p className="text-white text-sm">{i.product.name}</p><p className="text-neutral-500 text-xs">{i.quantity}x {formatCurrency(i.product.price)}</p></div>
                  <p className="text-white font-medium">{formatCurrency(i.product.price * i.quantity)}</p>
                </div>
              ))}
            </div>
            
            <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 space-y-1 text-sm">
              <p className="text-neutral-400">Entregar para: <span className="text-white">{form.name}</span></p>
              <p className="text-neutral-400">Telefone: <span className="text-white">{form.phone}</span></p>
              <p className="text-neutral-400">Endereco: <span className="text-white">{form.address}, {form.number} - {form.city}/{form.state}</span></p>
            </div>

            <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-neutral-400">Subtotal</span><span className="text-white">{formatCurrency(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-neutral-400">Frete</span><span className="text-white">{formatCurrency(shipping.cost)}</span></div>
              <div className="flex justify-between pt-2 border-t border-neutral-800"><span className="text-white font-bold">Total</span><span className="text-amber-500 font-bold text-xl">{formatCurrency(total)}</span></div>
            </div>

            <button onClick={submit} disabled={loading} className="w-full py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><CheckIcon size={20} /> Confirmar Pedido</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
