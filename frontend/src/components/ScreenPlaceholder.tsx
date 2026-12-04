type Props = {
  title: string;
  owner: 'SONG' | 'ATANGA' | 'KEGNE' | 'HERMINE';
  stitch: string;
  requirements: string;
};

/**
 * Temporary page used until the real screen is built.
 * Reference design: docs/design/stitch/<stitch>/screen.png and code.html
 */
export function ScreenPlaceholder({ title, owner, stitch, requirements }: Props) {
  return (
    <section className="mx-auto max-w-md p-4">
      <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-primary">{title}</h1>
        <p className="mt-2 text-muted">To build — owner: {owner}</p>
        <p className="mt-1 text-sm text-muted">Requirements: {requirements}</p>
        <p className="mt-1 text-sm text-muted">
          Design: <code>docs/design/stitch/{stitch}</code>
        </p>
      </div>
    </section>
  );
}
