/**
 * Avis clients réels repris de la fiche Google Maps de Gari.km (note 5.0, 9 avis).
 * Les citations sont conservées verbatim, dans leur langue d'origine.
 */
export interface CustomerReview {
  author: string;
  /** Libellé d'auteur tel qu'affiché sur Google Maps. */
  authorMeta: string;
  quote: string;
}

export const GOOGLE_RATING = 5.0;
export const GOOGLE_REVIEW_COUNT = 9;

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    author: 'Mohamed Dany',
    authorMeta: 'Local Guide · 11 reviews · 10 photos',
    quote:
      'Service au top ! À notre arrivée, l’équipe a tout de suite été aux petits soins : surclassés sur un gros 4x4 pour plus de confort avec les enfants, sièges bébés offerts. Merci pour ce geste et pour votre accueil chaleureux !',
  },
  {
    author: 'Thana Maecha',
    authorMeta: '1 review',
    quote:
      'Very professional, friendly service and clean cars. Highly recommend Gari for a smooth and easy rental experience !',
  },
  {
    author: 'Kimberly Jason',
    authorMeta: '1 review',
    quote: 'Best car rental in Comoros! Gari.km gave me a good car at a fair price. I’ll be back.',
  },
];
