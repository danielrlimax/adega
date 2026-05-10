// Origin CEP: 13484-433 (Limeira, SP)
const _ORIGIN_CEP = '13484433'; // eslint-disable-line
void _ORIGIN_CEP;

// Known approximate coordinates for regions based on CEP prefix
// This is a simplified distance estimation
const CEP_REGIONS: Record<string, { lat: number; lon: number; name: string }> = {
  '01': { lat: -23.5505, lon: -46.6333, name: 'São Paulo' },
  '02': { lat: -23.4900, lon: -46.6300, name: 'São Paulo' },
  '03': { lat: -23.5600, lon: -46.5800, name: 'São Paulo' },
  '04': { lat: -23.6100, lon: -46.6400, name: 'São Paulo' },
  '05': { lat: -23.5300, lon: -46.7100, name: 'São Paulo' },
  '06': { lat: -23.5300, lon: -46.7900, name: 'Osasco' },
  '07': { lat: -23.4600, lon: -46.5300, name: 'Guarulhos' },
  '08': { lat: -23.5100, lon: -46.4700, name: 'São Paulo Leste' },
  '09': { lat: -23.6500, lon: -46.5300, name: 'ABC' },
  '10': { lat: -23.5200, lon: -46.4200, name: 'Mogi das Cruzes' },
  '11': { lat: -23.9600, lon: -46.3300, name: 'Santos' },
  '12': { lat: -23.1900, lon: -45.8800, name: 'São José dos Campos' },
  '13': { lat: -22.9000, lon: -47.0600, name: 'Campinas' },
  '134': { lat: -22.5700, lon: -47.3700, name: 'Limeira' },
  '1348': { lat: -22.5600, lon: -47.4000, name: 'Limeira Centro' },
  '14': { lat: -21.1700, lon: -47.8100, name: 'Ribeirão Preto' },
  '15': { lat: -20.8100, lon: -49.3800, name: 'São José do Rio Preto' },
  '16': { lat: -21.7500, lon: -50.0500, name: 'Marília' },
  '17': { lat: -22.3100, lon: -49.0700, name: 'Bauru' },
  '18': { lat: -23.5000, lon: -47.4600, name: 'Sorocaba' },
  '19': { lat: -22.1200, lon: -51.3900, name: 'Presidente Prudente' },
  '20': { lat: -22.9068, lon: -43.1729, name: 'Rio de Janeiro' },
  '21': { lat: -22.8800, lon: -43.2500, name: 'Rio de Janeiro' },
  '22': { lat: -22.9500, lon: -43.1900, name: 'Rio de Janeiro' },
  '23': { lat: -22.9200, lon: -43.4000, name: 'Rio de Janeiro Oeste' },
  '24': { lat: -22.8900, lon: -43.1000, name: 'Niterói' },
  '25': { lat: -22.5100, lon: -43.2100, name: 'Petrópolis' },
  '26': { lat: -22.7600, lon: -43.4500, name: 'Nova Iguaçu' },
  '27': { lat: -22.5000, lon: -44.1000, name: 'Volta Redonda' },
  '28': { lat: -22.2300, lon: -41.8800, name: 'Campos' },
  '29': { lat: -20.3200, lon: -40.3400, name: 'Vitória' },
  '30': { lat: -19.9200, lon: -43.9400, name: 'Belo Horizonte' },
  '31': { lat: -19.9000, lon: -43.9200, name: 'Belo Horizonte' },
  '32': { lat: -19.9700, lon: -44.0500, name: 'Contagem' },
  '33': { lat: -19.9300, lon: -43.8500, name: 'BH Região' },
  '35': { lat: -19.4600, lon: -44.2500, name: 'Sete Lagoas' },
  '36': { lat: -21.7600, lon: -43.3500, name: 'Juiz de Fora' },
  '37': { lat: -22.2500, lon: -45.7100, name: 'Itajubá' },
  '38': { lat: -18.9200, lon: -48.2800, name: 'Uberlândia' },
  '39': { lat: -16.7200, lon: -43.8600, name: 'Montes Claros' },
  '40': { lat: -12.9714, lon: -38.5124, name: 'Salvador' },
  '49': { lat: -10.9100, lon: -37.0700, name: 'Aracaju' },
  '50': { lat: -8.0476, lon: -34.8770, name: 'Recife' },
  '57': { lat: -9.6500, lon: -35.7400, name: 'Maceió' },
  '58': { lat: -7.1200, lon: -34.8400, name: 'João Pessoa' },
  '59': { lat: -5.7900, lon: -35.2100, name: 'Natal' },
  '60': { lat: -3.7172, lon: -38.5433, name: 'Fortaleza' },
  '64': { lat: -5.0900, lon: -42.8000, name: 'Teresina' },
  '65': { lat: -2.5300, lon: -44.2800, name: 'São Luís' },
  '66': { lat: -1.4500, lon: -48.5000, name: 'Belém' },
  '69': { lat: -3.1200, lon: -60.0200, name: 'Manaus' },
  '70': { lat: -15.7801, lon: -47.9292, name: 'Brasília' },
  '74': { lat: -16.6800, lon: -49.2500, name: 'Goiânia' },
  '76': { lat: -8.7600, lon: -63.9000, name: 'Porto Velho' },
  '77': { lat: -10.1800, lon: -48.3300, name: 'Palmas' },
  '78': { lat: -15.6000, lon: -56.0900, name: 'Cuiabá' },
  '79': { lat: -20.4700, lon: -54.6100, name: 'Campo Grande' },
  '80': { lat: -25.4290, lon: -49.2710, name: 'Curitiba' },
  '81': { lat: -25.4500, lon: -49.2800, name: 'Curitiba' },
  '82': { lat: -25.4000, lon: -49.2600, name: 'Curitiba' },
  '83': { lat: -25.5100, lon: -49.2000, name: 'São José dos Pinhais' },
  '84': { lat: -25.0900, lon: -50.1600, name: 'Ponta Grossa' },
  '85': { lat: -24.9600, lon: -53.4500, name: 'Cascavel' },
  '86': { lat: -23.3100, lon: -51.1700, name: 'Londrina' },
  '87': { lat: -23.4200, lon: -51.9300, name: 'Maringá' },
  '88': { lat: -27.5954, lon: -48.5480, name: 'Florianópolis' },
  '89': { lat: -26.3000, lon: -48.8500, name: 'Joinville' },
  '90': { lat: -30.0346, lon: -51.2177, name: 'Porto Alegre' },
  '91': { lat: -30.0000, lon: -51.1800, name: 'Porto Alegre' },
  '92': { lat: -29.9100, lon: -51.0900, name: 'Canoas' },
  '93': { lat: -29.7900, lon: -51.1500, name: 'São Leopoldo' },
  '95': { lat: -29.1700, lon: -51.1800, name: 'Caxias do Sul' },
  '96': { lat: -31.7700, lon: -52.3400, name: 'Pelotas' },
  '97': { lat: -29.6900, lon: -53.8100, name: 'Santa Maria' },
};

