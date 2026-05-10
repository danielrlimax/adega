import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, getOrders, createProduct, updateProduct, deleteProduct, updateOrderStatus, deleteOrder, subscribe } from '../db/database';
import type { Product, Order } from '../db/database';
import { useAuth } from '../store/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import { DashboardIcon, WineBottleIcon, PackageIcon, PlusIcon, EditIcon, TrashIcon, LogoutIcon, CloseIcon, SearchIcon, CheckIcon, EyeIcon, RefreshIcon, ArrowLeftIcon } from './Icons';
import toast from 'react-hot-toast';

type Tab = 'dashboard' | 'products' | 'orders';

const CATEGORIES = ['Vinhos', 'Destilados', 'Cervejas', 'Bebidas', 'Suprimentos'];
const SUBCATEGORIES: Record<string, string[]> = {
  Vinhos: ['Tinto', 'Branco', 'Rose', 'Espumante'],
  Destilados: ['Whisky', 'Vodka', 'Gin', 'Rum', 'Tequila', 'Cachaca', 'Licor'],
  Cervejas: ['Pilsen', 'Lager', 'IPA', 'Stout', 'Trigo', 'Outra'],
  Bebidas: ['Agua Tonica', 'Energetico', 'Suco', 'Refrigerante', 'Agua'],
  Suprimentos: ['Gelo', 'Carvao', 'Acessorio'],
};

const statusColors: Record<string, string> = {
  pendente: 'bg-yellow-500/20 text-yellow-400',
  confirmado: 'bg-blue-500/20 text-blue-400',
  preparando: 'bg-purple-500/20 text-purple-400',
  enviado: 'bg-cyan-500/20 text-cyan-400',
  entregue: 'bg-green-500/20 text-green-400',
  cancelado: 'bg-red-500/20 text-red-400',
};

