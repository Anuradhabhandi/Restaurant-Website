import { GalleryItem, MenuCategory, MenuItem, Testimonial } from '../types';

export const RESTAURANT_IMAGES = {
  hero: '/src/assets/images/hero_lumiere_dining_1797774006885.jpg',
  burrata: '/src/assets/images/dish_truffle_burrata_1797774007219.jpg',
  scallops: '/src/assets/images/dish_seared_scallops_1797774007749.jpg',
  tagliolini: '/src/assets/images/dish_truffle_tagliolini_1797774007949.jpg',
  interior: '/src/assets/images/interior_dining_room_1797774007332.jpg',
  chef: '/src/assets/images/chef_plating_kitchen_1797774008784.jpg',
} as const;

export const RESTAURANT_INFO = {
  name: 'LUMIÈRE',
  fullTitle: 'LUMIÈRE – Modern Dining & Kitchen',
  tagline: 'An Experience Beyond Dining.',
  addressLine1: '42 Lavelle Road, Shanthala Nagar',
  addressLine2: 'Bengaluru, Karnataka 560001, India',
  phone: '+91 80 4123 7890',
  email: 'concierge@lumieredining.in',
  ownerLabel: 'Chef Clara D’Souza',
  hours: [
    { days: 'Tuesday – Friday', lunch: '12:00 PM – 3:00 PM', dinner: '6:30 PM – 11:00 PM' },
    { days: 'Saturday – Sunday', lunch: '12:00 PM – 3:30 PM', dinner: '6:30 PM – 11:30 PM' },
    { days: 'Monday', lunch: 'Closed', dinner: 'Closed' },
  ],
  coordinates: {
    lat: 12.9716,
    lng: 77.5994,
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lavelle+Road+Bengaluru+560001',
    embedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=77.5940%2C12.9675%2C77.6050%2C12.9755&layer=mapnik&marker=12.9716%2C77.5994',
  },
};

export const MENU_CATEGORIES: MenuCategory[] = [
  'Starters',
  'Main Course',
  'Pasta',
  'Pizza',
  'Desserts',
  'Beverages',
];

