import { pesosToCentavos } from '@alaksan/shared'

export type Category = 'Whisky' | 'Gin' | 'Rum' | 'Wine' | 'Beer' | 'Tequila'

export interface Product {
  id: string
  name: string
  house: string
  category: Category
  image: string
  /** What the buyer pays, commission included. */
  priceCentavos: number
  compareAtCentavos: number
  sold: number
  rating: number
  volume: string
  abv: string
  stores: number
  /** Shown on the card and in the swipe deck. */
  note: string
  badge?: string
}

/**
 * House sample inventory for the storefront. Prices are final buyer prices in
 * centavos; the API replaces this list once listings exist.
 */
export const products: Product[] = [
  {
    id: 'whisky-12',
    name: 'Highland Reserve 12 Year',
    house: 'ALAKsan House',
    category: 'Whisky',
    image: '/products/whisky.jpg',
    priceCentavos: pesosToCentavos(1899),
    compareAtCentavos: pesosToCentavos(2290),
    sold: 1240,
    rating: 4.9,
    volume: '750 ml',
    abv: '40% ABV',
    stores: 1,
    note: 'Single malt, honeyed oak, a long warm finish. The bottle people ask for by name.',
    badge: 'Best seller',
  },
  {
    id: 'gin-london',
    name: 'Manila Dry Gin',
    house: 'Sampaguita Distillery',
    category: 'Gin',
    image: '/products/gin.jpg',
    priceCentavos: pesosToCentavos(1120),
    compareAtCentavos: pesosToCentavos(1350),
    sold: 860,
    rating: 4.7,
    volume: '700 ml',
    abv: '43% ABV',
    stores: 2,
    note: 'Juniper, calamansi peel and a little black pepper. Built for gin and tonic.',
    badge: '17% off',
  },
  {
    id: 'rum-dark',
    name: 'Negros Dark Rum',
    house: 'Bacolod Barrel Co.',
    category: 'Rum',
    image: '/products/rum.jpg',
    priceCentavos: pesosToCentavos(980),
    compareAtCentavos: pesosToCentavos(1180),
    sold: 410,
    rating: 4.6,
    volume: '700 ml',
    abv: '38% ABV',
    stores: 1,
    note: 'Molasses, banana and vanilla aged in ex-bourbon casks. Good neat, better in a highball.',
  },
  {
    id: 'wine-tempranillo',
    name: 'Ribera Tempranillo 2021',
    house: 'Casa Verde',
    category: 'Wine',
    image: '/products/wine.jpg',
    priceCentavos: pesosToCentavos(1450),
    compareAtCentavos: pesosToCentavos(1699),
    sold: 320,
    rating: 4.5,
    volume: '750 ml',
    abv: '13.5% ABV',
    stores: 1,
    note: 'Dark cherry and tobacco, soft tannins. Opens up after ten minutes in the glass.',
    badge: 'New arrival',
  },
  {
    id: 'beer-six',
    name: 'Gold Label Pilsen, 6 pack',
    house: 'ALAKsan House',
    category: 'Beer',
    image: '/products/beer.jpg',
    priceCentavos: pesosToCentavos(420),
    compareAtCentavos: pesosToCentavos(499),
    sold: 3180,
    rating: 4.8,
    volume: '6 × 330 ml',
    abv: '5% ABV',
    stores: 1,
    note: 'Crisp, cold and dry. The default for a table that keeps going.',
    badge: 'Sulit',
  },
  {
    id: 'tequila-blanco',
    name: 'Agave Blanco Tequila',
    house: 'Casa Verde',
    category: 'Tequila',
    image: '/products/tequila.jpg',
    priceCentavos: pesosToCentavos(2150),
    compareAtCentavos: pesosToCentavos(2450),
    sold: 190,
    rating: 4.6,
    volume: '700 ml',
    abv: '40% ABV',
    stores: 1,
    note: 'Fresh agave, white pepper, a clean mineral finish. For margaritas and slow sipping.',
  },
  {
    id: 'whisky-blend',
    name: 'Barrel Blend No. 7',
    house: 'Sampaguita Distillery',
    category: 'Whisky',
    image: '/products/whisky.jpg',
    priceCentavos: pesosToCentavos(1240),
    compareAtCentavos: pesosToCentavos(1490),
    sold: 640,
    rating: 4.4,
    volume: '700 ml',
    abv: '40% ABV',
    stores: 2,
    note: 'A softer blend for mixing: caramel, toasted grain, a short finish.',
    badge: '16% off',
  },
  {
    id: 'gin-premium',
    name: 'Island Botanicals Gin',
    house: 'Bacolod Barrel Co.',
    category: 'Gin',
    image: '/products/gin.jpg',
    priceCentavos: pesosToCentavos(1680),
    compareAtCentavos: pesosToCentavos(1980),
    sold: 275,
    rating: 4.8,
    volume: '700 ml',
    abv: '45% ABV',
    stores: 1,
    note: 'Dalandan, lemongrass and sea salt. Distilled in small batches, numbered by hand.',
    badge: 'Small batch',
  },
]

export const categories: Category[] = ['Whisky', 'Gin', 'Rum', 'Wine', 'Beer', 'Tequila']

/** Six cards for the swipe deck, in the order the shelf suggests them. */
export const swipeDeck = products.slice(0, 6)