const AdminPanel: React.FC = () => {
  const { logout } = useAuth();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const load = useCallback(() => { setProducts(getProducts()); setOrders(getOrders()); }, []);
  useEffect(() => { load(); return subscribe(load); }, [load]);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));
  
  const stats = {
    products: products.length,
    active: products.filter(p => p.active).length,
    orders: orders.length,
    pending: orders.filter(o => o.status === 'pendente').length,
    revenue: orders.reduce((s, o) => s + (o.total || 0), 0),
    lowStock: products.filter(p => p.stock > 0 && p.stock <= 5).length,
  };

  const handleDeleteProduct = (id: number) => { if (confirm('Excluir produto?')) { deleteProduct(id); toast.success('Excluido'); } };
  const handleToggle = (p: Product) => { updateProduct(p.id, { active: !p.active }); toast.success(p.active ? 'Desativado' : 'Ativado'); };
  const handleStatusChange = (id: number, status: string) => { updateOrderStatus(id, status); toast.success('Status atualizado'); if (selectedOrder?.id === id) setSelectedOrder({ ...selectedOrder, status }); };
  const handleDeleteOrder = (id: number) => { if (confirm('Excluir pedido?')) { deleteOrder(id); toast.success('Excluido'); setSelectedOrder(null); } };

  return (
    <div className="min-h-screen bg-neutral-950 flex">
      {/* Sidebar - Desktop */}
      <aside className="w-56 bg-neutral-900 border-r border-neutral-800 hidden lg:flex flex-col">
        <div className="p-4 border-b border-neutral-800">
          <h1 className="text-white font-bold text-lg">Admin</h1>
          <p className="text-neutral-500 text-xs">Adega Premium</p>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {[{ k: 'dashboard' as const, l: 'Dashboard', I: DashboardIcon }, { k: 'products' as const, l: 'Produtos', I: WineBottleIcon }, { k: 'orders' as const, l: 'Pedidos', I: PackageIcon }].map(x => (
            <button key={x.k} onClick={() => { setTab(x.k); setSelectedOrder(null); }} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${tab === x.k ? 'bg-amber-600 text-white' : 'text-neutral-400 hover:bg-neutral-800'}`}>
              <x.I size={18} />{x.l}
            </button>
          ))}
        </nav>
        <div className="p-2 border-t border-neutral-800 space-y-1">
          <a href="#" className="block text-center py-2 text-neutral-500 hover:text-neutral-300 text-sm">Ver Loja</a>
          <button onClick={() => { logout(); window.location.hash = ''; }} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors">
            <LogoutIcon size={16} />Sair
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-neutral-900 border-b border-neutral-800 px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white font-bold">Admin</span>
          <button onClick={() => { logout(); window.location.hash = ''; }} className="p-2 text-red-400"><LogoutIcon size={16} /></button>
        </div>
        <div className="flex gap-2">
          {(['dashboard', 'products', 'orders'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setSelectedOrder(null); }} className={`flex-1 py-2 rounded-lg text-xs font-medium ${tab === t ? 'bg-amber-600 text-white' : 'bg-neutral-800 text-neutral-400'}`}>
              {t === 'dashboard' ? 'Dashboard' : t === 'products' ? 'Produtos' : 'Pedidos'}
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 overflow-y-auto lg:p-6 p-4 pt-28 lg:pt-6">
        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-white text-xl font-bold">Dashboard</h2>
              <button onClick={load} className="p-2 rounded-lg bg-neutral-800 text-neutral-400 hover:bg-neutral-700"><RefreshIcon size={16} /></button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[{ l: 'Produtos', v: stats.products }, { l: 'Ativos', v: stats.active }, { l: 'Estoque Baixo', v: stats.lowStock }, { l: 'Pedidos', v: stats.orders }, { l: 'Pendentes', v: stats.pending }, { l: 'Receita', v: formatCurrency(stats.revenue) }].map((s, i) => (
                <div key={i} className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
                  <p className="text-neutral-500 text-xs uppercase">{s.l}</p>
                  <p className="text-white text-2xl font-bold mt-1">{s.v}</p>
                </div>
              ))}
            </div>
            <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
              <div className="p-4 border-b border-neutral-800"><h3 className="text-white font-semibold">Pedidos Recentes</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-neutral-800"><th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">ID</th><th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Cliente</th><th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Total</th><th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Status</th></tr></thead>
                  <tbody>
                    {orders.slice(0, 5).map(o => (
                      <tr key={o.id} onClick={() => { setTab('orders'); setSelectedOrder(o); }} className="border-b border-neutral-800/50 hover:bg-neutral-800/50 cursor-pointer">
                        <td className="px-4 py-3 text-neutral-400 text-sm">#{o.id}</td>
                        <td className="px-4 py-3 text-white text-sm">{o.customer_name}</td>
                        <td className="px-4 py-3 text-white text-sm">{formatCurrency(o.total)}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${statusColors[o.status]}`}>{o.status}</span></td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-neutral-600 text-sm">Nenhum pedido</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h2 className="text-white text-xl font-bold">Produtos</h2>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="w-full sm:w-48 pl-8 pr-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-600" />
                </div>
                <button onClick={() => { setEditProduct(null); setShowModal(true); }} className="flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium whitespace-nowrap">
                  <PlusIcon size={14} />Novo
                </button>
              </div>
            </div>
            <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-neutral-800">
                    <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Produto</th>
                    <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Cat.</th>
                    <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Preco</th>
                    <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Est.</th>
                    <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Status</th>
                    <th className="px-4 py-2 text-right text-xs text-neutral-500 uppercase"></th>
                  </tr></thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-neutral-800/50 hover:bg-neutral-800/30">
                        <td className="px-4 py-2"><p className="text-white text-sm font-medium">{p.name}</p><p className="text-neutral-500 text-xs">{p.subcategory} - {p.volume}</p></td>
                        <td className="px-4 py-2"><span className="text-neutral-400 text-xs">{p.category}</span></td>
                        <td className="px-4 py-2 text-white text-sm">{formatCurrency(p.price)}</td>
                        <td className="px-4 py-2"><span className={`text-sm font-medium ${p.stock <= 5 ? 'text-red-400' : 'text-green-400'}`}>{p.stock}</span></td>
                        <td className="px-4 py-2"><button onClick={() => handleToggle(p)} className={`px-2 py-0.5 rounded text-xs font-medium ${p.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{p.active ? 'Ativo' : 'Inativo'}</button></td>
                        <td className="px-4 py-2"><div className="flex items-center justify-end gap-1"><button onClick={() => { setEditProduct(p); setShowModal(true); }} className="p-1.5 rounded hover:bg-neutral-700 text-neutral-500 hover:text-white"><EditIcon size={14} /></button><button onClick={() => handleDeleteProduct(p.id)} className="p-1.5 rounded hover:bg-red-500/20 text-neutral-500 hover:text-red-400"><TrashIcon size={14} /></button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-white text-xl font-bold">Pedidos</h2>
            {selectedOrder ? (
              <div className="space-y-4">
                <button onClick={() => setSelectedOrder(null)} className="flex items-center gap-2 text-neutral-400 hover:text-white text-sm"><ArrowLeftIcon size={16} />Voltar</button>
                <div className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <h3 className="text-white text-lg font-bold">Pedido #{selectedOrder.id}</h3>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${statusColors[selectedOrder.status]}`}>{selectedOrder.status}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div><p className="text-neutral-500 text-xs uppercase mb-1">Cliente</p><p className="text-white">{selectedOrder.customer_name}</p><p className="text-neutral-400">{selectedOrder.customer_phone}</p></div>
                    <div><p className="text-neutral-500 text-xs uppercase mb-1">Endereco</p><p className="text-white">{selectedOrder.address}</p><p className="text-neutral-400">CEP: {selectedOrder.cep}</p></div>
                  </div>
                  <div className="border-t border-neutral-800 pt-4 space-y-2">
                    <p className="text-neutral-500 text-xs uppercase">Itens</p>
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex justify-between"><span className="text-white text-sm">{item.quantity}x {item.product_name}</span><span className="text-white text-sm">{formatCurrency(item.quantity * item.unit_price)}</span></div>
                    ))}
                  </div>
                  <div className="border-t border-neutral-800 pt-4 space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-neutral-500">Frete</span><span className="text-white">{formatCurrency(selectedOrder.shipping_cost)}</span></div>
                    <div className="flex justify-between text-lg font-bold"><span className="text-white">Total</span><span className="text-amber-500">{formatCurrency(selectedOrder.total)}</span></div>
                  </div>
                  <div className="border-t border-neutral-800 pt-4">
                    <p className="text-neutral-500 text-xs uppercase mb-2">Alterar Status</p>
                    <div className="flex flex-wrap gap-2">
                      {['pendente', 'confirmado', 'preparando', 'enviado', 'entregue', 'cancelado'].map(s => (
                        <button key={s} onClick={() => handleStatusChange(selectedOrder.id, s)} className={`px-3 py-1 rounded text-xs font-medium capitalize ${selectedOrder.status === s ? 'bg-amber-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="border-t border-neutral-800 pt-4 flex justify-between items-center">
                    <p className="text-neutral-600 text-xs">{formatDate(selectedOrder.created_at)}</p>
                    <button onClick={() => handleDeleteOrder(selectedOrder.id)} className="flex items-center gap-1 text-red-400 text-xs hover:text-red-300"><TrashIcon size={12} />Excluir</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead><tr className="border-b border-neutral-800">
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">ID</th>
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Cliente</th>
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Local</th>
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Total</th>
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Status</th>
                      <th className="px-4 py-2 text-left text-xs text-neutral-500 uppercase">Data</th>
                      <th className="px-4 py-2"></th>
                    </tr></thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o.id} className="border-b border-neutral-800/50 hover:bg-neutral-800/30">
                          <td className="px-4 py-3 text-neutral-400 text-sm">#{o.id}</td>
                          <td className="px-4 py-3 text-white text-sm">{o.customer_name}</td>
                          <td className="px-4 py-3 text-neutral-400 text-sm">{o.city}/{o.state}</td>
                          <td className="px-4 py-3 text-white text-sm">{formatCurrency(o.total)}</td>
                          <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${statusColors[o.status]}`}>{o.status}</span></td>
                          <td className="px-4 py-3 text-neutral-500 text-sm">{formatDate(o.created_at)}</td>
                          <td className="px-4 py-3 text-right"><button onClick={() => setSelectedOrder(o)} className="p-1.5 rounded hover:bg-neutral-700 text-neutral-500 hover:text-white"><EyeIcon size={14} /></button></td>
                        </tr>
                      ))}
                      {orders.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-neutral-600 text-sm">Nenhum pedido</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Product Modal */}
        {showModal && <ProductModal product={editProduct} onClose={() => { setShowModal(false); setEditProduct(null); }} />}
      </main>
    </div>
  );
};

