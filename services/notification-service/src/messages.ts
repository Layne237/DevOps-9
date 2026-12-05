import { Language } from './notification.repository';

export interface Message {
  title: string;
  body: string;
}

const STATUS_LABELS: Record<string, Record<Language, string>> = {
  accepted: { EN: 'accepted by the seller', FR: 'acceptée par le vendeur' },
  rejected: { EN: 'declined by the seller', FR: 'refusée par le vendeur' },
  shipped: { EN: 'on its way', FR: 'en cours de livraison' },
  delivered: { EN: 'delivered', FR: 'livrée' },
  cancelled: { EN: 'cancelled', FR: 'annulée' },
};

const fcfa = (n: number): string =>
  `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ')} FCFA`;

export function welcome(lang: Language): Message {
  return lang === 'EN'
    ? { title: 'Welcome to AgroLink', body: 'Welcome to AgroLink! Your account is ready.' }
    : { title: 'Bienvenue sur AgroLink', body: 'Bienvenue sur AgroLink ! Votre compte est prêt.' };
}

export function orderNew(
  lang: Language,
  p: { productName?: string; quantity: number; totalFcfa: number },
): Message {
  const what = p.productName ? `${p.quantity} x ${p.productName}` : `${p.quantity} item(s)`;
  return lang === 'EN'
    ? {
        title: 'New order',
        body: `New order: ${what}, total ${fcfa(p.totalFcfa)}. Open AgroLink to answer.`,
      }
    : {
        title: 'Nouvelle commande',
        body: `Nouvelle commande : ${what}, total ${fcfa(p.totalFcfa)}. Ouvrez AgroLink pour répondre.`,
      };
}

export function orderStatus(lang: Language, status: string): Message {
  const label = STATUS_LABELS[status.toLowerCase()]?.[lang] ?? status;
  return lang === 'EN'
    ? { title: 'Order update', body: `Your order is ${label}.` }
    : { title: 'Mise à jour de commande', body: `Votre commande est ${label}.` };
}

export function reviewReceived(lang: Language, stars: number): Message {
  return lang === 'EN'
    ? { title: 'New review', body: `A buyer rated you ${stars}/5.` }
    : { title: 'Nouvel avis', body: `Un acheteur vous a noté ${stars}/5.` };
}
