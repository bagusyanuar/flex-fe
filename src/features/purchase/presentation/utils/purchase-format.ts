import type { BadgeVariant } from 'dystopia-linear-lib/components/badge';
import type {
	PurchasePaymentMethod,
	PurchasePaymentStatus,
	PurchaseStatus
} from '../../domain/purchase.entity';

const idrFormatter = new Intl.NumberFormat('id-ID', {
	style: 'currency',
	currency: 'IDR',
	maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
	day: '2-digit',
	month: 'short',
	year: 'numeric'
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
	day: '2-digit',
	month: 'short',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit'
});

export function formatIdr(amount: number): string {
	return idrFormatter.format(amount);
}

export function formatDateId(dateValue: string | Date | null | undefined): string {
	if (!dateValue) return '—';
	const parsed = typeof dateValue === 'string' ? new Date(`${dateValue}T00:00:00`) : dateValue;
	if (Number.isNaN(parsed.getTime())) return String(dateValue);
	return dateFormatter.format(parsed);
}

export function formatDateTimeId(dateValue: Date | null | undefined): string {
	if (!dateValue || Number.isNaN(dateValue.getTime())) return '—';
	return dateTimeFormatter.format(dateValue);
}

export function getTodayIsoDate(): string {
	const now = new Date();
	const yyyy = now.getFullYear();
	const mm = String(now.getMonth() + 1).padStart(2, '0');
	const dd = String(now.getDate()).padStart(2, '0');
	return `${yyyy}-${mm}-${dd}`;
}

export const PURCHASE_STATUS_META: Record<
	PurchaseStatus,
	{ label: string; variant: BadgeVariant }
> = {
	DRAFT: { label: 'Draft', variant: 'secondary' },
	CONFIRMED: { label: 'Dikonfirmasi', variant: 'info' },
	CANCELLED: { label: 'Dibatalkan', variant: 'danger' }
};

export const PURCHASE_PAYMENT_STATUS_META: Record<
	PurchasePaymentStatus,
	{ label: string; variant: BadgeVariant }
> = {
	UNPAID: { label: 'Belum Bayar', variant: 'danger' },
	PARTIAL: { label: 'Sebagian', variant: 'warning' },
	PAID: { label: 'Lunas', variant: 'success' }
};

export const PURCHASE_PAYMENT_METHOD_LABELS: Record<PurchasePaymentMethod, string> = {
	CASH: 'Tunai (Cash)',
	TRANSFER: 'Transfer Bank',
	GIRO: 'Giro / Cek',
	OTHER: 'Lainnya'
};
