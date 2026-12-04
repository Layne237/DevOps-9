import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { PriceTag } from '../../components/PriceTag';
import { StatusChip, type OrderStatus } from '../../components/StatusChip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ApiError, createOrder, getOrder, getProduct, listOrders, updateOrderStatus } from './api';
import { RatingSheet } from './RatingSheet';
import type { FulfillmentMethod, Order, ProductSummary } from './types';

const ACTIVE_STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'IN_TRANSIT'];

function formatDate(value: string, language: 'en' | 'fr'): string {
  return new Date(value).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function Loading() {
  const { t } = useLanguage();
  return <p className="py-10 text-center text-muted">{t('common.loading')}</p>;
}

export function PlaceOrderPage() {
  const { productId = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const stateProduct = (location.state as { product?: ProductSummary } | null)?.product;

  const [product, setProduct] = useState<ProductSummary | undefined>(stateProduct);
  const [loading, setLoading] = useState(!stateProduct);
  const [quantity, setQuantity] = useState(1);
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('PICKUP');
  const [pickupTown, setPickupTown] = useState(stateProduct?.town ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stateProduct || !productId) return;
    let active = true;
    getProduct(productId)
      .then((found) => {
        if (active) setProduct(found);
      })
      .catch(() => {
        if (active) setProduct(undefined);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, stateProduct]);

  if (loading) return <Loading />;

  if (!product) {
    return (
      <Card className="mt-6">
        <p className="text-muted">{t('orders.place.missingProduct')}</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-primary underline">
          {t('nav.market')}
        </Link>
      </Card>
    );
  }

  const totalFcfa = product.priceFcfa * quantity;

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!product) return;
    setSubmitting(true);
    setError(null);
    try {
      const order = await createOrder({
        productId: product.id,
        sellerId: product.sellerId,
        productName: product.crop,
        unit: product.unit,
        quantity,
        unitPriceFcfa: product.priceFcfa,
        fulfillment,
        ...(fulfillment === 'PICKUP' ? { pickupTown } : { deliveryAddress, deliveryPhone }),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      navigate(`/orders/${order.id}/confirmation`, { state: { order } });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('orders.action.error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-bold text-primary">{t('orders.place.title')}</h1>

      <Card className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{product.crop}</p>
          {product.town ? <p className="text-sm text-muted">{product.town}</p> : null}
        </div>
        <PriceTag amount={product.priceFcfa} unit={product.unit} />
      </Card>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Card>
          <span className="text-sm font-semibold text-muted">{t('orders.place.quantity')}</span>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="h-12 w-12 rounded-full border border-line text-xl font-bold text-primary"
            >
              −
            </button>
            <input
              aria-label={t('orders.place.quantity')}
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              className="h-12 w-20 rounded-xl border border-line bg-surface text-center text-lg font-semibold"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((value) => value + 1)}
              className="h-12 w-12 rounded-full border border-line text-xl font-bold text-primary"
            >
              +
            </button>
            <span className="ml-auto text-right">
              <span className="block text-xs uppercase text-muted">{t('orders.place.total')}</span>
              <PriceTag amount={totalFcfa} unit={product.unit} />
            </span>
          </div>
        </Card>

        <Card>
          <span className="text-sm font-semibold text-muted">{t('orders.place.fulfillment')}</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(['PICKUP', 'DELIVERY'] as const).map((option) => (
              <label
                key={option}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-semibold ${
                  fulfillment === option
                    ? 'border-primary bg-primary-soft text-primary-dark'
                    : 'border-line text-muted'
                }`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  value={option}
                  checked={fulfillment === option}
                  onChange={() => setFulfillment(option)}
                  className="sr-only"
                />
                {option === 'PICKUP' ? t('orders.place.pickup') : t('orders.place.delivery')}
              </label>
            ))}
          </div>

          {fulfillment === 'PICKUP' ? (
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-muted">
                {t('orders.place.pickupTown')}
              </span>
              <input
                required
                value={pickupTown}
                onChange={(event) => setPickupTown(event.target.value)}
                className="mt-1 h-12 w-full rounded-xl border border-line bg-surface px-3"
              />
            </label>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              <label className="block">
                <span className="text-sm font-semibold text-muted">
                  {t('orders.place.address')}
                </span>
                <input
                  required
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  className="mt-1 h-12 w-full rounded-xl border border-line bg-surface px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-muted">{t('orders.place.phone')}</span>
                <input
                  required
                  type="tel"
                  pattern="\+237[0-9]{9}"
                  placeholder="+2376XXXXXXXX"
                  value={deliveryPhone}
                  onChange={(event) => setDeliveryPhone(event.target.value)}
                  className="mt-1 h-12 w-full rounded-xl border border-line bg-surface px-3"
                />
              </label>
            </div>
          )}

          <label className="mt-4 block">
            <span className="text-sm font-semibold text-muted">{t('orders.place.note')}</span>
            <textarea
              rows={2}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface p-3"
            />
          </label>
        </Card>

        {error ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}

        <Button type="submit" fullWidth disabled={submitting}>
          {t('orders.place.submit')}
        </Button>
      </form>
    </section>
  );
}

export function OrderConfirmationPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { t } = useLanguage();
  const stateOrder = (location.state as { order?: Order } | null)?.order;

  const [order, setOrder] = useState<Order | undefined>(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (stateOrder || !id) return;
    let active = true;
    getOrder(id)
      .then((found) => {
        if (active) setOrder(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, stateOrder]);

  if (loading) return <Loading />;

  return (
    <section className="mt-6 flex flex-col items-center gap-4 text-center">
      <span className="material-symbols-outlined text-6xl text-success" aria-hidden="true">
        check_circle
      </span>
      <h1 className="font-display text-2xl font-bold text-primary">{t('orders.confirm.title')}</h1>
      <p className="text-muted">{t('orders.confirm.body')}</p>

      {order ? (
        <Card className="w-full">
          <p className="text-xs uppercase tracking-wide text-muted">{t('orders.confirm.number')}</p>
          <p className="font-display text-lg font-bold text-ink">
            #{order.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="mt-1 text-sm text-muted">{order.productName}</p>
          <div className="mt-2 flex justify-center">
            <PriceTag amount={order.totalFcfa} unit={order.unit} />
          </div>
        </Card>
      ) : null}

      <Link
        to="/orders"
        className="mt-2 inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-white"
      >
        {t('orders.confirm.viewOrders')}
      </Link>
    </section>
  );
}

export function MyOrdersPage() {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [ratingOrder, setRatingOrder] = useState<Order | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    listOrders({ limit: 100 })
      .then((page) => {
        if (!active) return;
        setOrders(page.items);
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

  async function changeStatus(order: Order, status: OrderStatus): Promise<void> {
    setBusyId(order.id);
    setActionError(null);
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setActionError(
        err instanceof ApiError && err.status === 403
          ? t('orders.action.error')
          : err instanceof Error
            ? err.message
            : t('orders.action.error'),
      );
    } finally {
      setBusyId(null);
    }
  }

  const visible = orders.filter((order) =>
    tab === 'active'
      ? ACTIVE_STATUSES.includes(order.status)
      : !ACTIVE_STATUSES.includes(order.status),
  );

  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-bold text-primary">{t('orders.list.title')}</h1>

      <div role="tablist" aria-label={t('orders.list.title')} className="flex gap-2">
        {(['active', 'history'] as const).map((value) => (
          <button
            key={value}
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`min-h-12 flex-1 rounded-full px-4 text-sm font-semibold ${
              tab === value ? 'bg-primary text-white' : 'bg-surface-container text-muted'
            }`}
          >
            {value === 'active' ? t('orders.list.active') : t('orders.list.history')}
          </button>
        ))}
      </div>

      {loading ? <Loading /> : null}

      {!loading && error ? (
        <Card>
          <p className="text-danger">{t('orders.list.loadError')}</p>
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

      {!loading && actionError ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {actionError}
        </p>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <p className="py-8 text-center text-muted">{t('orders.list.empty')}</p>
      ) : null}

      {!loading &&
        visible.map((order) => (
          <Card key={order.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-ink">{order.productName}</p>
                <p className="text-xs text-muted">
                  #{order.id.slice(0, 8).toUpperCase()} · {formatDate(order.createdAt, language)}
                </p>
                <p className="text-xs text-muted">
                  {t('orders.list.quantity')}: {order.quantity} {order.unit}
                </p>
              </div>
              <StatusChip status={order.status} />
            </div>

            <div className="flex items-center justify-between gap-2">
              <PriceTag amount={order.totalFcfa} unit={order.unit} />
              <div className="flex flex-wrap justify-end gap-2">
                {order.status === 'PENDING' ? (
                  <>
                    <Button
                      variant="secondary"
                      disabled={busyId === order.id}
                      onClick={() => void changeStatus(order, 'CONFIRMED')}
                    >
                      {t('orders.list.confirm')}
                    </Button>
                    <Button
                      variant="danger"
                      disabled={busyId === order.id}
                      onClick={() => void changeStatus(order, 'CANCELLED')}
                    >
                      {t('orders.list.cancel')}
                    </Button>
                  </>
                ) : null}
                {order.status === 'CONFIRMED' ? (
                  <>
                    <Button
                      variant="secondary"
                      disabled={busyId === order.id}
                      onClick={() => void changeStatus(order, 'IN_TRANSIT')}
                    >
                      {t('orders.list.transit')}
                    </Button>
                    <Button
                      variant="danger"
                      disabled={busyId === order.id}
                      onClick={() => void changeStatus(order, 'CANCELLED')}
                    >
                      {t('orders.list.cancel')}
                    </Button>
                  </>
                ) : null}
                {order.status === 'IN_TRANSIT' ? (
                  <Button
                    variant="secondary"
                    disabled={busyId === order.id}
                    onClick={() => void changeStatus(order, 'DELIVERED')}
                  >
                    {t('orders.list.deliver')}
                  </Button>
                ) : null}
                {order.status === 'DELIVERED' ? (
                  <Button variant="secondary" onClick={() => setRatingOrder(order)}>
                    {t('orders.list.rate')}
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>
        ))}

      {ratingOrder ? (
        <RatingSheet orderId={ratingOrder.id} onClose={() => setRatingOrder(null)} />
      ) : null}
    </section>
  );
}
