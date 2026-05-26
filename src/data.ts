/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Boutique, PairProduct } from './types';

export const PAIR_PRODUCTS: PairProduct[] = [
  {
    id: 'lebanese-coffee',
    name: 'Lebanese Coffee',
    price: 60000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3CrswQ7h_31leyhCmwV6u92QuaJZGOb6u40ZJ3cDhzF28JHnG8UJdtRgcOuxw6GYfLg5VCy_s2MxsiqinCdGihAfNyF4aLLxQZqZ9iCFskK5nrk8shZfQtFe1TM7uZV22PvrtL06EMc-gegm0h59_BJjRZMyimixF6BkEiJY3ukuMNRjw7mu2uA7shQcV33jL4xqbKHWPz1eF_MUUoDNGCEGdMvBdmGfSZGERl8OecAx3XgY1oeUcEFxtKmU6O9zNmvW8pIwFTOjt'
  },
  {
    id: 'mint-tea',
    name: 'Fresh Mint Tea',
    price: 45000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3uwc_TZCM7iRdTeVYG_g2ruCqPkGN2Y55_KmUMivyKkzxvFLpkgQKw1WJEIhfhCQMevnHB9MGatO9u089loA0ztt6npr9mYQ6q3IVhcX4fFglCHSB7LbYt2tO3_GSWuDVd-kZNrpNWn4JprTmMZ_0a2KOjM_3ImRTP1N6Akp1qm9RW99KxpW57-zsnosFG-GhOyWsHO4M8bv0Xq-aOwCdYN-dGNeOwPcc6TJ7vqF5Yek9kx1WNav_E_jtTHFffELJ-wGrYOC7DIoK'
  },
  {
    id: 'rose-lemonade',
    name: 'Rose Lemonade',
    price: 85000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9ozysRHUr6mWhYgrK6GkTOmhfUiXdr65xBGyrkXZxfZz97iGSZYRJJQfYTfTfa_qfPm3R8Way5429t8FGZPEOPWsklQL6UvOWYvYuiSi-VQy0wlmQpZJcFidXh63tAlND2Gj2xMmTWS0VnWaqrJYqpxlDzFHxCXx15yNosMsQqPFF05Il2TBsQg_5QMHOafBHuO0JYorwKw_pnE4pfG33J_MmQJQe0xOBeUNUt5Gank21jvlbT4KJBcIJGhgWwA6FHk92fU8hzkMq'
  }
];

