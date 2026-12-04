import type { HTMLAttributes, ReactNode } from 'react';

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  padded?: boolean;
};

/** Surface card used by the marketplace, orders and seller dashboard screens. */
export function Card({ children, padded = true, className = '', ...props }: Props) {
  return (
    <div
      className={[
        'rounded-xl border border-line bg-surface shadow-sm',
        padded ? 'p-4' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
