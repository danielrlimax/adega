// ============================================================
// LocalStorage-based database (no external WASM dependency)
// ============================================================

const DB_KEY = 'adega_db_v3';
const listeners: Set<() => void> = new Set();

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

function notify() { listeners.forEach(fn => fn()); }

// ---------- types ----------
export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory: string;
  origin: string;
  volume: string;
  year: number;
  image_url: string;
  stock: number;
  active: boolean;
  created_at: string;
};

export type Order = {
  id: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  cep: string;
  city: string;
  state: string;
  shipping_cost: number;
  subtotal: number;
  total: number;
  status: string;
  notes: string;
  created_at: string;
  items: OrderItem[];
};

export type OrderItem = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
};

type DbData = {
  products: Product[];
  orders: Order[];
  nextProductId: number;
  nextOrderId: number;
};

// ---------- persistence ----------
function load(): DbData {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DbData;
  } catch { /* ignore */ }
  const data: DbData = { products: [], orders: [], nextProductId: 1, nextOrderId: 1 };
  seedProducts(data);
  save(data);
  return data;
}

function save(data: DbData) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

let _data: DbData | null = null;

function db(): DbData {
  if (!_data) _data = load();
  return _data;
}

function persist() {
  save(db());
  notify();
}

// ---------- Product CRUD ----------
export function getProducts(onlyActive = false): Product[] {
  const list = db().products;
  return onlyActive ? list.filter(p => p.active) : list;
}

export function getProduct(id: number): Product | undefined {
  return db().products.find(p => p.id === id);
}

export function createProduct(p: Omit<Product, 'id' | 'created_at'>): Product {
  const d = db();
  const product: Product = { ...p, id: d.nextProductId++, created_at: new Date().toISOString() };
  d.products.unshift(product);
  persist();
  return product;
}

export function updateProduct(id: number, updates: Partial<Product>) {
  const d = db();
  const idx = d.products.findIndex(p => p.id === id);
  if (idx !== -1) {
    d.products[idx] = { ...d.products[idx], ...updates };
    persist();
  }
}

export function deleteProduct(id: number) {
  const d = db();
  d.products = d.products.filter(p => p.id !== id);
  persist();
}

// ---------- Order CRUD ----------
export function getOrders(): Order[] {
  return db().orders;
}

export function createOrder(o: Omit<Order, 'id' | 'created_at'>): Order {
  const d = db();
  const order: Order = { ...o, id: d.nextOrderId++, created_at: new Date().toISOString() };
  d.orders.unshift(order);
  // decrement stock
  o.items.forEach(item => {
    const prod = d.products.find(p => p.id === item.product_id);
    if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
  });
  persist();
  return order;
}

export function updateOrderStatus(id: number, status: string) {
  const d = db();
  const order = d.orders.find(o => o.id === id);
  if (order) { order.status = status; persist(); }
}

export function deleteOrder(id: number) {
  const d = db();
  d.orders = d.orders.filter(o => o.id !== id);
  persist();
}