export const IMAGE_KEY_MAP: Record<string, string> = {
  burrata: RESTAURANT_IMAGES.burrata,
  scallops: RESTAURANT_IMAGES.scallops,
  tagliolini: RESTAURANT_IMAGES.tagliolini,
  hero: RESTAURANT_IMAGES.hero,
  interior: RESTAURANT_IMAGES.interior,
  chef: RESTAURANT_IMAGES.chef,
};

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'starter-truffle-burrata',
    name: 'Black Truffle Burrata',
    description:
      'Hand-pulled artisanal burrata paired with glazed heirloom tomatoes, shaved Périgord black truffle, cold-pressed basil oil, and crisp sourdough tuile.',
    priceInr: 1450,
    category: 'Starters',
    isVegetarian: true,
    isSignature: true,
    available: true,
    imageKey: 'burrata',
    dietaryNote: 'Contains Dairy · Gluten',
    sortOrder: 1,
  },
  {
    id: 'starter-seared-scallops',
    name: 'Saffron Hokkaido Scallops',
    description:
      'Pan-seared sea scallops resting over Kashmiri saffron cauliflower velouté, toasted garlic crisps, lemon thyme oil, and delicate coastal micro herbs.',
    priceInr: 2350,
    category: 'Starters',
    isVegetarian: false,
    isSignature: true,
    available: true,
    imageKey: 'scallops',
    dietaryNote: 'Shellfish · Gluten Free',
    sortOrder: 2,
  },
  {
    id: 'starter-charred-artichoke',
    name: 'Wood-Charred Artichoke Velouté',
    description:
      'Silky Jerusalem artichoke and leek soup finished with smoked hazelnut crumble, white truffle cream, and warm sea-salted brioche.',
    priceInr: 980,
    category: 'Starters',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_artichoke',
    dietaryNote: 'Contains Nuts · Dairy',
    sortOrder: 3,
  },
  {
    id: 'starter-smoked-duck-tartlet',
    name: 'Spiced Fig & Duck Tartlet',
    description:
      'Slow-confit duck leg folded into cardamom-infused fig reduction inside a crisp buckwheat pastry shell, topped with pickled shallot.',
    priceInr: 1580,
    category: 'Starters',
    isVegetarian: false,
    isSignature: false,
    available: true,
    imageKey: 'plate_duck',
    dietaryNote: 'House Specialty',
    sortOrder: 4,
  },
  {
    id: 'main-herb-crusted-lamb',
    name: 'Herb-Crusted Lamb Loin',
    description:
      'Pasture-raised lamb loin roasted pink with rosemary jus, glazed baby carrots, parsnip purée, and crispy black garlic shallots.',
    priceInr: 3200,
    category: 'Main Course',
    isVegetarian: false,
    isSignature: true,
    available: true,
    imageKey: 'hero',
    dietaryNote: 'Gluten Free',
    sortOrder: 5,
  },
  {
    id: 'main-wild-mushroom-wellington',
    name: 'Forest Mushroom Wellington',
    description:
      'Porcini, shiitake, and morel duxelles wrapped in golden laminated pastry with celeriac purée, charred broccolini, and Madeira reduction.',
    priceInr: 2150,
    category: 'Main Course',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_wellington',
    dietaryNote: 'Contains Gluten · Dairy',
    sortOrder: 6,
  },
  {
    id: 'main-pan-roasted-seabass',
    name: 'Malabar Sea Bass',
    description:
      'Crisp-skinned wild sea bass over fennel saffron broth, heirloom cherry tomatoes, braised leek heart, and toasted kokum butter.',
    priceInr: 2680,
    category: 'Main Course',
    isVegetarian: false,
    isSignature: false,
    available: true,
    imageKey: 'scallops',
    dietaryNote: 'Fish · Gluten Free',
    sortOrder: 7,
  },
  {
    id: 'pasta-truffle-tagliolini',
    name: 'Black Truffle Tagliolini',
    description:
      'Fresh golden egg-yolk tagliolini tossed tableside in wild mushroom velouté, 36-month aged Parmigiano-Reggiano, and freshly shaved black truffle.',
    priceInr: 1890,
    category: 'Pasta',
    isVegetarian: true,
    isSignature: true,
    available: true,
    imageKey: 'tagliolini',
    dietaryNote: 'House-made Daily',
    sortOrder: 8,
  },
  {
    id: 'pasta-saffron-lobster-ravioli',
    name: 'Lobster & Saffron Ravioli',
    description:
      'Delicate hand-folded pasta filled with poached coastal lobster, mascarpone, and lemon zest, finished in shellfish bisque emulsion.',
    priceInr: 2450,
    category: 'Pasta',
    isVegetarian: false,
    isSignature: false,
    available: true,
    imageKey: 'plate_ravioli',
    dietaryNote: 'Shellfish · Dairy',
    sortOrder: 9,
  },
  {
    id: 'pasta-burrata-pappardelle',
    name: 'Roasted Tomato Pappardelle',
    description:
      'Broad ribbons of artisanal pasta coated in slow-roasted San Marzano tomato sauce, torn sweet basil, aged pecorino, and smoked chilli oil.',
    priceInr: 1420,
    category: 'Pasta',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'tagliolini',
    dietaryNote: 'Contains Gluten · Dairy',
    sortOrder: 10,
  },
  {
    id: 'pizza-truffle-fungi',
    name: 'Tartufo e Funghi',
    description:
      '72-hour naturally fermented sourdough base blistered in our stone oven with roasted cremini, fior di latte, thyme, and black truffle crema.',
    priceInr: 1550,
    category: 'Pizza',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_pizza_veg',
    dietaryNote: 'Wood-Fired',
    sortOrder: 11,
  },
  {
    id: 'pizza-prosciutto-fig',
    name: 'Smoked Duck & Fig Flatbread',
    description:
      'Crisp artisanal sourdough topped with caramelized shallots, cured duck breast, Gorgonzola dolce, fresh figs, and wild rocket leaves.',
    priceInr: 1790,
    category: 'Pizza',
    isVegetarian: false,
    isSignature: false,
    available: true,
    imageKey: 'plate_pizza_meat',
    dietaryNote: 'Wood-Fired',
    sortOrder: 12,
  },
  {
    id: 'pizza-margherita-reserve',
    name: 'Margherita Riserva',
    description:
      'Crushed heirloom plum tomatoes, buffalo mozzarella imported weekly, aged olive oil, and freshly torn Genovese basil.',
    priceInr: 1250,
    category: 'Pizza',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'burrata',
    dietaryNote: 'Classic Reserve',
    sortOrder: 13,
  },
  {
    id: 'dessert-valrhona-tart',
    name: 'Single-Origin Dark Chocolate Tart',
    description:
      '70% Idukki cacao ganache layered with salted jaggery caramel, crisp feuilletine base, and roasted tonka bean gelato.',
    priceInr: 920,
    category: 'Desserts',
    isVegetarian: true,
    isSignature: true,
    available: true,
    imageKey: 'plate_chocolate',
    dietaryNote: 'Contains Dairy · Gluten',
    sortOrder: 14,
  },
  {
    id: 'dessert-saffron-millefeuille',
    name: 'Cardamom & Vanilla Mille-Feuille',
    description:
      'Caramelized puff pastry layered with Madagascar vanilla diplomatic cream, roasted pistachio praline, and poached pear ribbons.',
    priceInr: 860,
    category: 'Desserts',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_millefeuille',
    dietaryNote: 'Contains Nuts',
    sortOrder: 15,
  },
  {
    id: 'dessert-espresso-tiramisu',
    name: 'Chikmagalur Espresso Tiramisu',
    description:
      'Estate-roasted single-origin espresso savoiardi folded with airy mascarpone mousse and dusted with bitter cocoa.',
    priceInr: 840,
    category: 'Desserts',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_tiramisu',
    dietaryNote: 'Eggless Option Available',
    sortOrder: 16,
  },
  {
    id: 'beverage-botanical-spritz',
    name: 'Golden Yuzu Botanical Spritz',
    description:
      'House-clarified yuzu cordial balanced with white tea infusion, fresh rosemary mist, and crisp sparkling mineral water.',
    priceInr: 680,
    category: 'Beverages',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_spritz',
    dietaryNote: 'Zero-Proof',
    sortOrder: 17,
  },
  {
    id: 'beverage-smoked-negroni',
    name: 'Barrel-Aged Amber Negroni',
    description:
      'Small-batch botanical spirit, bitter aperitivo, and spiced sweet vermouth rested in charred oak barrels and finished with flamed orange peel.',
    priceInr: 1180,
    category: 'Beverages',
    isVegetarian: true,
    isSignature: false,
    available: true,
    imageKey: 'plate_negroni',
    dietaryNote: 'Signature Cocktail',
    sortOrder: 18,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Evening Under Travertine Arches',
    category: 'Interior',
    caption: 'Warm architectural lighting and intimate linen-draped seating in our main dining salon.',
    imageSrc: RESTAURANT_IMAGES.interior,
    aspect: 'wide',
  },
  {
    id: 'gal-2',
    title: 'Candlelit Service at Dusk',
    category: 'Dining Experience',
    caption: 'Brass table lamps, crystal stemware, and composed seasonal courses overlooking Lavelle Road.',
    imageSrc: RESTAURANT_IMAGES.hero,
    aspect: 'standard',
  },
  {
    id: 'gal-3',
    title: 'Black Truffle Burrata',
    category: 'Cuisine',
    caption: 'Hand-pulled burrata dressed in basil oil, glazed heirloom tomatoes, and shaved truffle.',
    imageSrc: RESTAURANT_IMAGES.burrata,
    aspect: 'standard',
  },
  {
    id: 'gal-4',
    title: 'Precision at the Pass',
    category: 'Kitchen',
    caption: 'Chef Clara D’Souza finishing the evening’s tasting plate before service begins.',
    imageSrc: RESTAURANT_IMAGES.chef,
    aspect: 'tall',
  },
  {
    id: 'gal-5',
    title: 'Saffron Hokkaido Scallops',
    category: 'Cuisine',
    caption: 'Golden-seared scallops over velvety Kashmiri saffron cauliflower purée.',
    imageSrc: RESTAURANT_IMAGES.scallops,
    aspect: 'standard',
  },
  {
    id: 'gal-6',
    title: 'Hand-Cut Truffle Tagliolini',
    category: 'Occasions',
    caption: 'Our signature celebration pasta crafted fresh each afternoon for dinner service.',
    imageSrc: RESTAURANT_IMAGES.tagliolini,
    aspect: 'wide',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Every course arrives with quiet confidence and unforgettable clarity of flavor. The truffle tagliolini alone is worth a special evening in Bengaluru.',
    author: 'Ananya Menon',
    role: 'Architectural Designer, Indiranagar',
    detail: 'Anniversary Dinner · 7-Course Tasting',
  },
  {
    id: 't2',
    quote:
      'Rarely does a dining room feel so serene yet warmly welcoming. From the travertine arches to the attentive pacing between courses, Lumière sets a new standard.',
    author: 'Vikramaditya Rao',
    role: 'Founder, Rao Capital Partners',
    detail: 'Private Dining · Table of 8',
  },
  {
    id: 't3',
    quote:
      'The saffron scallops and herb-crusted lamb were extraordinary. Our concierge confirmed dietary preferences seamlessly before we even sat down.',
    author: 'Priya & Rohan Kulkarni',
    role: 'Culinary Travellers, Mumbai',
    detail: 'Weekend Dinner Service',
  },
];

export const EXPERIENCE_PILLARS = [
  {
    number: '01',
    title: 'Seasonal Provenance',
    description:
      'We partner directly with estate growers across Coorg, Nilgiris, and artisanal dairies so every menu reflects what is peak this week.',
  },
  {
    number: '02',
    title: 'Quiet Craftsmanship',
    description:
      'Pasta is rolled each morning, sourdough ferments for seventy-two hours, and sauces reduce slowly over natural embers in our open kitchen.',
  },
  {
    number: '03',
    title: 'Composed Hospitality',
    description:
      'Intimate acoustics, tailored course pacing, and warm service without ceremony turn milestone dinners and quiet evenings into lasting memories.',
  },
];

export const TIME_SLOTS = {
  lunch: ['12:00', '12:30', '13:00', '13:30', '14:00'],
  dinner: ['18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'],
};
