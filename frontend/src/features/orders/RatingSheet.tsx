import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { useLanguage } from '../../i18n/LanguageContext';
import { submitRating } from './api';

type Props = {
  orderId: string;
  onClose: () => void;
  onSubmit?: (stars: number, comment?: string) => Promise<unknown>;
  onSubmitted?: () => void;
};

export function RatingSheet({ orderId, onClose, onSubmit, onSubmitted }: Props) {
  const { t } = useLanguage();
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setStatus('sending');
    try {
      const submit =
        onSubmit ?? ((value: number, text?: string) => submitRating(orderId, value, text));
      await submit(stars, comment.trim() || undefined);
      setStatus('done');
      onSubmitted?.();
    } catch {
      setStatus('error');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('orders.rating.title')}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <form
        className="w-full max-w-md rounded-t-2xl bg-surface p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-primary">
            {t('orders.rating.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-12 w-12 items-center justify-center rounded-full text-muted hover:bg-surface-container"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {status === 'done' ? (
          <p className="py-6 text-center font-semibold text-success">{t('orders.rating.done')}</p>
        ) : (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-muted">
                {t('orders.rating.stars')}
              </legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} / 5`}
                    aria-pressed={stars === value}
                    onClick={() => setStars(value)}
                    className={`min-h-12 min-w-12 text-3xl ${
                      value <= stars ? 'text-accent' : 'text-line'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-2 block text-sm font-semibold text-muted" htmlFor="rating-comment">
              {t('orders.rating.comment')}
            </label>
            <textarea
              id="rating-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={3}
              maxLength={500}
              className="mt-1 w-full rounded-xl border border-line bg-surface p-3 text-ink outline-none focus:border-primary"
            />

            {status === 'error' ? (
              <p role="alert" className="mt-2 text-sm font-semibold text-danger">
                {t('orders.rating.error')}
              </p>
            ) : null}

            <Button type="submit" fullWidth className="mt-4" disabled={status === 'sending'}>
              {t('orders.rating.submit')}
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
