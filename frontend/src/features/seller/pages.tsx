import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { PriceTag } from '../../components/PriceTag';
import { StatusChip } from '../../components/StatusChip';
import { useLanguage } from '../../i18n/LanguageContext';
import { getSellerStats } from '../orders/api';
import type { SellerStats } from '../orders/types';

export function SellerDashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getSellerStats()
      .then((result) => {
        if (!active) return;
        setStats(result);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-primary">
          {t('seller.dashboard.title')}
        </h1>
        <Link
          to="/sell/listings"
          className="inline-flex min-h-12 items-center text-sm font-semibold text-primary underline"
        >
          {t('seller.dashboard.listings')}
        </Link>
      </div>

      {loading ? <p className="py-10 text-center text-muted">{t('common.loading')}</p> : null}

      {error ? (
        <Card>
          <p className="text-danger">{t('seller.dashboard.error')}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => {
              setLoading(true);
              setReloadKey((key) => key + 1);
            }}
          >
            {t('common.retry')}
          </Button>
        </Card>
      ) : null}

      {stats ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <p className="text-xs uppercase tracking-wide text-muted">
                {t('seller.dashboard.totalOrders')}
              </p>
              <p className="font-display text-2xl font-bold text-ink">{stats.totalOrders}</p>
            </Card>
            <Card>
              <p className="text-xs uppercase tracking-wide text-muted">
                {t('seller.dashboard.active')}
              </p>
              <p className="font-display text-2xl font-bold text-primary">{stats.activeOrders}</p>
            </Card>
            <Card>
              <p className="text-xs uppercase tracking-wide text-muted">
                {t('seller.dashboard.pending')}
              </p>
              <p className="font-display text-2xl font-bold text-[#8a5f00]">
                {stats.pendingOrders}
              </p>
            </Card>
            <Card>
              <p className="text-xs uppercase tracking-wide text-muted">
                {t('seller.dashboard.revenue')}
              </p>
              <PriceTag amount={stats.revenueFcfa} />
            </Card>
          </div>

          <h2 className="mt-2 font-display text-lg font-bold text-ink">
            {t('seller.dashboard.recent')}
          </h2>

          {stats.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-muted">{t('seller.dashboard.empty')}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {stats.recentOrders.map((order) => (
                <li key={order.id}>
                  <Card className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{order.productName}</p>
                      <p className="text-xs text-muted">#{order.id.slice(0, 8).toUpperCase()}</p>
                      <PriceTag amount={order.totalFcfa} />
                    </div>
                    <StatusChip status={order.status} />
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </section>
  );
}
