/**
 * Menu dishes and food package inclusions from Shabnam Venue guides
 * (Shabnum_Venue_Menu_Guide.pdf + SV_FPACKAGES.pdf).
 */

export type SeedMenuItem = {
  name: string
  description: string
  isVegetarian?: boolean
  isVegan?: boolean
}

export type SeedMenuCategory = {
  name: string
  slug: string
  sortOrder: number
  description?: string
  items: SeedMenuItem[]
}

export const foodPackageDetails: Array<{
  code: string
  name: string
  slug: string
  pricePence: number
  sortOrder: number
  description: string
  inclusions: string[]
}> = [
  {
    code: 'ESSENTIAL',
    name: 'Essential Package',
    slug: 'essential',
    pricePence: 1750,
    sortOrder: 1,
    description: 'A simple, well-balanced meal for your guests.',
    inclusions: [
      'Choice of 2 starters',
      'Selection of 2 mains',
      '2 side dishes, fresh salad, raita and 1 chutney',
      '1 dessert',
    ],
  },
  {
    code: 'SIGNATURE_FEAST',
    name: 'Signature Feast',
    slug: 'signature-feast',
    pricePence: 2250,
    sortOrder: 2,
    description: 'A fuller spread with more choice across the meal.',
    inclusions: [
      '3 starters (1 vegetarian, 2 non-vegetarian)',
      '3 mains (1 vegetarian, 2 non-vegetarian)',
      '2 side dishes, fresh salad, raita and 2 chutneys',
      '2 desserts',
    ],
  },
  {
    code: 'LUXURY_DINING',
    name: 'Luxury Dining',
    slug: 'luxury-dining',
    pricePence: 3100,
    sortOrder: 3,
    description: 'A richer menu with canapés and premium options.',
    inclusions: [
      '1 canapé',
      '1 premium starter plus 3 further starters',
      'Selection of 4 mains',
      '2 side dishes, fresh salad, raita and 3 chutneys',
      'Choice of 3 desserts',
    ],
  },
  {
    code: 'GRAND_BANQUET',
    name: 'Grand Banquet',
    slug: 'grand-banquet',
    pricePence: 3800,
    sortOrder: 4,
    description: 'Our fullest catering option for a big celebration.',
    inclusions: [
      '2 canapés',
      '2 premium starters plus 3 further starters',
      '2 premium mains plus 2 further mains',
      '2 side dishes, fresh salad, raita and 3 chutneys',
      '3 desserts plus a dessert table',
    ],
  },
  {
    code: 'CUSTOM',
    name: 'Custom Package',
    slug: 'custom',
    pricePence: 0,
    sortOrder: 5,
    description: 'Build your own menu from the full catalogue with no fixed dish limits.',
    inclusions: [
      'Full menu available',
      'No starter / main / dessert caps',
      'Final selection and pricing agreed with admin',
    ],
  },
]

