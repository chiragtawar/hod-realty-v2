export function normalizeIndianPhone(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string | undefined | null, message: string): string {
  const normalized = normalizeIndianPhone(phone);
  const encoded = encodeURIComponent(message);
  return normalized ? `https://wa.me/${normalized}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildSmsUrl(phone: string | undefined | null, message: string): string {
  const clean = (phone || '').replace(/[^\d+]/g, '');
  return `sms:${clean}?body=${encodeURIComponent(message)}`;
}

export function buildRentReminderMessage(params: {
  tenantName: string;
  propertyName: string;
  roomNumber: string;
  outstandingAmount: number;
  dueDate?: string;
  appUrl?: string;
}): string {
  const baseUrl = params.appUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const duePart = params.dueDate ? ` (due on ${params.dueDate})` : '';
  return [
    `Hello ${params.tenantName},`,
    `This is a reminder for your pending rent/dues of ₹${params.outstandingAmount.toLocaleString('en-IN')} for Room ${params.roomNumber} at ${params.propertyName}${duePart}.`,
    `View details: ${baseUrl}/tenant/dues`,
    `Thank you, ${params.propertyName}`,
  ].join('\n\n');
}