// ---------- seed ----------
function seedProducts(data: DbData) {
  const items: Omit<Product, 'id' | 'created_at'>[] = [
    // ---- VINHOS TINTOS ----
    { name: 'Malbec Reserva 2019', description: 'Vinho argentino encorpado com notas de ameixa, chocolate amargo e especiarias. Envelhecido 12 meses em carvalho frances.', price: 89.90, category: 'Vinhos', subcategory: 'Tinto', origin: 'Argentina', volume: '750ml', year: 2019, image_url: '', stock: 25, active: true },
    { name: 'Cabernet Sauvignon Gran Reserva', description: 'Chileno premium com aromas de cassis, tabaco e cedro. Taninos macios e final prolongado.', price: 149.90, category: 'Vinhos', subcategory: 'Tinto', origin: 'Chile', volume: '750ml', year: 2018, image_url: '', stock: 15, active: true },
    { name: 'Pinot Noir Bourgogne', description: 'Frances classico com aromas de cereja, framboesa e terra umida. Corpo leve e elegancia incomparavel.', price: 259.90, category: 'Vinhos', subcategory: 'Tinto', origin: 'Franca', volume: '750ml', year: 2020, image_url: '', stock: 8, active: true },
    { name: 'Carmenere Reserva', description: 'Chileno aveludado com notas de pimentao vermelho, frutas maduras e especiarias doces.', price: 74.90, category: 'Vinhos', subcategory: 'Tinto', origin: 'Chile', volume: '750ml', year: 2020, image_url: '', stock: 22, active: true },
    { name: 'Tannat Reserva', description: 'Uruguaio potente com taninos firmes, aromas de frutas negras, couro e baunilha.', price: 109.90, category: 'Vinhos', subcategory: 'Tinto', origin: 'Uruguai', volume: '750ml', year: 2019, image_url: '', stock: 12, active: true },

    // ---- VINHOS BRANCOS ----
    { name: 'Chardonnay Estate', description: 'Branco elegante com notas de frutas tropicais, baunilha e manteiga. Fermentado em barrica de carvalho.', price: 79.90, category: 'Vinhos', subcategory: 'Branco', origin: 'Chile', volume: '750ml', year: 2021, image_url: '', stock: 30, active: true },
    { name: 'Sauvignon Blanc Marlborough', description: 'Neozelandas vibrante com acidez refrescante e aromas de maracuja, limao e ervas frescas.', price: 99.90, category: 'Vinhos', subcategory: 'Branco', origin: 'Nova Zelandia', volume: '750ml', year: 2022, image_url: '', stock: 20, active: true },
    { name: 'Riesling Spatlese', description: 'Alemao semi-doce com acidez vibrante, notas de pessego, mel e flores brancas.', price: 139.90, category: 'Vinhos', subcategory: 'Branco', origin: 'Alemanha', volume: '750ml', year: 2020, image_url: '', stock: 10, active: true },

    // ---- VINHOS ROSÉ ----
    { name: 'Rose de Provence', description: 'Rose frances delicado, cor salmao palido, notas de morango, pessego e ervas provencais.', price: 119.90, category: 'Vinhos', subcategory: 'Rose', origin: 'Franca', volume: '750ml', year: 2022, image_url: '', stock: 18, active: true },

    // ---- ESPUMANTES ----
    { name: 'Prosecco DOC', description: 'Espumante italiano refrescante com perlage fina e notas de maca verde e flores brancas.', price: 69.90, category: 'Vinhos', subcategory: 'Espumante', origin: 'Italia', volume: '750ml', year: 2022, image_url: '', stock: 40, active: true },
    { name: 'Champagne Brut', description: 'O classico frances com bolhas finas e persistentes, notas de brioche, amendoas e citricos.', price: 349.90, category: 'Vinhos', subcategory: 'Espumante', origin: 'Franca', volume: '750ml', year: 2018, image_url: '', stock: 6, active: true },
    { name: 'Moscato d\'Asti', description: 'Italiano levemente doce e frisante, aromas de pessego, flor de laranjeira e uva moscatel.', price: 59.90, category: 'Vinhos', subcategory: 'Espumante', origin: 'Italia', volume: '750ml', year: 2022, image_url: '', stock: 35, active: true },

    // ---- DESTILADOS ----
    { name: 'Whisky Single Malt 12 Anos', description: 'Single malt escoces com notas de mel, baunilha, frutas secas e leve defumado.', price: 289.90, category: 'Destilados', subcategory: 'Whisky', origin: 'Escocia', volume: '750ml', year: 0, image_url: '', stock: 10, active: true },
    { name: 'Whisky Blended Premium', description: 'Blend suave e equilibrado com notas de caramelo, cereais e toque de fumo.', price: 139.90, category: 'Destilados', subcategory: 'Whisky', origin: 'Escocia', volume: '1L', year: 0, image_url: '', stock: 18, active: true },
    { name: 'Vodka Premium Importada', description: 'Vodka russa ultra filtrada, pura e cristalina. Ideal para drinks e coqueteis.', price: 89.90, category: 'Destilados', subcategory: 'Vodka', origin: 'Russia', volume: '1L', year: 0, image_url: '', stock: 30, active: true },
    { name: 'Gin London Dry', description: 'Gin ingles classico com botanicos selecionados: zimbro, coentro, angelica e citricos.', price: 119.90, category: 'Destilados', subcategory: 'Gin', origin: 'Inglaterra', volume: '750ml', year: 0, image_url: '', stock: 15, active: true },
    { name: 'Rum Caribenho Envelhecido', description: 'Rum premium envelhecido 8 anos em barris de carvalho. Notas de baunilha, caramelo e especiarias.', price: 159.90, category: 'Destilados', subcategory: 'Rum', origin: 'Caribe', volume: '750ml', year: 0, image_url: '', stock: 12, active: true },
    { name: 'Tequila Reposado', description: 'Tequila mexicana envelhecida com sabor suave de agave, madeira e toque citrico.', price: 179.90, category: 'Destilados', subcategory: 'Tequila', origin: 'Mexico', volume: '750ml', year: 0, image_url: '', stock: 8, active: true },
    { name: 'Cachaca Artesanal Envelhecida', description: 'Cachaca mineira envelhecida em barril de amburana. Aromas florais e sabor aveludado.', price: 64.90, category: 'Destilados', subcategory: 'Cachaca', origin: 'Brasil', volume: '700ml', year: 0, image_url: '', stock: 20, active: true },

    // ---- CERVEJAS ----
    { name: 'IPA Artesanal Lupulada', description: 'India Pale Ale com lupulo intenso, notas citricas e amargor pronunciado. 6.5% ABV.', price: 24.90, category: 'Cervejas', subcategory: 'IPA', origin: 'Brasil', volume: '473ml', year: 0, image_url: '', stock: 48, active: true },
    { name: 'Pilsen Premium', description: 'Pilsen leve e refrescante com malte selecionado e lupulo nobre. 4.8% ABV.', price: 8.90, category: 'Cervejas', subcategory: 'Pilsen', origin: 'Brasil', volume: '350ml', year: 0, image_url: '', stock: 120, active: true },
    { name: 'Weiss Trigo Alema', description: 'Cerveja de trigo tradicional alema com notas de banana, cravo e leve acidez. 5.4% ABV.', price: 19.90, category: 'Cervejas', subcategory: 'Trigo', origin: 'Alemanha', volume: '500ml', year: 0, image_url: '', stock: 36, active: true },
    { name: 'Stout Chocolate Imperial', description: 'Stout encorpada com notas de chocolate amargo, cafe torrado e caramelo. 8.5% ABV.', price: 29.90, category: 'Cervejas', subcategory: 'Stout', origin: 'Brasil', volume: '473ml', year: 0, image_url: '', stock: 24, active: true },
    { name: 'Lager Premium Importada', description: 'Lager europeia com corpo medio, lupulo floral e final limpo e refrescante. 5.0% ABV.', price: 14.90, category: 'Cervejas', subcategory: 'Lager', origin: 'Belgica', volume: '330ml', year: 0, image_url: '', stock: 60, active: true },

    // ---- DRINKS E PRONTOS ----
    { name: 'Agua Tonica Premium', description: 'Agua tonica artesanal com quinino natural e gaseificacao fina. Ideal para gin tonica.', price: 7.90, category: 'Bebidas', subcategory: 'Agua Tonica', origin: 'Brasil', volume: '350ml', year: 0, image_url: '', stock: 80, active: true },
    { name: 'Energetico Premium', description: 'Energetico com taurina, cafeina e vitaminas do complexo B. Sabor citrico.', price: 12.90, category: 'Bebidas', subcategory: 'Energetico', origin: 'Brasil', volume: '473ml', year: 0, image_url: '', stock: 60, active: true },
    { name: 'Suco de Uva Integral', description: 'Suco de uva 100% integral, sem adicao de acucar. Uvas bordô selecionadas.', price: 18.90, category: 'Bebidas', subcategory: 'Suco', origin: 'Brasil', volume: '1L', year: 0, image_url: '', stock: 25, active: true },
    { name: 'Refrigerante Cola Artesanal', description: 'Cola artesanal com especiarias naturais, noz de cola e baunilha. Sem corantes artificiais.', price: 9.90, category: 'Bebidas', subcategory: 'Refrigerante', origin: 'Brasil', volume: '350ml', year: 0, image_url: '', stock: 50, active: true },

    // ---- ACESSÓRIOS E SUPRIMENTOS ----
    { name: 'Gelo em Cubo Premium 5kg', description: 'Gelo cristalino em cubos, ideal para drinks e coqueteis. Derretimento lento.', price: 15.90, category: 'Suprimentos', subcategory: 'Gelo', origin: 'Brasil', volume: '5kg', year: 0, image_url: '', stock: 50, active: true },
    { name: 'Carvao Vegetal Premium 4kg', description: 'Carvao de eucalipto selecionado, alta duracao e brasa uniforme para churrasco.', price: 29.90, category: 'Suprimentos', subcategory: 'Carvao', origin: 'Brasil', volume: '4kg', year: 0, image_url: '', stock: 40, active: true },
    { name: 'Carvao Vegetal 8kg Saco Grande', description: 'Saco grande de carvao vegetal de alta qualidade. Rendimento superior para churrascos longos.', price: 49.90, category: 'Suprimentos', subcategory: 'Carvao', origin: 'Brasil', volume: '8kg', year: 0, image_url: '', stock: 30, active: true },
    { name: 'Gelo Triturado 3kg', description: 'Gelo triturado ideal para baldes, caipirinhas e drinks refrescantes.', price: 10.90, category: 'Suprimentos', subcategory: 'Gelo', origin: 'Brasil', volume: '3kg', year: 0, image_url: '', stock: 60, active: true },
    { name: 'Espeto Inox Laminado 75cm (6un)', description: 'Conjunto de 6 espetos em aco inox laminado para churrasco. Cabo em madeira.', price: 34.90, category: 'Suprimentos', subcategory: 'Acessorio', origin: 'Brasil', volume: '6 unidades', year: 0, image_url: '', stock: 15, active: true },
    { name: 'Acendedor de Carvao Eletrico', description: 'Acendedor eletrico para carvao sem necessidade de alcool. Rapido e seguro.', price: 59.90, category: 'Suprimentos', subcategory: 'Acessorio', origin: 'Brasil', volume: '1 unidade', year: 0, image_url: '', stock: 10, active: true },
  ];

  items.forEach(item => {
    data.products.push({ ...item, id: data.nextProductId++, created_at: new Date().toISOString() });
  });
}