export const PRODUCTS: Product[] = [
  {
    id: 'chocolate-knefe',
    name: "Chocolate Knefe",
    subtitle: "Reimagined culinary masterpiece with molten Belgian ganache.",
    description: "A modern masterpiece that honors the legendary Lebanese Knefe. Our signature semolina and cheese crust is reimagined, infused with premium 70% dark chocolate and folded around a core of molten Belgian chocolate ganache. Every bite offers a symphonic contrast of the traditional warm, stretchy cheese and the sophisticated depth of artisanal chocolate. Served warm with a side of house-made orange blossom cocoa syrup.",
    price: 450000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdxXbzhqA_yRakiFVdofvopdn0nTlkeey5P1iimEtoImTlN20IsYU88SOC94dT9iAhayCv1_xeDWhZek4wyD9e21aER1tgbM61nkUNoix5hgxdMhkbw1l-CgIkP5a5z-R-YUsrxOWR4Cdf6hX_ofdhU_33hG1nKCUfDUwNZShgFLjSqjG_iSd3rL5sz6fdy7zNfaz-OeW6zJgl4iqM7E09ucIOT7iUJgG-uXj9MPU8dgZiZf8OFrCMVKcP1Gz8t6DhPcTwoPbg8iIb',
    category: 'knefeh',
    tag: "Chef's Special",
    isChefSpecial: true,
    ingredients: [
      "Fine roasted semolina",
      "Akkawi & Mozzarella blend",
      "70% Belgian Dark Chocolate",
      "Organic Lebanese Honey"
    ],
    allergens: ["Dairy", "Gluten", "Soy", "Tree Nuts (Traces)"],
    pairsWithIds: ['lebanese-coffee', 'mint-tea', 'rose-lemonade']
  },
  {
    id: 'baklava-royale',
    name: "Baklava Royale",
    subtitle: "Glistening layers of crisp filo pastry with honey and emerald pistachios.",
    description: "Traditional filo pastry with hand-picked premium North Lebanese pistachios. Handcrafted by master pastry chefs, each layer of delicate paper-thin pastry is brushed with pure clarified butter, densely packed with high-grade ground nuts and sweetened with fragrant orange blossom honey syrup.",
    price: 380000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBbAV5sOscbtLvZTMlJupE9_yw-9YtR1zQwJi8kr5msKlT7RztPQkcYGqI6s2y1AnxAtr_yWegpSTlLBeKszKWhsZP-BRXBQA-I8BKovxnsz9EnuMo_-ujBdXRdWSsC1SeUo195pHHO4zJ6sCeH4SHcwMU36TqOG-W_DVEqix2u6B4nGjzsOdvtDmmalfVcfuoNTMP7lq1aisQfP-qhTyI_qSQbVX55KV58dCVL0FrH6bQj8t1kZVC3YHpWXvqF0fm-6zOjW13FoWJQ',
    category: 'traditional',
    tag: 'Best Seller',
    isBestSeller: true,
    ingredients: [
      "Paper-thin premium filo",
      "North Lebanese pistachios",
      "Organic clarified butter (ghee)",
      "Orange blossom honey syrup"
    ],
    allergens: ["Gluten", "Tree Nuts", "Dairy"],
    pairsWithIds: ['lebanese-coffee', 'mint-tea']
  },
  {
    id: 'knefeh-cheese',
    name: "Knefeh Cheese",
    subtitle: "Traditional stretchy cheese inside crunchy semolina dough.",
    description: "An exquisite close-up of a Lebanese cheese Knefeh served on a warm ceramic plate. The golden-brown semolina crust is perfectly textured, with a layer of melted, stretchy white Akkawi cheese visible underneath. A delicate stream of aromatic orange blossom syrup is poured over the top, glistening under soft, focused lighting in a warm boutique environment.",
    price: 350000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBn-TQA46SbJIr_qq695e0YAedQhVLXgPtxtJ0aGBMPE3X0jd0z99Zh2GwOXyREcBGrB842cbIrglZ1R7L2D1z6-lwno2VS1ER3ltWcaevKSm-VIxTEPImSkAZbwLViVYBeVlqVtjW7bWkjhFGiDvPRk6rxz9dfZRih9jdsTLPKD_VnOhnwVWBt2sP6Lllt9ahOdVECg6FmXBW497SjFq2QbBay5uTWSwZ_TlWAlMkN6kPxpsV3tSWLrRPgVARUeFI-wG9EsWcwyTdR',
    category: 'knefeh',
    ingredients: [
      "Toasted Coarse Semolina",
      "Fresh Lebanese Akkawi Cheese",
      "Rose & Orange Blossom Water",
      "Ghee"
    ],
    allergens: ["Dairy", "Gluten"],
    pairsWithIds: ['lebanese-coffee', 'mint-tea']
  },
  {
    id: 'maamoul-selection',
    name: "Maamoul Selection",
    subtitle: "Classic hand-molded holiday cookies with dates and premium nuts.",
    description: "A collection of traditional Lebanese Maamoul cookies, intricately molded into dome shapes and stuffed with premium dates, walnuts, and wild pistachios. Lightly dusted with organic powdered sugar, looking like delicate snow-covered hills. Prepared using vintage heritage formulas with modern organic flour.",
    price: 320000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFH1KUBFBl2lu2TQXR4yiIy84XR0aykN6jkyyDnokTHHIYuvii_ebz7SuqtI6ugoh2G9eoa8TkjX_riTXjfbATlwtwFssqLkeDq9qi6f0jvWu1ZUFWCjnxYUinlGHL9XW_EG6GvmRy3i3xMwIGmxwj59ycLNc38UYQImj6fjXYzLZHiFZZaAwuqyGQ4QwZKYV-7Ftj706L-9DkHMI5AU5i2iOf0jRWdWnRxNlnDVLp1nxsH5q91GkiS1pKlfnun0wpC55J1HXu-jWH',
    category: 'maamoul',
    ingredients: [
      "Fine semolina flour",
      "Wild Zahle dates",
      "Hand-crushed walnut core",
      "Grounded pistachio stuffing",
      "Powdered natural sugar"
    ],
    allergens: ["Gluten", "Tree Nuts", "Dairy (Traces)"],
    pairsWithIds: ['mint-tea', 'lebanese-coffee']
  },
  {
    id: 'signature-gift-collection',
    name: "Signature Gift Collection",
    subtitle: "Corporate and family gift assortments featuring our top selections.",
    description: "A breathtaking top-down presentation of various Lebanese sweets, including color-coded Petit Fours and honey-soaked pastries. The arrangement is geometrically perfect, nested elegantly within a premium hand-made rigid lacquered box. The ideal token of esteem for friends, family, and associates.",
    price: 950000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAaqIxGnBEhZKYUOi3r-d5ynQgkqpYmVQvq_iZCxIguWVlW4QEBfVmvS3jXS74kjZAtayvxpvfgXT3oY8lvmFWXRH9rKWJRXD8atsPJ4UFTKzjm2gWYQFdh4Dcn7AvvOYSu8B_ET2cU74XpJojeIqB-ratYbrQWIvJqfdcGbAkElcdaaSMjL3nHtLDThtcj7COczNhp5tJaRSFFQSL41wqsVy48V91H1tbp93hW8Pkf8LATN5AeV6ZYitoKjRZRMw7PkmLfu4LGG89Y',
    category: 'gifts',
    tag: "Weekend Special",
    ingredients: [
      "Mixed Baklava Selection",
      "Petit-Fours assortment",
      "Pistachio-stuffed cookies",
      "Premium wooden packaging"
    ],
    allergens: ["Dairy", "Gluten", "Tree Nuts", "Soy"],
    pairsWithIds: ['rose-lemonade', 'mint-tea']
  },
  {
    id: 'halawet-el-jibn',
    name: "Halawet el Jibn",
    subtitle: "Classic sweet cheese rolls stuffed with fresh clotted Ashta cream.",
    description: "Delicate cheese rolls filled with premium Ashta cream and decorated with tiny orange blossom petals and crushed pistachios. Served with aromatic sugar syrup on the side. Made with fresh cow's cheese, masterfully kneaded and rolled into translucent sheets.",
    price: 400000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTaGGAa8p0ftYJq_O9FYQyIZq38NFGdSmqk-2fG5Bt31QM6qjUOjFDbawXdNMPs4N3JYauiapYrZmY-v9roZf0kISlqUkWp6kBYM2-0PU348TyVUO5eUiuaw-tEy11NZYP7Cd19txMPe54TWYKnvkixwBtEUJvHzTu0PrVyjXXC8aQWyQiA7_WwXl9jMT1_92CQfLpbQVmPYkN3tjvwzMWRxBL2gcEYWN6I1qOu818iP9O6QoCKTxXSbzaTG17KwoKxLuBCjtKNwMv',
    category: 'traditional',
    tag: "Trending",
    ingredients: [
      "Sweet cheese dough",
      "Clotted Ashta cream",
      "Orange blossom petals",
      "Crushed green pistachios"
    ],
    allergens: ["Dairy", "Gluten"],
    pairsWithIds: ['mint-tea', 'rose-lemonade']
  },
  {
    id: 'osmalieh',
    name: "Osmalieh",
    subtitle: "Golden crispy vermicelli filled with cool Ashta cream.",
    description: "Crispy baked vermicelli threads sandwiched with cool Ashta cream and heavily drizzled with golden organic honey. Glistening, rich, and wonderfully crunchy, providing a beautiful hot-cold and texture play.",
    price: 430000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCXiQW7ENV1h3gB9E5NHUu43jDkM67yvRHWMeHKHEWU_cslnZAxlH9TWDjvLtPEvfeqg20MFFlmhijltgThr7RGXsr5n5FmPb76kFiyAHMjFioFTwD1n2NUPQh2vd3IWRIrF7CguHhTVtCqQIlqjlbvYX2kJW2MUDPJC87DLmKTPsECIa2GxWwFuAiUQM0kzutSlgqmH96wVyQUpydMUR_BcK0z_otwXOSxrcOPcBTqEivjlxI4iOz3wwpWg8BtL_pPUHMQfIHwPcLk',
    category: 'knefeh',
    ingredients: [
      "Crispy vermicelli nest",
      "Ashta cream filling",
      "Orange blossom natural honey",
      "Maraschino cherries & pistachios"
    ],
    allergens: ["Dairy", "Gluten"],
    pairsWithIds: ['lebanese-coffee', 'mint-tea']
  },
  {
    id: 'chocolate-truffles',
    name: "Spiced Chocolate Truffles",
    subtitle: "Truffles infused with Lebanese spices and fine gold dust.",
    description: "A premium selection of dark chocolate truffles infused with authentic Middle Eastern spices like cardamom, organic cinnamon, and wild honey. Carefully rolled and dusted with pure edible 24K gold flakes, served in a high-fashion slide-out charcoal vault.",
    price: 550000,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCr_tgh33qvbcKu2Uh15UZPnLAi1Y-kaJ-G3k4NJRNrOon6DZYgjbkFiqp-XkdYlcnGaS1psKzuGdKB85X3sougLcmblhuAQJENpOHjKtl23eoXoAsp8gbdWptgRjAlM62pker8vefzK92b7vkVqfLTTsyXBzu_QZ_xbLxLsXrNFBO65aGnxyZW3nDbyHgW7srMGK_qtdHpxtddIpyPFtbohr7WFDKfhRjEOdoaW2bZdYJHfgX1UiZSxXf7gm1LL5CuqWdk3o0MwbnZ',
    category: 'gifts',
    ingredients: [
      "70% Dark Cocoa solids",
      "Organic cardamon extract",
      "Lebanese wild blossom honey",
      "Edible 24K pure gold flakes"
    ],
    allergens: ["Dairy", "Tree Nuts (Traces)", "Soy"],
    pairsWithIds: ['lebanese-coffee']
  }
];

