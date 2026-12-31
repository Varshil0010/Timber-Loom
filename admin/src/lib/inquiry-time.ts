import type { InquiryStatus } from '@/lib/inquiry-statuses';

export function formatInquiryDuration(seconds: number) {
  const totalMinutes = Math.max(0, Math.floor(seconds / 60));
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return hours ? `${days}d ${hours}h` : `${days}d`;
  }
  if (totalHours) return `${totalHours}h ${totalMinutes % 60}m`;
  return `${totalMinutes}m`;
}

export function getInquiryResponseLabel(createdAt: Date | string, firstContactedAt: Date | string | null, status: InquiryStatus, now = Date.now()) {
  const created = new Date(createdAt).getTime();
  if (firstContactedAt) return `Replied in ${formatInquiryDuration((new Date(firstContactedAt).getTime() - created) / 1000)}`;
  if (status !== 'New') return '—';
  const remaining = created + 4 * 60 * 60 * 1000 - now;
  return remaining >= 0 ? `Due in ${formatInquiryDuration(remaining / 1000)}` : 'Overdue';
}
