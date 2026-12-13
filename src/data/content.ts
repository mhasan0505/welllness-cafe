export interface MenuItem {
  n: string;
  p: number | null;
  note?: string;
  img?: string;
  off?: boolean;
}

export interface MenuCategory {
  key: string;
  name: string;
  icon: string;
  items: MenuItem[];
}

export interface CakeItem {
  id: string;
  name: string;
  cat: string;
  p1: number;
  p05: number;
  img: string;
  photo?: string;
  off?: boolean;
}

export interface OutletItem {
  short: string;
  city: string;
  area: string;
  address: string;
  hours: string;
  phone: string;
  lat: number;
  lon: number;
  map: string;
  fp: string;
  thana: string;
  h24: boolean;
  off?: boolean;
}

export interface CorporateCakeItem {
  img: string;
  photo?: string;
  tag: string;
  title: string;
  off?: boolean;
}

export interface PressItem {
  q: string;
  pub: string;
  date: string;
  title: string;
  url: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteContent {
  v: number;
  settings: {
    phone: string;
    email: string;
    facebook: string;
    instagram: string;
    status: string;
    tickerOn: boolean;
    ticker: string[];
    deliveryFee: number;
    cakeDays: number;
    [key: string]: unknown;
  };
  hero: {
    type: string;
    image: string;
    video: string;
    poster: string;
    veil: number;
    title: string;
    sub: string;
    b1: { t: string; u: string };
    b2: { t: string; u: string };
  };
  favourites: { n: string; d: string }[];
  menu: {
    cats: MenuCategory[];
    note: string;
  };
  cakes: CakeItem[];
  outlets: OutletItem[];
  corporate: CorporateCakeItem[];
  press: PressItem[];
  faq: FaqItem[];
  seo: Record<string, { t: string; d: string }>;
  text: Record<string, string>;
  img: Record<string, string>;
}

export const WC_DEFAULT: SiteContent = {
  "v": 1,
  "settings": {
    "phone": "+880 1766-663333",
    "email": "hello@wellnessventures.com.bd",
    "facebook": "https://www.facebook.com/wellnesscafebd",
    "instagram": "https://www.instagram.com/wellnesscafebd",
    "status": "Dhanmondi · Open 24/7",
    "tickerOn": true,
    "ticker": [
      "Order on foodpanda",
      "Coffee made to order",
      "Fresh bakes from the oven daily",
      "Custom cakes on order",
      "Follow @wellnesscafebd",
      "19 outlets across Dhaka, Narayanganj, Chattogram, Khulna & Sylhet"
    ],
    "deliveryFee": 100,
    "cakeDays": 90
  },
  "hero": {
    "type": "image",
    "image": "hero.webp",
    "video": "",
    "poster": "hero.webp",
    "veil": 100,
    "title": "Coffee meets *Calm.*",
    "sub": "The most accessible coffee shop in Bangladesh.",
    "b1": {
      "t": "See the Menu",
      "u": "menu.html"
    },
    "b2": {
      "t": "Visit Us",
      "u": "outlets.html"
    }
  },
  "favourites": [
    {
      "n": "Flat White",
      "d": ""
    },
    {
      "n": "Iced Latte",
      "d": ""
    },
    {
      "n": "Wellness Chicken Delight Burger",
      "d": ""
    },
    {
      "n": "Chicken Sausage Delight",
      "d": ""
    }
  ],
  "menu": {
    "cats": [
      {
        "key": "coffee",
        "name": "Coffee",
        "icon": "cup",
        "items": [
          {
            "n": "Espresso",
            "p": 140,
            "note": "",
            "img": "menu-photos/espresso.webp"
          },
          {
            "n": "Americano",
            "p": 170,
            "note": "",
            "img": "menu-photos/americano.webp"
          },
          {
            "n": "Cappuccino",
            "p": 200,
            "note": "",
            "img": "menu-photos/cappuccino.webp"
          },
          {
            "n": "Latte",
            "p": 220,
            "note": "",
            "img": "menu-photos/latte.webp"
          },
          {
            "n": "Flat White",
            "p": 220,
            "note": "",
            "img": "menu-photos/flat-white.webp"
          },
          {
            "n": "Mocha",
            "p": 280,
            "note": "",
            "img": "menu-photos/mocha.webp"
          },
          {
            "n": "Flavoured Latte",
            "p": 260,
            "note": "Caramel, hazelnut, cheesecake or vanilla",
            "img": "menu-photos/flavoured-latte.webp"
          },
          {
            "n": "Hot Chocolate",
            "p": 270,
            "note": "Non-coffee",
            "img": "menu-photos/hot-chocolate.webp"
          }
        ]
      },
      {
        "key": "iced",
        "name": "Iced Coffee",
        "icon": "iced",
        "items": [
          {
            "n": "Iced Americano",
            "p": 180,
            "note": "",
            "img": "menu-photos/iced-americano.webp"
          },
          {
            "n": "Iced Cappuccino",
            "p": 210,
            "note": "",
            "img": "menu-photos/iced-cappuccino.webp"
          },
          {
            "n": "Iced Latte",
            "p": 230,
            "note": "",
            "img": "menu-photos/iced-latte.webp"
          },
          {
            "n": "Iced Mocha",
            "p": 290,
            "note": "",
            "img": "menu-photos/iced-mocha.webp"
          }
        ]
      },
      {
        "key": "frappe",
        "name": "Frappe",
        "icon": "frappe",
        "items": [
          {
            "n": "Mocha Frappe",
            "p": 350,
            "note": "",
            "img": "menu-photos/mocha-frappe.webp"
          },
          {
            "n": "Caramel Latte Frappe",
            "p": 350,
            "note": "",
            "img": "menu-photos/caramel-latte-frappe.webp"
          },
          {
            "n": "Chocolate Frappe",
            "p": 350,
            "note": "Non-coffee",
            "img": "menu-photos/chocolate-frappe.webp"
          },
          {
            "n": "Cookies & Cream Frappe",
            "p": 300,
            "note": "Non-coffee",
            "img": "menu-photos/cookies-and-cream-frappe.webp"
          }
        ]
      },
      {
        "key": "juice",
        "name": "Fresh Juice",
        "icon": "juice",
        "items": [
          {
            "n": "Orange",
            "p": 400,
            "note": "",
            "img": "menu-photos/orange.webp"
          },
          {
            "n": "Pineapple",
            "p": 200,
            "note": "",
            "img": "menu-photos/pineapple.webp"
          },
          {
            "n": "Green Apple",
            "p": 380,
            "note": "",
            "img": "menu-photos/green-apple.webp"
          },
          {
            "n": "Watermelon",
            "p": 230,
            "note": "",
            "img": "menu-photos/watermelon.webp"
          },
          {
            "n": "Seasonal Fruits",
            "p": null,
            "note": "",
            "img": ""
          }
        ]
      },
      {
        "key": "desserts",
        "name": "Jar & Special Desserts",
        "icon": "pudding",
        "items": [
          {
            "n": "Chocolate Mousse",
            "p": 170,
            "note": "",
            "img": "menu-photos/chocolate-mousse.webp"
          },
          {
            "n": "Tiramisu Mousse",
            "p": 250,
            "note": "",
            "img": "menu-photos/tiramisu-mousse.webp"
          },
          {
            "n": "Custard Pudding",
            "p": 100,
            "note": "",
            "img": "menu-photos/custard-pudding.webp"
          },
          {
            "n": "Chocolate Donut",
            "p": 120,
            "note": "",
            "img": "menu-photos/chocolate-donut.webp"
          },
          {
            "n": "Strawberry Donut",
            "p": 140,
            "note": "",
            "img": "menu-photos/strawberry-donut.webp"
          }
        ]
      },
      {
        "key": "savory",
        "name": "Savory",
        "icon": "bun",
        "items": [
          {
            "n": "Chicken Korma Puff",
            "p": 180,
            "note": "",
            "img": "menu-photos/chicken-korma-puff.webp"
          },
          {
            "n": "Mushroom Pot Pie",
            "p": 160,
            "note": "",
            "img": "menu-photos/mushroom-pot-pie.webp"
          },
          {
            "n": "Premium Beef Kala Bhuna Puff",
            "p": 220,
            "note": "",
            "img": "menu-photos/premium-beef-kala-bhuna-puff.webp"
          },
          {
            "n": "Chicken Sausage Delight",
            "p": 170,
            "note": "",
            "img": "menu-photos/chicken-sausage-delight.webp"
          },
          {
            "n": "Crusty Chicken Bun",
            "p": 190,
            "note": "",
            "img": "menu-photos/crusty-chicken-bun.webp"
          },
          {
            "n": "Vegetable Bun",
            "p": 70,
            "note": "",
            "img": "menu-photos/vegetable-bun.webp"
          }
        ]
      },
      {
        "key": "sandwich",
        "name": "Sandwiches & Burgers",
        "icon": "sandwich",
        "items": [
          {
            "n": "Assorted Chicken Club Sandwich",
            "p": 250,
            "note": "",
            "img": "menu-photos/assorted-chicken-club-sandwich.webp"
          },
          {
            "n": "Butter Chicken Sandwich",
            "p": 180,
            "note": "",
            "img": "menu-photos/butter-chicken-sandwich.webp"
          },
          {
            "n": "Wellness Chicken Delight Burger",
            "p": 285,
            "note": "",
            "img": "menu-photos/wellness-chicken-delight-burger.webp"
          }
        ]
      },
      {
        "key": "wraps",
        "name": "Wraps",
        "icon": "wrap",
        "items": [
          {
            "n": "Tandoori Chicken Wrap",
            "p": 280,
            "note": "",
            "img": "menu-photos/tandoori-chicken-wrap.webp"
          },
          {
            "n": "Turkish Chicken Wrap",
            "p": 280,
            "note": "",
            "img": "menu-photos/turkish-chicken-wrap.webp"
          }
        ]
      },
      {
        "key": "rice",
        "name": "Rice Bowls",
        "icon": "rice",
        "items": [
          {
            "n": "Butter Rice & Chicken Masala",
            "p": 290,
            "note": "",
            "img": "menu-photos/butter-rice-and-chicken-masala.webp"
          },
          {
            "n": "Mixed Fried Rice & Chili Chicken",
            "p": 290,
            "note": "",
            "img": "menu-photos/mixed-fried-rice-and-chili-chicken.webp"
          }
        ]
      },
      {
        "key": "salad",
        "name": "Salad Bowls",
        "icon": "salad",
        "items": [
          {
            "n": "Caesar Salad",
            "p": 290,
            "note": "",
            "img": "menu-photos/caesar-salad.webp"
          }
        ]
      },
      {
        "key": "croissants",
        "name": "Croissants",
        "icon": "croissant",
        "items": [
          {
            "n": "Butter Croissant",
            "p": 150,
            "note": "",
            "img": "menu-photos/butter-croissant.webp"
          },
          {
            "n": "Chocolate Croissant",
            "p": 150,
            "note": "",
            "img": "menu-photos/chocolate-croissant.webp"
          }
        ]
      },
      {
        "key": "pastry",
        "name": "Pastry",
        "icon": "cake",
        "items": [
          {
            "n": "Blueberry Cheese Cake",
            "p": 350,
            "note": "",
            "img": "menu-photos/blueberry-cheese-cake.webp"
          },
          {
            "n": "Chocolate Indulge",
            "p": 250,
            "note": "",
            "img": "menu-photos/chocolate-indulge.webp"
          },
          {
            "n": "White Forest",
            "p": 250,
            "note": "",
            "img": "menu-photos/white-forest.webp"
          },
          {
            "n": "Vanilla Strawberry Cake",
            "p": 250,
            "note": "",
            "img": "menu-photos/vanilla-strawberry-cake.webp"
          }
        ]
      },
      {
        "key": "cakes",
        "name": "Brownies, Muffins & Dry Cakes",
        "icon": "muffin",
        "items": [
          {
            "n": "Chocolate Brownie",
            "p": 180,
            "note": "",
            "img": "menu-photos/chocolate-brownie.webp"
          },
          {
            "n": "Blueberry Muffin",
            "p": 100,
            "note": "",
            "img": "menu-photos/blueberry-muffin.webp"
          },
          {
            "n": "Chocolate Muffin",
            "p": 100,
            "note": "",
            "img": "menu-photos/chocolate-muffin.webp"
          },
          {
            "n": "Banana Cake",
            "p": 150,
            "note": "",
            "img": "menu-photos/banana-cake.webp"
          }
        ]
      }
    ],
    "note": "All prices are in Bangladeshi Taka and include VAT. Menu and prices may change."
  },
  "cakes": [
    {
      "id": "black-forest",
      "name": "Black Forest Cake",
      "cat": "classic",
      "p1": 2300,
      "p05": 1150,
      "img": "cakes/black-forest.webp",
      "photo": "cakes_studio/black-forest.webp",
      "off": false
    },
    {
      "id": "red-velvet",
      "name": "Red Velvet Cake",
      "cat": "classic",
      "p1": 2400,
      "p05": 1250,
      "img": "cakes/red-velvet.webp",
      "photo": "cakes_studio/red-velvet.webp",
      "off": false
    },
    {
      "id": "strawberry-vanilla",
      "name": "Strawberry Vanilla Cake",
      "cat": "classic",
      "p1": 2100,
      "p05": 1100,
      "img": "cakes/strawberry-vanilla.webp",
      "photo": "cakes_studio/strawberry-vanilla.webp",
      "off": false
    },
    {
      "id": "white-chocolate",
      "name": "White Chocolate Cake",
      "cat": "classic",
      "p1": 2000,
      "p05": 1100,
      "img": "cakes/white-chocolate.webp",
      "photo": "cakes_studio/white-chocolate.webp",
      "off": false
    },
    {
      "id": "dark-chocolate",
      "name": "Dark Chocolate Cake",
      "cat": "chocolate",
      "p1": 2000,
      "p05": 1100,
      "img": "cakes/dark-chocolate.webp",
      "photo": "cakes_studio/dark-chocolate.webp",
      "off": false
    },
    {
      "id": "chocolate-indulgence",
      "name": "Chocolate Indulgence",
      "cat": "chocolate",
      "p1": 2500,
      "p05": 1250,
      "img": "cakes/chocolate-indulgence.webp",
      "photo": "cakes_studio/chocolate-indulgence.webp",
      "off": false
    },
    {
      "id": "premium-vanilla",
      "name": "Premium Vanilla Cake",
      "cat": "classic",
      "p1": 1800,
      "p05": 900,
      "img": "cakes/premium-vanilla.webp",
      "photo": "cakes_studio/premium-vanilla.webp",
      "off": false
    },
    {
      "id": "mud-cake",
      "name": "Mud Cake",
      "cat": "chocolate",
      "p1": 2550,
      "p05": 1300,
      "img": "cakes/mud-cake.webp",
      "photo": "cakes_studio/mud-cake.webp",
      "off": false
    },
    {
      "id": "nutella",
      "name": "Nutella Cake",
      "cat": "chocolate",
      "p1": 3500,
      "p05": 1800,
      "img": "cakes/nutella.webp",
      "photo": "cakes_studio/nutella.webp",
      "off": false
    },
    {
      "id": "blueberry-cheesecake",
      "name": "Blueberry Cheesecake",
      "cat": "cheesecake",
      "p1": 3500,
      "p05": 1800,
      "img": "cakes/blueberry-cheesecake.webp",
      "photo": "cakes_studio/blueberry-cheesecake.webp",
      "off": false
    },
    {
      "id": "strawberry-cheesecake",
      "name": "Strawberry Cheesecake",
      "cat": "cheesecake",
      "p1": 2900,
      "p05": 1500,
      "img": "cakes/strawberry-cheesecake.webp",
      "photo": "cakes_studio/strawberry-cheesecake.webp",
      "off": false
    },
    {
      "id": "biscoff-cheesecake",
      "name": "Biscoff Cheesecake",
      "cat": "cheesecake",
      "p1": 3500,
      "p05": 1800,
      "img": "cakes/biscoff-cheesecake.webp",
      "photo": "cakes_studio/biscoff-cheesecake.webp",
      "off": false
    },
    {
      "id": "white-forest",
      "name": "White Forest Cake",
      "cat": "classic",
      "p1": 2200,
      "p05": 1100,
      "img": "cakes/white-forest.webp",
      "photo": "cakes_studio/white-forest.webp",
      "off": false
    }
  ],
  "outlets": [
    {
      "short": "Dhanmondi",
      "city": "Dhaka",
      "area": "Road-4, Labaid Specialized Hospital",
      "address": "House-6, Road-4, Labaid Specialized Hospital, Dhanmondi, Dhaka 1205",
      "hours": "Open 24 hours, every day",
      "phone": "",
      "lat": 23.7425,
      "lon": 90.3795,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Dhanmondi%20%28Outdoor%20/%20Labaid%29%20House-6%2C%20Road-4%2C%20Labaid%20Specialized%20Hospital%2C%20Dhanmondi%2C%20Dhaka%201205%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/rfjk/wellness-cafe-dhanmondi",
      "thana": "Dhanmondi",
      "h24": true,
      "off": false
    },
    {
      "short": "Gulshan",
      "city": "Dhaka",
      "area": "Kemal Ataturk Avenue",
      "address": "2 Kemal Ataturk Avenue, Gulshan, Dhaka 1212",
      "hours": "",
      "phone": "",
      "lat": 23.7942,
      "lon": 90.4127,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Gulshan%20QCV7%2BM3G%2C%202%20Kemal%20Ataturk%20Avenue%2C%20Gulshan%2C%20Dhaka%201212%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/qjwk/wellness-cafe-gulshan-2",
      "thana": "Gulshan",
      "h24": false,
      "off": false
    },
    {
      "short": "Malibagh",
      "city": "Dhaka",
      "area": "Rahaman Arcadia, DIT Avenue",
      "address": "Rahaman Arcadia, House-B65, DIT Avenue, Malibagh Chowdhury Para Road, Dhaka 1217",
      "hours": "",
      "phone": "",
      "lat": 23.752,
      "lon": 90.4172,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Malibagh%20Rahaman%20Arcadia%2C%20House-B65%2C%20DIT%20Avenue%2C%20Malibagh%20Chowdhury%20Para%20Road%2C%20Dhaka%201217%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/bya1/wellness-cafe-malibagh",
      "thana": "Rampura",
      "h24": false,
      "off": false
    },
    {
      "short": "Mirpur 1",
      "city": "Dhaka",
      "area": "Rawshan Ara Tower, Section-1",
      "address": "House-6, Rawshan Ara Tower, Block-B, Section-1, Kalwalipara, Mirpur 1, Dhaka",
      "hours": "",
      "phone": "",
      "lat": 23.7975,
      "lon": 90.3525,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Mirpur%201%20House-6%2C%20Rawshan%20Ara%20Tower%2C%20Block-B%2C%20Section-1%2C%20Kalwalipara%2C%20Mirpur%201%2C%20Dhaka%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/euiq/wellness-cafe-mirpur",
      "thana": "Mirpur",
      "h24": false,
      "off": false
    },
    {
      "short": "Uttara 1",
      "city": "Dhaka",
      "area": "Sector 6, Road-12",
      "address": "House-15, Road-12 Service Road, Sector 6, Uttara, Dhaka 1230",
      "hours": "",
      "phone": "",
      "lat": 23.87,
      "lon": 90.4005,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Uttara%201%20House-15%2C%20Road-12%20Service%20Road%2C%20Sector%206%2C%20Uttara%2C%20Dhaka%201230%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/c8ac/wellness-cafe-uttara-road-1",
      "thana": "Uttara",
      "h24": false,
      "off": false
    },
    {
      "short": "Uttara 2",
      "city": "Dhaka",
      "area": "Gareeb-e-Nawaz Avenue",
      "address": "19 Gareeb-e-Nawaz Avenue, Uttara, Dhaka 1230",
      "hours": "",
      "phone": "",
      "lat": 23.874,
      "lon": 90.3885,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Uttara%202%2019%20Gareeb-e-Nawaz%20Avenue%2C%20Uttara%2C%20Dhaka%201230%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/liwu/wellness-cafe-gareeb-e-nawaz-ave",
      "thana": "Uttara",
      "h24": false,
      "off": false
    },
    {
      "short": "Narayanganj",
      "city": "Narayanganj",
      "area": "AKM Samsusjoha Road",
      "address": "House-56, Bhasha Shoinik / AKM Samsusjoha Road, Narayanganj 1400",
      "hours": "",
      "phone": "",
      "lat": 23.6255,
      "lon": 90.4995,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Narayanganj%20House-56%2C%20Bhasha%20Shoinik%20/%20AKM%20Samsusjoha%20Road%2C%20Narayanganj%201400%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/d9vi/wellness-cafe-narayanganj",
      "thana": "Narayanganj Sadar",
      "h24": false,
      "off": false
    },
    {
      "short": "Chattogram",
      "city": "Chattogram",
      "area": "O.R. Nizam Road, Panchlaish",
      "address": "Labaid Specialized Hospital, 3046 O.R. Nizam Road, Panchlaish, Chattogram 4000",
      "hours": "",
      "phone": "",
      "lat": 22.3605,
      "lon": 91.8225,
      "map": "https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Chattogram%20Labaid%20Specialized%20Hospital%2C%203046%20O.R.%20Nizam%20Road%2C%20Panchlaish%2C%20Chattogram%204000%2C%20Bangladesh",
      "fp": "https://www.foodpanda.com.bd/restaurant/c8ke/wellness-cafe-chittagong",
      "thana": "",
      "h24": false,
      "off": false
    },
    {
      "short": "Khulna",
      "city": "Khulna",
      "area": "Majid Sarani, Labaid Diagnostic",
      "address": "House-A5, Majid Sarani, Labaid Diagnostic Ltd, Khulna",
      "hours": "10 AM – 10 PM",
      "phone": "+880 1810-104027",
      "lat": 22.82003,
      "lon": 89.54947,
      "map": "https://www.google.com/maps/search/?api=1&query=22.82003,89.54947",
      "fp": "https://www.foodpanda.com.bd/restaurant/gn6j/wellness-cafe-khulna-gn6j",
      "thana": "",
      "h24": false,
      "off": false
    },
    {
      "short": "Sylhet",
      "city": "Sylhet",
      "area": "New Medical Road, Labaid Diagnostic",
      "address": "House-362, New Medical Road, Labaid Diagnostic, Sylhet",
      "hours": "10 AM – 10 PM",
      "phone": "+880 1766-662727",
      "lat": 24.89911,
      "lon": 91.85664,
      "map": "https://www.google.com/maps/search/?api=1&query=24.89911,91.85664",
      "fp": "https://www.foodpanda.com.bd/restaurant/jyg3/wellness-cafe-sylhet",
      "thana": "",
      "h24": false,
      "off": false
    }
  ],
  "corporate": [
    {
      "img": "cakes_real/08.webp",
      "tag": "Logo cake",
      "title": "Trust Bank"
    },
    {
      "img": "cakes_real/02.webp",
      "tag": "Occasion",
      "title": "Mother’s Day"
    },
    {
      "img": "cakes_real/13.webp",
      "tag": "Promotion",
      "title": "Sustainedge · Shirt design"
    },
    {
      "img": "cakes_real/09.webp",
      "tag": "Logo cake",
      "title": "Robi"
    },
    {
      "img": "cakes_real/14.webp",
      "tag": "Team birthdays",
      "title": "PalmPay · Stars of April"
    },
    {
      "img": "cakes_real/12.webp",
      "tag": "Office opening",
      "title": "Tulip Tech · Empathika · CareApps"
    },
    {
      "img": "cakes_real/01.webp",
      "tag": "Awareness day",
      "title": "Labaid · World Hand Hygiene Day"
    },
    {
      "img": "cakes_real/06.webp",
      "tag": "Logo cake",
      "title": "Lexus"
    },
    {
      "img": "cakes_real/03.webp",
      "tag": "Work anniversary",
      "title": "PalmPay"
    },
    {
      "img": "cakes_real/04.webp",
      "tag": "Company anniversary",
      "title": "IFIC Bank · 48 years"
    },
    {
      "img": "cakes_real/05.webp",
      "tag": "Partnership",
      "title": "Oriental Group × City Bank"
    },
    {
      "img": "cakes_real/07.webp",
      "tag": "Grand opening",
      "title": "Oriental uPVC"
    },
    {
      "img": "cakes_real/11.webp",
      "tag": "Product launch",
      "title": "Labaid Pharma · Bilatis"
    },
    {
      "img": "cakes_real/10.webp",
      "tag": "Logo cake",
      "title": "Trust Bank · Gold leaf"
    },
    {
      "img": "cakes_real/15.webp",
      "tag": "Bulk order",
      "title": "IFIC Bank · 8 cakes for one event"
    }
  ],
  "press": [
    {
      "q": "Warm lighting, earthy textures, and the aroma of fresh coffee define the calming ambiance of Wellness Cafe.",
      "pub": "The Business Standard",
      "date": "24 May 2026",
      "title": "Wellness cafe: A journey of flavor, balance, and community",
      "url": "https://www.tbsnews.net/node/1447351"
    },
    {
      "q": "The idea is to provide mindful spaces where people can connect, recharge, and find balance in a fast-paced world.",
      "pub": "Tinds",
      "date": "11 April 2026",
      "title": "Wellness Ventures: A Holistic Approach to Wellness and Coffee Culture",
      "url": "https://tinds.com/wellness-ventures-a-holistic-approach-to-wellness/"
    },
    {
      "q": "The bread was soft, which went perfectly with the delicious sausage bits.",
      "pub": "The Business Standard",
      "date": "3 July 2023",
      "title": "Wellness Cafe: Where delicacies are sprinkled with wellbeing",
      "url": "https://www.tbsnews.net/features/food/wellness-cafe-where-delicacies-are-sprinkled-wellbeing-659206"
    }
  ],
  "faq": [
    {
      "q": "Which outlet is open 24 hours?",
      "a": "Our Dhanmondi cafe at House-6, Road-4, Labaid Specialized Hospital, Dhanmondi, Dhaka 1205. It is open 24 hours, every day."
    },
    {
      "q": "Where are your outlets?",
      "a": "Dhanmondi, Gulshan, Malibagh, Mirpur 1, Uttara 1, Uttara 2, Narayanganj, Chattogram, Khulna and Sylhet. Every address is listed above."
    },
    {
      "q": "Can I order online?",
      "a": "Yes. Order Wellness Cafe on foodpanda, or come in and order at the counter."
    },
    {
      "q": "Do you take custom cake orders?",
      "a": "Yes. Order from our <a href=\"cakes.html\">cake menu</a> online, or call our hotline at <span data-s=\"phone\">+880 1766-663333</span> and tell us what you have in mind."
    },
    {
      "q": "Do you serve food?",
      "a": "Yes. Savory puffs and buns, sandwiches and burgers, wraps, rice bowls, salad, croissants, pastries, cakes and desserts. See the menu for prices."
    },
    {
      "q": "How do I reach you?",
      "a": "Call our hotline on <span data-s=\"phone\">+880 1766-663333</span> or email <span data-s=\"email\">hello@wellnessventures.com.bd</span>."
    }
  ],
  "seo": {
    "home": {
      "t": "Wellness Cafe | Coffee Shop in Dhaka · Dhanmondi Open 24/7",
      "d": "Wellness Cafe is a calm coffee house in Bangladesh. Espresso, iced coffee, fresh bakes and meals. Dhanmondi is open 24 hours. Order on foodpanda."
    },
    "menu": {
      "t": "Menu & Prices | Wellness Cafe Coffee, Bakes & Meals",
      "d": "The full Wellness Cafe menu with prices in Taka: coffee, iced coffee, frappe, fresh juice, croissants, pastry, sandwiches, wraps and rice bowls."
    },
    "about": {
      "t": "About Wellness Cafe | A Wellness Ventures Coffee House",
      "d": "The story of Wellness Cafe: nourishing food, the art of coffee and a calm room in every outlet. A brand of Wellness Ventures, Bangladesh."
    },
    "stores": {
      "t": "Wellness Cafe Outlets in Dhaka, Chattogram, Khulna & Sylhet",
      "d": "Find a Wellness Cafe near you in Dhaka, Narayanganj, Chattogram, Khulna and Sylhet. Addresses, hours, directions and foodpanda links."
    },
    "cakes": {
      "t": "Order Cakes Online in Dhaka | Wellness Cafe Cake Menu",
      "d": "Order birthday and celebration cakes from Wellness Cafe: Black Forest, Red Velvet, cheesecakes and more in 1 kg and 0.5 kg, with your message."
    },
    "blog": {
      "t": "Blog & Press | Wellness Cafe News and Stories",
      "d": "Wellness Cafe in the press: features and reviews from The Business Standard and Tinds about our coffee, food and calm cafes in Bangladesh."
    },
    "careers": {
      "t": "Careers at Wellness Cafe | Cafe Jobs in Bangladesh",
      "d": "Work with Wellness Cafe. See open roles and how to send your CV to join our baristas and cafe team in Bangladesh."
    },
    "contact": {
      "t": "Contact Wellness Cafe | Hotline +880 1766-663333",
      "d": "Contact Wellness Cafe: hotline +880 1766-663333, email, outlet addresses, cake orders and head office in Dhanmondi, Dhaka."
    }
  },
  "text": {
    "home.01": "Our favourites",
    "home.02": "Loved at <em>every hour.</em>",
    "home.03": "Our story",
    "home.04": "Coffee for <em>every lifestyle.</em>",
    "home.05": "An intimate room, green to soothe your eyes, cozy colours, and a cup crafted the moment you order it.",
    "home.06": "The room",
    "home.07": "Calm, green and cozy by design. A place to slow down.",
    "home.08": "The cup",
    "home.09": "Every coffee is made to order, the moment you ask.",
    "home.10": "The food",
    "home.11": "Fresh bakes, sandwiches, wraps and rice bowls to go with your cup.",
    "home.12": "Visit us",
    "home.13": "Don’t just crave it. <em>Come get it.</em>",
    "home.14": "Walk in to any of our 19 outlets, or order on foodpanda.",
    "menu.01": "Our menu",
    "menu.02": "Sip, bite, <em>repeat.</em>",
    "menu.03": "Coffee made to order and fresh bakes from our counter. Prices in Bangladeshi Taka.",
    "menu.04": "Full menu",
    "menu.05": "All prices are in Bangladeshi Taka and include VAT. Menu and prices may change.",
    "menu.06": "Visit us",
    "menu.07": "Don’t just crave it. <em>Come get it.</em>",
    "menu.08": "Walk in to any of our 19 outlets, or order on foodpanda.",
    "about.01": "About us",
    "about.02": "Wellness <em>first.</em>",
    "about.03": "A coffee house built around one idea: that your everyday cup should leave you feeling better than before.",
    "about.04": "Outlets",
    "about.05": "19",
    "about.06": "Cities",
    "about.07": "5",
    "about.08": "Part of",
    "about.09": "Wellness Ventures",
    "about.10": "Wellness Cafe, Dhanmondi",
    "about.11": "Our story",
    "about.12": "A room made <em>for calm.</em>",
    "about.13": "We believe that a healthy lifestyle starts with nourishing choices, and our menu is crafted with this in mind. Each item is designed to support your journey towards health and balance.",
    "about.14": "We celebrate the art of coffee by carefully sourcing, roasting and brewing the finest beans. Our baristas make every cup a harmonious blend of flavour and aroma.",
    "about.15": "“Here at Wellness Cafe we promise an intimate atmosphere, with green to soothe your eyes and <em>cozy colours.</em>”",
    "about.16": "Experience coffee like never before",
    "about.17": "What we stand for",
    "about.18": "Three things in <em>every visit.</em>",
    "about.19": "The same promise at every outlet, from the first sip to the last slice.",
    "about.20": "Nourishing choices",
    "about.21": "A menu built to support health and balance, without giving up on flavour.",
    "about.22": "The art of coffee",
    "about.23": "Beans carefully sourced, roasted and brewed, poured by baristas who care about every cup.",
    "about.24": "A calm room",
    "about.25": "Soft light, green all around and cozy colours. A place to slow down, meet or work.",
    "about.26": "A bean and <em>two leaves.</em>",
    "about.27": "For the craft in every cup we pour.",
    "about.28": "For wellness, freshness and calm.",
    "about.29": "From our CEO",
    "about.30": "A message from <em>our CEO.</em>",
    "about.31": "From healthcare to coffee: how Wellness Cafe began, and how we keep a little everyday luxury within everyone’s reach.",
    "about.32": "Wellness Ventures",
    "about.33": "Part of <em>a family.</em>",
    "about.34": "We empower individuals and organizations to live healthier, happier and more balanced lives.",
    "about.35": "Wellness Cafe",
    "about.36": "Coffee house",
    "about.37": "Zen",
    "about.38": "Restaurant, Dhanmondi",
    "about.39": "Urban Bistro",
    "about.40": "Restaurant",
    "about.41": "Urban Gourmet",
    "about.42": "Cloud kitchen",
    "stores.01": "Outlets",
    "stores.02": "Come in, <em>any hour.</em>",
    "stores.03": "Our Dhanmondi cafe is open 24 hours, every day. Every other outlet keeps its own hours.",
    "stores.04": "Good to know",
    "stores.05": "Before you <em>come.</em>",
    "stores.06": "Quick answers to what people ask us most.",
    "cakes.01": "Wellness Cafe · Cake menu",
    "cakes.02": "Cakes for every <em>celebration.</em>",
    "cakes.03": "Birthdays, anniversaries or just because. Baked fresh, finished with your message and ready when you are.",
    "cakes.04": "Choose your cake",
    "cakes.05": "The cake <em>menu.</em>",
    "cakes.06": "For companies",
    "cakes.07": "Corporate <em>cakes.</em>",
    "cakes.08": "Your logo and message printed in edible ink on a fresh cake. For launches, anniversaries, openings and team celebrations, from one cake to a hundred.",
    "cakes.09": "How it works",
    "cakes.10": "Get a quote",
    "blog.01": "Blog",
    "blog.02": "Stories from <em>the cafe.</em>",
    "blog.03": "News, features and notes about Wellness Cafe.",
    "blog.04": "In the press",
    "blog.05": "Written <em>about us.</em>",
    "careers.01": "Careers",
    "careers.02": "Work with <em>us.</em>",
    "careers.03": "If you love coffee and looking after people, we would like to hear from you.",
    "careers.04": "Open roles",
    "careers.05": "No openings <em>listed right now.</em>",
    "careers.06": "We post new roles here when they open. You can still send us your CV today.",
    "careers.07": "How to apply",
    "careers.08": "Three simple <em>steps.</em>",
    "contact.01": "Contact",
    "contact.02": "Get in <em>touch.</em>",
    "contact.03": "We are here to help you. Reach out for any query, support or collaboration.",
    "contact.04": "Reach us",
    "contact.05": "We’re here <em>to help.</em>",
    "contact.06": "Call, write or drop by.",
    "contact.07": "<span data-s=\"email\">hello@wellnessventures.com.bd",
    "contact.08": "House-6, Road-4, Labaid Specialized Hospital, Dhanmondi, Dhaka 1205",
    "contact.09": "@wellnesscafebd",
    "contact.10": "+880 1766-664094",
    "contact.11": "Wellness Ventures Ltd, House-01 &amp; 03, Road-04, Dhanmondi, Dhaka 1205",
    "contact.12": "Send us a <em>message.</em>",
    "contact.13": "We usually reply within a day.",
    "footer.01": "Quick Links",
    "footer.02": "Address",
    "footer.03": "Connect"
  },
  "img": {
    "about.photo": "about.webp",
    "careers.photo": "careers.webp",
    "about.ceoPoster": "ceo-poster.webp",
    "about.ceoVideo": "ceo.mp4"
  }
};

export const WC_ICONS: Record<string, string> = {
  "bag": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 16h28l-2 24H12z\"/><path d=\"M18 20v-6a6 6 0 0 1 12 0v6\"/></svg>",
  "bun": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 32c0-10 8-18 18-18s18 8 18 18z\"/><path d=\"M6 32h36v4H6z\"/><path d=\"M16 22l2 2M24 19v3M32 22l-2 2\"/></svg>",
  "cake": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 40V24l32-8v24z\"/><path d=\"M8 24l32-8\"/><path d=\"M8 32l32-6\"/><path d=\"M28 12c0-3 2-4 2-6\"/></svg>",
  "clock": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"24\" r=\"16\"/><path d=\"M24 14v10l7 5\"/></svg>",
  "croissant": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 30c4-11 11-17 20-17s16 6 20 17c-3-2-7-2-9 0-2-6-6-10-11-10s-9 4-11 10c-2-2-6-2-9 0z\"/><path d=\"M16 21l3 9M32 21l-3 9M24 13v10\"/></svg>",
  "cup": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 18h24v8a12 12 0 0 1-12 12h0a12 12 0 0 1-12-12z\"/><path d=\"M34 21h3a5 5 0 0 1 0 10h-4\"/><path d=\"M6 42h32\"/><path d=\"M17 12c0-3 3-3 3-6M24 12c0-3 3-3 3-6\"/></svg>",
  "donut": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"24\" r=\"17\"/><circle cx=\"24\" cy=\"24\" r=\"6\"/><path d=\"M12 18l2 1M33 14l-1 2M35 30l-2-1M17 34l1-2M28 36l1 1\"/></svg>",
  "frappe": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 18h20l-3 24H17z\"/><path d=\"M12 18c0-5 5-8 12-8s12 3 12 8\"/><path d=\"M26 10l4-6\"/></svg>",
  "hand": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 30h8l8 4h10a3 3 0 0 0 0-6h-8\"/><path d=\"M8 38h6l12 2 14-8a3 3 0 0 0-3-5l-9 4\"/><path d=\"M26 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6\"/></svg>",
  "iced": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 12h22l-3 30H16z\"/><path d=\"M14 20h20\"/><path d=\"M20 26h4v4h-4zM26 30h3v3h-3z\"/><path d=\"M27 12l3-7\"/></svg>",
  "juice": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 10h20l-2 32H16z\"/><path d=\"M15 22h18\"/><circle cx=\"33\" cy=\"12\" r=\"5\"/></svg>",
  "leaf": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M24 40c-9-5-14-12-14-20 6 0 11 3 14 8 3-5 8-8 14-8 0 8-5 15-14 20z\"/><path d=\"M24 40V22\"/><path d=\"M24 22c-2-4-2-9 0-13 2 4 2 9 0 13z\"/></svg>",
  "matcha": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 14h24l-3 26H15z\"/><path d=\"M13 22h22\"/><path d=\"M28 14l4-8\"/><path d=\"M18 30h12\"/></svg>",
  "muffin": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 26h24l-3 16H15z\"/><path d=\"M10 26c0-8 6-14 14-14s14 6 14 14z\"/><path d=\"M18 26l1 16M24 26v16M30 26l-1 16\"/></svg>",
  "pin": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M24 42s-12-12-12-22a12 12 0 0 1 24 0c0 10-12 22-12 22z\"/><circle cx=\"24\" cy=\"20\" r=\"4\"/></svg>",
  "pudding": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 38h28\"/><path d=\"M14 38l3-20h14l3 20\"/><path d=\"M17 18c0-4 3-6 7-6s7 2 7 6\"/><path d=\"M15.5 28h17\"/></svg>",
  "rice": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 24h36a18 16 0 0 1-36 0z\"/><path d=\"M16 40h16\"/><path d=\"M12 24c2-6 7-9 12-9s10 3 12 9\"/><path d=\"M30 6l-6 12M36 8l-8 11\"/></svg>",
  "salad": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 24h36a18 14 0 0 1-36 0z\"/><path d=\"M16 24c0-6 4-10 8-10M24 24c0-5 4-9 9-9M14 18c3-2 6-1 8 2\"/></svg>",
  "sandwich": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 26L24 12l18 14\"/><path d=\"M8 26h32v6H8z\"/><path d=\"M8 32c4 3 8 3 12 0s8-3 12 0 6 2 8 0\"/></svg>",
  "sofa": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 22v-4a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v4\"/><path d=\"M6 22a3 3 0 0 1 3 3v5h30v-5a3 3 0 0 1 6 0v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3z\"/><path d=\"M10 36v4M38 36v4\"/></svg>",
  "wrap": "<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 38L34 10a6 6 0 0 1 6 6L14 40z\"/><path d=\"M22 24l6 6M28 18l6 6\"/></svg>"
};

export function resolveAsset(src?: string): string {
  if (!src) return "";
  if (/^(https?:|data:|blob:|\/)/i.test(src)) return src;
  return "/" + src.replace(/^\.\//, "");
}

export function resolveRoute(url?: string): string {
  if (!url) return "/";
  if (/^(https?:|mailto:|tel:|#)/i.test(url)) return url;
  const map: Record<string, string> = {
    "./": "/",
    "index.html": "/",
    "/index.html": "/",
    "menu.html": "/menu",
    "/menu.html": "/menu",
    "cakes.html": "/cakes",
    "/cakes.html": "/cakes",
    "about.html": "/about",
    "/about.html": "/about",
    "outlets.html": "/outlets",
    "/outlets.html": "/outlets",
    "blog.html": "/blog",
    "/blog.html": "/blog",
    "careers.html": "/careers",
    "/careers.html": "/careers",
    "contact.html": "/contact",
    "/contact.html": "/contact",
    "admin.html": "/admin",
    "/admin.html": "/admin",
  };
  const [base, hash] = url.split("#");
  const [pathPart, query] = base.split("?");
  const mapped = map[pathPart] || (pathPart.startsWith("/") ? pathPart : "/" + pathPart);
  return mapped + (query ? "?" + query : "") + (hash ? "#" + hash : "");
}
