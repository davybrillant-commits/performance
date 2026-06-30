export function formatMonthLabel(monthStr: string): string {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' });
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('');
}

export function formatDateFR(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR');
}