const ProductModal: React.FC<{ product: Product | null; onClose: () => void }> = ({ product, onClose }) => {
  const [form, setForm] = useState({
    name: product?.name || '', description: product?.description || '', price: product?.price?.toString() || '', category: product?.category || 'Vinhos', subcategory: product?.subcategory || 'Tinto', origin: product?.origin || '', volume: product?.volume || '', year: product?.year?.toString() || '', stock: product?.stock?.toString() || '0',
  });
  const up = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const inputCls = "w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-600";

  useEffect(() => {
    if (!product && SUBCATEGORIES[form.category]) setForm(p => ({ ...p, subcategory: SUBCATEGORIES[p.category]?.[0] || '' }));
  }, [form.category, product]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price) { toast.error('Preencha nome e preco'); return; }
    const data = { name: form.name, description: form.description, price: parseFloat(form.price), category: form.category, subcategory: form.subcategory, origin: form.origin, volume: form.volume, year: parseInt(form.year) || 0, stock: parseInt(form.stock) || 0, image_url: '', active: true };
    if (product) { updateProduct(product.id, data); toast.success('Atualizado'); }
    else { createProduct(data); toast.success('Criado'); }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-neutral-900 rounded-xl border border-neutral-800 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 sticky top-0 bg-neutral-900">
          <h3 className="text-white font-bold">{product ? 'Editar' : 'Novo'} Produto</h3>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400"><CloseIcon size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-4 space-y-3">
          <div><label className="block text-neutral-400 text-xs mb-1">Nome *</label><input type="text" value={form.name} onChange={e => up('name', e.target.value)} className={inputCls} /></div>
          <div><label className="block text-neutral-400 text-xs mb-1">Descricao</label><textarea value={form.description} onChange={e => up('description', e.target.value)} rows={2} className={inputCls + ' resize-none'} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-neutral-400 text-xs mb-1">Categoria</label><select value={form.category} onChange={e => up('category', e.target.value)} className={inputCls}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-neutral-400 text-xs mb-1">Subcategoria</label><select value={form.subcategory} onChange={e => up('subcategory', e.target.value)} className={inputCls}>{(SUBCATEGORIES[form.category] || []).map(s => <option key={s} value={s}>{s}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-neutral-400 text-xs mb-1">Preco *</label><input type="number" step="0.01" value={form.price} onChange={e => up('price', e.target.value)} className={inputCls} /></div>
            <div><label className="block text-neutral-400 text-xs mb-1">Estoque</label><input type="number" value={form.stock} onChange={e => up('stock', e.target.value)} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-neutral-400 text-xs mb-1">Origem</label><input type="text" value={form.origin} onChange={e => up('origin', e.target.value)} className={inputCls} /></div>
            <div><label className="block text-neutral-400 text-xs mb-1">Volume</label><input type="text" value={form.volume} onChange={e => up('volume', e.target.value)} className={inputCls} /></div>
            <div><label className="block text-neutral-400 text-xs mb-1">Ano</label><input type="number" value={form.year} onChange={e => up('year', e.target.value)} className={inputCls} /></div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center justify-center gap-2"><CheckIcon size={18} />{product ? 'Salvar' : 'Criar'}</button>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;