export const menuCategories: SeedMenuCategory[] = [
  {
    name: 'Canapés',
    slug: 'canapes',
    sortOrder: 1,
    items: [
      {
        name: 'Gol Gappe',
        description: 'Crisp puris filled with tangy tamarind water, spiced potatoes and chickpeas.',
        isVegetarian: true,
      },
      {
        name: 'Mini Spring Rolls',
        description: 'Crispy filo pastry filled with seasoned vegetable masala.',
        isVegetarian: true,
      },
      {
        name: 'Peshawari Buns',
        description: 'Mini chapli kebab burgers with mint chutney and cheese.',
      },
      {
        name: 'Lahori Fish Bites',
        description: 'Tender fish pieces in a light, crispy batter.',
      },
      {
        name: 'Mini Grilled Seekh Kebabs',
        description: 'Spiced minced chicken or meat kebabs with aromatic herbs.',
      },
      {
        name: 'Chicken Lollipops',
        description: 'Crispy chicken drumettes marinated in mild spices.',
      },
    ],
  },
  {
    name: 'Vegetarian Starters',
    slug: 'vegetarian-starters',
    sortOrder: 2,
    items: [
      {
        name: 'Vegetable Pakoras',
        description: 'A blend of onion, spinach and potato with coriander and chilli.',
        isVegetarian: true,
      },
      {
        name: 'Aloo Papri Chaat',
        description: 'Potatoes and crispy papri in aromatic chaat masala.',
        isVegetarian: true,
      },
      {
        name: 'Samosa Chaat',
        description: 'Spicy chickpeas topped with vegetable samosas and tamarind chutney.',
        isVegetarian: true,
      },
      {
        name: 'Traditional Vegetable Samosas',
        description: 'Golden pastry filled with peas, carrots, potatoes and spices.',
        isVegetarian: true,
      },
      {
        name: 'Masala Chips',
        description: 'Crispy fries tossed in zesty masala spices.',
        isVegetarian: true,
      },
      {
        name: "Salt 'n' Pepper Chips",
        description: 'Fries tossed in salt, pepper and spices.',
        isVegetarian: true,
      },
      {
        name: 'Spring Rolls',
        description: 'Crispy rolls filled with seasoned vegetables.',
        isVegetarian: true,
      },
      {
        name: 'Golden Spiced Aloo Tikki',
        description: 'Spiced mashed potatoes, breadcrumb-coated and fried.',
        isVegetarian: true,
      },
      {
        name: 'Masala Roast Potatoes',
        description: 'Golden roast potatoes with a spicy sauce.',
        isVegetarian: true,
      },
    ],
  },
  {
    name: 'Non-Vegetarian Starters',
    slug: 'non-vegetarian-starters',
    sortOrder: 3,
    items: [
      {
        name: 'Lahori Fish',
        description: 'Spicy fish pieces with ginger, coriander and garlic.',
      },
      {
        name: 'Chicken Pakora',
        description: 'Bite-sized chicken fritters with chilli and black pepper.',
      },
      {
        name: 'Tandoori Roast Chicken',
        description: 'Spiced chicken drumsticks and thighs roasted to perfection.',
      },
      {
        name: 'Chicken Tikka',
        description: 'Yogurt and spice-marinated chicken, grilled to a char.',
      },
      {
        name: 'Malai Boti',
        description: 'Creamy, mildly spiced tender chicken tikka.',
      },
      {
        name: 'Lamb Tikka',
        description: 'Spice-marinated lamb grilled to perfection.',
      },
      {
        name: 'BBQ Wings',
        description: 'Smoky, chargrilled chicken wings in BBQ sauce.',
      },
      {
        name: 'Peri Peri Wings',
        description: 'Juicy wings in spicy peri-peri sauce, grilled to a char.',
      },
      {
        name: 'Peshawari Chapli Kebab',
        description: 'Spiced minced meat patties, shallow-fried for a crispy finish.',
      },
      {
        name: 'Chicken Seekh',
        description: 'Grilled minced chicken kebabs with traditional spices.',
      },
      {
        name: 'Mutton Seekh',
        description: 'Juicy minced meat kebabs with South Asian seasoning.',
      },
    ],
  },
  {
    name: 'Premium Starters',
    slug: 'premium-starters',
    sortOrder: 4,
    items: [
      {
        name: 'Chargrilled Mutton Chops',
        description: 'Tender chops marinated and grilled to perfection.',
      },
      {
        name: 'Peri-Peri',
        description: 'Succulent peri-peri chicken, grilled to a perfect char.',
      },
      {
        name: 'Tandoori Roasted Baby Chicken',
        description: 'Whole baby chicken flavoured with herbs and spices.',
      },
      {
        name: 'Crispy Cod',
        description: 'Golden-fried cod fillets with traditional spices.',
      },
      {
        name: "Chef's Special Leg of Lamb",
        description: 'Whole leg of lamb marinated and slow-roasted until tender.',
      },
      {
        name: 'Lamb Shanks',
        description: 'Slow-cooked lamb shanks in rich, spiced gravy.',
      },
    ],
  },
  {
    name: 'Meat Curries',
    slug: 'meat-curries',
    sortOrder: 5,
    description: 'You can personalise these with potatoes, palak (spinach), achari spices or a boneless option.',
    items: [
      {
        name: 'Punjabi Ghosht Bhuna',
        description:
          'Tender meat slow-cooked in a rich gravy with caramelised onions, tomatoes and aromatic spices.',
      },
      {
        name: 'Lamb Karahi',
        description:
          'Meat-on-bone cooked with tomatoes, green chillies, ginger, fresh herbs and traditional spices.',
      },
      {
        name: 'Lamb Korma',
        description:
          'Succulent lamb in a creamy, mildly spiced yoghurt sauce with nuts and fragrant spices.',
      },
      {
        name: 'Mutton Keema',
        description: 'Minced meat cooked with onions, tomatoes, green chillies and aromatic spices.',
      },
    ],
  },
  {
    name: 'Signature Chicken Curries',
    slug: 'signature-chicken-curries',
    sortOrder: 6,
    description: 'You can personalise these with potatoes, palak (spinach), achari spices or a boneless option.',
    items: [
      {
        name: 'Signature Murgh Karahi',
        description:
          'Bone-in chicken cooked in a sizzling karahi with tomatoes, green chillies, ginger and spices.',
      },
      {
        name: 'Charsi Chicken (On the Bone)',
        description: 'Chicken in a light sauce, slow-cooked with black pepper and green chillies.',
      },
      {
        name: 'Chicken Jalfrezi',
        description:
          'Chicken stir-fried with bell peppers, onions and tomatoes, finished with a punchy spice blend.',
      },
      {
        name: 'Murgh Keema',
        description: 'Minced chicken cooked with onions, tomatoes and warming spices.',
      },
    ],
  },
  {
    name: 'Signature Vegetable Curries',
    slug: 'signature-vegetable-curries',
    sortOrder: 7,
    items: [
      {
        name: 'Tarka Daal',
        description: 'Slow-cooked lentils with garlic, cumin and aromatic spices. Also available with chana, mash poti or Lahori chana.',
        isVegetarian: true,
      },
      {
        name: 'Aloo Palak',
        description: 'Potatoes and spinach simmered in a lightly spiced fragrant gravy.',
        isVegetarian: true,
      },
      {
        name: 'Mixed Sabzi',
        description: 'Seasonal vegetables cooked in a lightly spiced savoury curry sauce.',
        isVegetarian: true,
      },
    ],
  },
  {
    name: 'Premium Curries',
    slug: 'premium-curries',
    sortOrder: 8,
    items: [
      {
        name: 'Paya',
        description: 'Slow-cooked lamb trotters in a rich, spiced broth.',
      },
      {
        name: 'Lahori Nihari',
        description: 'A slow-cooked, spiced meat stew with a rich gravy, inspired by Lahore.',
      },
      {
        name: 'Mughlai Kofta',
        description:
          'Spiced meatballs in a fragrant tomato curry, with boiled eggs. Available with chicken or mutton.',
      },
      {
        name: 'Shahi Haleem',
        description: 'A hearty stew of tender meat, wheat and lentils, slow-cooked with spices.',
      },
    ],
  },
  {
    name: 'Rice',
    slug: 'rice',
    sortOrder: 9,
    items: [
      {
        name: 'Mutton Pilau',
        description: 'Aromatic basmati rice cooked with tender spiced meat and fragrant herbs.',
      },
      {
        name: 'Spiced Chicken Pilau',
        description: 'Basmati rice cooked with spiced chicken and fragrant seasonings.',
      },
      {
        name: 'Vegetable Pilau',
        description: 'Basmati rice cooked with vegetables and aromatic spices.',
        isVegetarian: true,
      },
      {
        name: 'Chana Pilau',
        description: 'Fragrant rice cooked with spiced chickpeas.',
        isVegetarian: true,
      },
      {
        name: 'Classic Plain Pilau',
        description: 'Lightly spiced basmati rice with subtle aromatic herbs.',
        isVegetarian: true,
      },
      {
        name: 'Golden Chinese Rice',
        description: 'Stir-fried rice with vegetables, chicken, soy sauce and a hint of spice.',
      },
      {
        name: 'Simple Boiled Rice',
        description: 'Steamed basmati rice — ideal with rich curries.',
        isVegetarian: true,
      },
    ],
  },
  {
    name: 'Sides',
    slug: 'sides',
    sortOrder: 10,
    items: [
      {
        name: 'Roti',
        description: 'A soft wholewheat flatbread.',
        isVegetarian: true,
      },
      {
        name: 'Naan',
        description: 'Fluffy oven-baked bread with gentle charring.',
        isVegetarian: true,
      },
    ],
  },
  {
    name: 'Salads',
    slug: 'salads',
    sortOrder: 11,
    items: [
      {
        name: 'Russian Salad',
        description: 'Potato, grapes, pomegranate and apples in a creamy dressing.',
        isVegetarian: true,
      },
      {
        name: 'Mediterranean Salad',
        description:
          'Cucumber, tomato, sweetcorn, lettuce, onion, olives and feta with a zesty vinaigrette.',
        isVegetarian: true,
      },
      {
        name: 'Pasta Salad',
        description: 'Pasta tossed with fresh vegetables in a tangy vinaigrette.',
        isVegetarian: true,
      },
    ],
  },
  {
    name: 'Biryani & Pilau',
    slug: 'biryani-pilau',
    sortOrder: 12,
    items: [
      {
        name: 'Sindhi Biryani',
        description: 'Aromatic basmati rice layered with spiced meat. Available with chicken or meat.',
      },
      {
        name: 'Kabli Pilau',
        description: 'Fragrant pilau with tender meat, sultanas, carrots and a rich masala sauce.',
      },
      {
        name: 'Jangli Pilau',
        description: 'A bold, spicy rice and meat dish with a rich, deep flavour.',
      },
    ],
  },
  {
    name: 'Desserts',
    slug: 'desserts',
    sortOrder: 13,
    items: [
      {
        name: 'Gajrela',
        description: 'Warm carrot dessert cooked with milk, sugar and cardamom.',
        isVegetarian: true,
      },
      {
        name: 'Kashmiri Kheer',
        description: 'Traditional rice pudding with cardamom, topped with crunchy nuts.',
        isVegetarian: true,
      },
      {
        name: 'Rasmalai',
        description: 'Cheese dumplings soaked in sweet, fragrant milk.',
        isVegetarian: true,
      },
      {
        name: 'Gulab Jamun',
        description: 'Deep-fried dough balls soaked in fragrant sweet syrup.',
        isVegetarian: true,
      },
      {
        name: 'Firni',
        description: 'Creamy ground rice dessert with cardamom and roasted nuts.',
        isVegetarian: true,
      },
      {
        name: 'Zarda',
        description: 'Sweet yellow rice with cardamom, sugar and mixed nuts.',
        isVegetarian: true,
      },
      {
        name: 'Rose Falooda',
        description: 'Vermicelli, rose syrup and ice cream — a cooling dessert drink.',
        isVegetarian: true,
      },
      {
        name: 'Tropical Fruit Salad',
        description: 'A medley of fresh seasonal fruits.',
        isVegetarian: true,
      },
      {
        name: 'Shahi Halwa',
        description: 'Warm buttery semolina and carrot dessert, lightly spiced and sweetened.',
        isVegetarian: true,
      },
      {
        name: 'Suji Halwa',
        description: 'Warm buttery semolina, delicately spiced and sweetened.',
        isVegetarian: true,
      },
      {
        name: 'Victoria Sponge with Vanilla Custard',
        description: 'Soft sponge cake served with creamy vanilla custard.',
        isVegetarian: true,
      },
    ],
  },
]