export const BOUTIQUES: Boutique[] = [
  {
    id: 'boutique-ashrafieh',
    name: "Ashrafieh Boutique",
    address: "Sassine Square, Alfred Naccache Street, Beirut, Lebanon",
    phone: "+961 1 200 450",
    hours: "08:00 AM - 10:00 PM Daily",
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdxXbzhqA_yRakiFVdofvopdn0nTlkeey5P1iimEtoImTlN20IsYU88SOC94dT9iAhayCv1_xeDWhZek4wyD9e21aER1tgbM61nkUNoix5hgxdMhkbw1l-CgIkP5a5z-R-YUsrxOWR4Cdf6hX_ofdhU_33hG1nKCUfDUwNZShgFLjSqjG_iSd3rL5sz6fdy7zNfaz-OeW6zJgl4iqM7E09ucIOT7iUJgG-uXj9MPU8dgZiZf8OFrCMVKcP1Gz8t6DhPcTwoPbg8iIb',
    lat: 33.8860,
    lng: 35.5212
  },
  {
    id: 'boutique-downtown',
    name: "Downtown Flagship Store",
    address: "Foch Street, Downtown Beirut District, Beirut, Lebanon",
    phone: "+961 1 988 510",
    hours: "09:00 AM - 11:30 PM Daily",
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDRFAfkx5M3yfxMxiiUF6srAcHkzSTZlFGmMZfQEhnRVfx5VLqMITtR7hqSwyvpuqEWuz9c4A414GG8tGdAc-cJno44wFk-ClShMkVpPnJrhMAsGXGMAnTNA7ICjrWq6_gXbBu9HOKFqnAsMGMAyoWNebaTIf0qN0sJn4xp_gxqz1I1OSGD_6YebpF3SXJ3wvVUEBxFfBnmhI_4DnYAUy2lwzYppSygNYbNf0elVVmfXzCLnseimWlZh0nWH4TwFyV0wBuq3mOl3_8p',
    lat: 33.8996,
    lng: 35.5065
  },
  {
    id: 'boutique-jounieh',
    name: "Jounieh Maritime Pavilion",
    address: "Haret Sakhr Highway, By the Sea, Jounieh, Lebanon",
    phone: "+961 9 644 233",
    hours: "08:00 AM - 11:00 PM Daily",
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBbAV5sOscbtLvZTMlJupE9_yw-9YtR1zQwJi8kr5msKlT7RztPQkcYGqI6s2y1AnxAtr_yWegpSTlLBeKszKWhsZP-BRXBQA-I8BKovxnsz9EnuMo_-ujBdXRdWSsC1SeUo195pHHO4zJ6sCeH4SHcwMU36TqOG-W_DVEqix2u6B4nGjzsOdvtDmmalfVcfuoNTMP7lq1aisQfP-qhTyI_qSQbVX55KV58dCVL0FrH6bQj8t1kZVC3YHpWXvqF0fm-6zOjW13FoWJQ',
    lat: 33.9804,
    lng: 35.6264
  },
  {
    id: 'boutique-tripoli',
    name: "Northern Citadel Boutique",
    address: "Fouad Chehab Boulevard, Tripoli, Lebanon",
    phone: "+961 6 422 911",
    hours: "07:30 AM - 10:30 PM Daily",
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFH1KUBFBl2lu2TQXR4yiIy84XR0aykN6jkyyDnokTHHIYuvii_ebz7SuqtI6ugoh2G9eoa8TkjX_riTXjfbATlwtwFssqLkeDq9qi6f0jvWu1ZUFWCjnxYUinlGHL9XW_EG6GvmRy3i3xMwIGmxwj59ycLNc38UYQImj6fjXYzLZHiFZZaAwuqyGQ4QwZKYV-7Ftj706L-9DkHMI5AU5i2iOf0jRWdWnRxNlnDVLp1nxsH5q91GkiS1pKlfnun0wpC55J1HXu-jWH',
    lat: 34.4367,
    lng: 35.8497
  }
];
