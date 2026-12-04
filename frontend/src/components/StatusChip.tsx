import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

/** Canonical order statuses (must match order-service Prisma enum and events.md). */
export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'IN_TRANSIT',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const styles: Record<OrderStatus, string> = {
  PENDING: 'bg-accent-soft text-[#8a5f00]',
  CONFIRMED: 'bg-primary-soft text-primary-dark',
  IN_TRANSIT: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  DELIVERED: 'bg-primary-soft text-success',
  CANCELLED: 'bg-error-container text-on-error-container',
};

type Props = {
  status: OrderStatus;
  className?: string;
};

/** Compact status badge shared by the order and seller screens (DESIGN.md section 6). */
export function StatusChip({ status, className = '' }: Props) {
  const { t } = useLanguage();
  return (
    <span
      data-status={status}
      className={[
        'inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-semibold uppercase tracking-wide',
        styles[status],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {t(`status.${status}` as TranslationKey)}
    </span>
  );
}