// Limeira coordinates
const ORIGIN_LAT = -22.5646;
const ORIGIN_LON = -47.4013;

function getRegionCoords(cep: string): { lat: number; lon: number } | null {
  // Try from most specific to least
  const prefixes = [cep.substring(0, 4), cep.substring(0, 3), cep.substring(0, 2)];
  for (const prefix of prefixes) {
    if (CEP_REGIONS[prefix]) return CEP_REGIONS[prefix];
  }
  return null;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateShipping(cep: string): { cost: number; estimatedDays: number; distance: number } {
  const cleanCep = cep.replace(/\D/g, '');
  
  if (cleanCep.length !== 8) {
    return { cost: 0, estimatedDays: 0, distance: 0 };
  }

  // Same CEP area
  if (cleanCep.startsWith('1348')) {
    return { cost: 5.90, estimatedDays: 1, distance: 5 };
  }

  const coords = getRegionCoords(cleanCep);
  if (!coords) {
    // Default for unknown regions
    return { cost: 45.90, estimatedDays: 10, distance: 1000 };
  }

  const distance = haversineDistance(ORIGIN_LAT, ORIGIN_LON, coords.lat, coords.lon);
  
  let cost: number;
  let estimatedDays: number;

  if (distance < 20) {
    cost = 5.90;
    estimatedDays = 1;
  } else if (distance < 50) {
    cost = 9.90;
    estimatedDays = 1;
  } else if (distance < 100) {
    cost = 14.90;
    estimatedDays = 2;
  } else if (distance < 200) {
    cost = 19.90;
    estimatedDays = 3;
  } else if (distance < 500) {
    cost = 24.90;
    estimatedDays = 4;
  } else if (distance < 1000) {
    cost = 34.90;
    estimatedDays = 6;
  } else if (distance < 2000) {
    cost = 44.90;
    estimatedDays = 8;
  } else {
    cost = 59.90;
    estimatedDays = 12;
  }

  return { cost, estimatedDays, distance: Math.round(distance) };
}

export async function fetchAddress(cep: string) {
  const cleanCep = cep.replace(/\D/g, '');
  if (cleanCep.length !== 8) return null;
  
  try {
    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    const data = await response.json();
    if (data.erro) return null;
    return {
      logradouro: data.logradouro || '',
      bairro: data.bairro || '',
      localidade: data.localidade || '',
      uf: data.uf || '',
      cep: data.cep || '',
    };
  } catch {
    return null;
  }
}

export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, '').substring(0, 8);
  if (digits.length > 5) {
    return `${digits.substring(0, 5)}-${digits.substring(5)}`;
  }
  return digits;
}
