export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').substring(0, 11);
  if (digits.length > 10) {
    return `(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7)}`;
  } else if (digits.length > 6) {
    return `(${digits.substring(0, 2)}) ${digits.substring(2, 6)}-${digits.substring(6)}`;
  } else if (digits.length > 2) {
    return `(${digits.substring(0, 2)}) ${digits.substring(2)}`;
  }
  return digits;
}

export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'Z');
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
