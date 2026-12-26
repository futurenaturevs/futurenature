import dealWildflower from '../assets/deal-wildflower.jpg';
import dealAcacia from '../assets/deal-acacia.jpg';
import dealBuckwheat from '../assets/deal-buckwheat.jpg';
import dealHoneycomb from '../assets/deal-honeycomb.jpg';
import processForaging from '../assets/process-foraging.jpg';
import processHarvest from '../assets/process-harvest.jpg';

export const RECIPE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'savory', label: 'Savory' },
];

export const RECIPES = [
  {
    id: 'golden-honey-latte',
    category: 'drinks',
    categoryLabel: 'Drinks',
    title: 'Turmeric Golden Honey Latte',
    time: '8 mins',
    servings: '2 servings',
    honeyUsed: 'Wildflower Reserve',
    summary:
      'Velvety spiced milk sweetened gently off the heat with raw wildflower honey.',
    ingredients: [
      '2 cups oat or whole milk',
      '1 tsp ground turmeric',
      '½ tsp ground cinnamon',
      'Pinch of freshly cracked black pepper',
      '2 tbsp FutureNature Wildflower Reserve honey',
    ],
    steps: [
      'Gently warm milk, turmeric, cinnamon, and black pepper in a small saucepan until steaming (do not boil).',
      'Whisk vigorously or froth until velvety and golden.',
      'Remove from heat and let cool slightly for 1 minute so the honey stays raw.',
      'Stir in Wildflower Reserve honey, pour into warmed mugs, and dust with cinnamon.',
    ],
    image: dealWildflower,
    imageAlt: 'Golden Wildflower honey jar for turmeric latte',
  },
  {
    id: 'acacia-greek-yogurt',
    category: 'breakfast',
    categoryLabel: 'Breakfast',
    title: 'Whipped Yogurt & Acacia Bowl',
    time: '5 mins',
    servings: '1 bowl',
    honeyUsed: 'Spring Acacia Blossom',
    summary:
      'Thick strained yogurt swirled with floral acacia honey, toasted pistachios, and figs.',
    ingredients: [
      '1 cup thick Greek yogurt',
      '1½ tbsp FutureNature Spring Acacia honey',
      '2 fresh figs, quartered',
      '2 tbsp crushed toasted pistachios',
      'Finely grated lemon zest',
    ],
    steps: [
      'Spoon chilled Greek yogurt into a shallow ceramic bowl and create gentle swirls with the back of a spoon.',
      'Arrange fresh quartered figs and scatter toasted pistachios over the top.',
      'Drizzle generously with luminous Spring Acacia honey.',
      'Finish with a light grating of fresh lemon zest and serve immediately.',
    ],
    image: dealAcacia,
    imageAlt: 'Light Spring Acacia honey jar for breakfast bowl',
  },
  {
    id: 'buckwheat-toast-ricotta',
    category: 'savory',
    categoryLabel: 'Savory',
    title: 'Sourdough, Ricotta & Buckwheat',
    time: '10 mins',
    servings: '2 toasts',
    honeyUsed: 'Dark Buckwheat Harvest',
    summary:
      'Charred country sourdough layered with creamy ricotta, thyme, sea salt, and malty buckwheat honey.',
    ingredients: [
      '2 thick slices country sourdough bread',
      '½ cup fresh whole-milk ricotta',
      '2 tbsp FutureNature Dark Buckwheat honey',
      'Flaky sea salt & cracked black pepper',
      'Fresh thyme leaves',
    ],
    steps: [
      'Toast sourdough slices until crisp on the edges and tender inside.',
      'Spread a generous cloud of room-temperature ricotta across each warm slice.',
      'Drizzle dark, malty buckwheat honey in ribbons over the cheese.',
      'Top with fresh thyme leaves, a pinch of flaky sea salt, and cracked pepper.',
    ],
    image: dealBuckwheat,
    imageAlt: 'Dark Buckwheat honey jar for savory sourdough toast',
  },
  {
    id: 'honeycomb-cheese-board',
    category: 'desserts',
    categoryLabel: 'Desserts',
    title: 'Warm Honeycomb Tasting Board',
    time: '12 mins',
    servings: '4–6 guests',
    honeyUsed: 'Raw Honeycomb Ritual',
    summary:
      'An effortless grazing board centered around hand-cut raw comb, aged cheddar, pears, and walnuts.',
    ingredients: [
      '1 square FutureNature raw honeycomb',
      '150g aged cheddar or manchego',
      '1 crisp ripe pear, thinly sliced',
      '½ cup toasted walnut halves',
      'Seeded crispbreads or crackers',
    ],
    steps: [
      'Place the raw honeycomb on a small ceramic dish at the center of a wooden board.',
      'Fan sliced pears around one side and arrange wedges of aged cheese alongside.',
      'Fill remaining spaces with toasted walnuts and seeded crackers.',
      'Serve with a honey knife so guests can break off golden pieces of comb.',
    ],
    image: dealHoneycomb,
    imageAlt: 'Raw honeycomb ritual set with dipper and jar',
  },
  {
    id: 'citrus-chamomile-cooler',
    category: 'drinks',
    categoryLabel: 'Drinks',
    title: 'Chamomile Citrus Iced Tea',
    time: '15 mins',
    servings: '4 glasses',
    honeyUsed: 'Wildflower Reserve',
    summary:
      'Chilled herbal chamomile steeped with orange peel and brightened with raw meadow honey.',
    ingredients: [
      '4 cups filtered water',
      '3 chamomile tea bags or 2 tbsp dried flowers',
      'Strip of fresh orange peel',
      '3 tbsp FutureNature Wildflower Reserve honey',
      'Fresh orange slices & ice cubes',
    ],
    steps: [
      'Steep chamomile and orange peel in hot water for 6 minutes, then strain.',
      'Allow the tea to cool until warm before stirring in Wildflower honey until dissolved.',
      'Refrigerate until thoroughly chilled, about 30 minutes.',
      'Pour over tall glasses filled with ice and garnish with fresh orange wheels.',
    ],
    image: processForaging,
    imageAlt: 'Honeybees foraging yellow wildflowers',
  },
  {
    id: 'roasted-pears-honey',
    category: 'desserts',
    categoryLabel: 'Desserts',
    title: 'Cardamom Honey Roasted Pears',
    time: '25 mins',
    servings: '4 servings',
    honeyUsed: 'Liquid Gold Reserve',
    summary:
      'Tender baked pears glazed with butter, crushed green cardamom, and raw golden honey.',
    ingredients: [
      '4 firm Bosc pears, halved and cored',
      '2 tbsp melted unsalted butter',
      '½ tsp freshly ground green cardamom',
      '3 tbsp FutureNature raw honey (added warm after baking)',
      'Crème fraîche or vanilla bean gelato',
    ],
    steps: [
      'Preheat oven to 190°C (375°F) and line a shallow baking dish.',
      'Brush halved pears with melted butter and dust lightly with ground cardamom.',
      'Roast cut-side up for 20 minutes until golden and tender.',
      'Transfer to warm plates, drizzle generously with raw honey, and top with crème fraîche.',
    ],
    image: processHarvest,
    imageAlt: 'Fresh golden honeycomb frame during harvest',
  },
];
