import type { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Button } from './Button';
import { BottomNav } from './BottomNav';
import { PriceTag, formatFcfa } from './PriceTag';
import { StatusChip } from './StatusChip';
import { LanguageProvider } from '../i18n/LanguageContext';

function renderWithLanguage(ui: ReactElement, language: 'en' | 'fr' = 'en') {
  return render(<LanguageProvider initialLanguage={language}>{ui}</LanguageProvider>);
}

describe('formatFcfa', () => {
  it('groups thousands with spaces', () => {
    expect(formatFcfa(12500)).toBe('12 500');
    expect(formatFcfa(1234567)).toBe('1 234 567');
    expect(formatFcfa(0)).toBe('0');
  });
});

describe('PriceTag', () => {
  it('renders the amount, currency and unit', () => {
    renderWithLanguage(<PriceTag amount={12500} unit="bag" />);
    expect(screen.getByText('12 500')).toBeInTheDocument();
    expect(screen.getByText('FCFA')).toBeInTheDocument();
    expect(screen.getByText('/ bag')).toBeInTheDocument();
  });
});

describe('StatusChip', () => {
  it('renders the English label', () => {
    renderWithLanguage(<StatusChip status="IN_TRANSIT" />);
    expect(screen.getByText('In transit')).toBeInTheDocument();
  });

  it('renders the French label', () => {
    renderWithLanguage(<StatusChip status="DELIVERED" />, 'fr');
    expect(screen.getByText('Livrée')).toBeInTheDocument();
  });
});

describe('Button', () => {
  it('calls onClick when pressed', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Pay</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Pay' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('BottomNav', () => {
  it('marks the current route as the active link', () => {
    renderWithLanguage(
      <MemoryRouter initialEntries={['/orders']}>
        <BottomNav />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Orders' });
    expect(link.className).toContain('text-primary');
  });
});
