import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { PRODUCTS, BOUTIQUES } from "./src/data";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  selectedOption: string;
  imageUrl?: string;
}

interface Order {
  id: string;
  items: OrderItem[];
  deliveryAddress: string;
  deliveryPhone: string;
  scheduleDate: string;
  scheduleTime: string;
  total: number;
  status: 'Received' | 'Preparing' | 'Out for Delivery' | 'Completed' | 'Cancelled';
  createdAt: string;
  userEmail: string;
}

// In-memory orders store
const ordersList: Order[] = [
  {
    id: "ORD-948123",
    items: [
      {
        id: "chocolate-knefe",
        name: "Chocolate Knefe",
        quantity: 2,
        price: 240000,
        selectedOption: "Standard Box",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCdxXbzhqA_yRakiFVdofvopdn0nTlkeey5P1iimEtoImTlN20IsYU88SOC94dT9iAhayCv1_xeDWhZek4wyD9e21aER1tgbM61nkUNoix5hgxdMhkbw1l-CgIkP5a5z-R-YUsrxOWR4Cdf6hX_ofdhU_33hG1nKCUfDUwNZShgFLjSqjG_iSd3rL5sz6fdy7zNfaz-OeW6zJgl4iqM7E09ucIOT7iUJgG-uXj9MPU8dgZiZf8OFrCMVKcP1Gz8t6DhPcTwoPbg8iIb"
      },
      {
        id: "rose-lemonade",
        name: "Rose Lemonade",
        quantity: 2,
        price: 60000,
        selectedOption: "Individual serving",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCTaGGAa8p0ftYJq_O9FYQyIZq38NFGdSmqk-2fG5Bt31QM6qjUOjFDbawXdNMPs4N3JYauiapYrZmY-v9roZf0kISlqUkWp6kBYM2-0PU348TyVUO5eUiuaw-tEy11NZYP7Cd19txMPe54TWYKnvkixwBtEUJvHzTu0PrVyjXXC8aQWyQiA7_WwXl9jMT1_92CQfLpbQVmPYkN3tjvwzMWRxBL2gcEYWN6I1qOu818iP9O6QoCKTxXSbzaTG17KwoKxLuBCjtKNwMv"
      }
    ],
    deliveryAddress: "Gaza Street, Ashrafieh, Beirut, Lebanon",
    deliveryPhone: "+961 71 234 567",
    scheduleDate: "2026-05-25",
    scheduleTime: "As soon as possible",
    total: 650000,
    status: "Completed",
    createdAt: "2026-05-25T14:10:00.000Z",
    userEmail: "j.attieh2005@gmail.com"
  },
  {
    id: "ORD-529104",
    items: [
      {
        id: "maamoul-mad-b-ashta",
        name: "Maamoul Mad b'Ashta",
        quantity: 1,
        price: 450000,
        selectedOption: "Pyramid Tier (12pcs)",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBn-TQA46SbJIr_qq695e0YAedQhVLXgPtxtJ0aGBMPE3X0jd0z99Zh2GwOXyREcBGrB842cbIrglZ1R7L2D1z6-lwno2VS1ER3ltWcaevKSm-VIxTEPImSkAZbwLViVYBeVlqVtjW7bWkjhFGiDvPRk6rxz9dfZRih9jdsTLPKD_VnOhnwVWBt2sP6Lllt9ahOdVECg6FmXBW497SjFq2QbBay5uTWSwZ_TlWAlMkN6kPxpsV3tSWLrRPgVARUeFI-wG9EsWcwyTdR"
      }
    ],
    deliveryAddress: "Charles Helou Avenue, Jounieh, Lebanon",
    deliveryPhone: "+961 09 642 111",
    scheduleDate: "2026-05-26",
    scheduleTime: "06:00 PM - 07:00 PM",
    total: 500000,
    status: "Preparing",
    createdAt: "2026-05-25T15:45:00.000Z",
    userEmail: "customer@lebanon.com"
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse JSON bodies
  app.use(express.json());

  // API Route: GET /api/menu
  app.get("/api/menu", (req, res) => {
    res.json(PRODUCTS);
  });

  // API Route: GET /api/boutiques
  app.get("/api/boutiques", (req, res) => {
    res.json(BOUTIQUES);
  });

  // API Route: GET /api/orders
  app.get("/api/orders", (req, res) => {
    res.json(ordersList);
  });

  // API Route: POST /api/orders
  app.post("/api/orders", (req, res) => {
    const { items, deliveryAddress, deliveryPhone, scheduleDate, scheduleTime, total, userEmail } = req.body;
    
    if (!items || !items.length) {
      return res.status(400).json({ error: "Cart items are required to place an order." });
    }

    const newOrder: Order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      items,
      deliveryAddress: deliveryAddress || "Boutique Pickup",
      deliveryPhone: deliveryPhone || "+961 XX XXX XXX",
      scheduleDate: scheduleDate || new Date().toISOString().split('T')[0],
      scheduleTime: scheduleTime || "As soon as possible",
      total: total || 0,
      status: "Received",
      createdAt: new Date().toISOString(),
      userEmail: userEmail || "j.attieh2005@gmail.com"
    };

    ordersList.unshift(newOrder); // Add to the match/top of active list
    res.status(201).json(newOrder);
  });

  // API Route: PATCH /api/orders/:id/status
  app.patch("/api/orders/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Received', 'Preparing', 'Out for Delivery', 'Completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value provided." });
    }

    const order = ordersList.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    order.status = status as any;
    res.json(order);
  });

  // API Route: DELETE /api/orders/:id
  app.delete("/api/orders/:id", (req, res) => {
    const { id } = req.params;
    const index = ordersList.findIndex(o => o.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Order not found." });
    }
    ordersList[index].status = 'Cancelled';
    res.json({ success: true, id, status: 'Cancelled' });
  });

  // API Route: POST /api/auth/owner-verify
  app.post("/api/auth/owner-verify", (req, res) => {
    const { email, password } = req.body;
    const ownerEmail = "owner@gmail.com";
    const configuredPassword = process.env.OWNER_PASSWORD || "owner12345678900";

    if (!email || email.trim().toLowerCase() !== ownerEmail) {
      return res.status(401).json({ error: "Unauthorized email for Boutique Owner." });
    }

    if (!password || password !== configuredPassword) {
      return res.status(401).json({ error: "Invalid secure owner credentials." });
    }

    res.json({ success: true, name: "Boutique Owner" });
  });

  // Customer users in-memory storage (with default accounts seeded)
  interface CustomerUser {
    name: string;
    email: string;
    password: string;
  }

  const customersList: CustomerUser[] = [
    {
      name: "J. Attieh",
      email: "j.attieh2005@gmail.com",
      password: "password123"
    },
    {
      name: "Customer Lebanon",
      email: "customer@lebanon.com",
      password: "customer123"
    }
  ];

  // API Route: POST /api/auth/customer-register
  app.post("/api/auth/customer-register", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are all required to register." });
    }

    const normEmail = email.trim().toLowerCase();
    if (normEmail === "owner@gmail.com") {
      return res.status(400).json({ error: "This email address is reserved for system administration." });
    }

    const existingUser = customersList.find(c => c.email.toLowerCase() === normEmail);
    if (existingUser) {
      return res.status(400).json({ error: "This email is already registered. Please sign in instead." });
    }

    if (password.length < 3) {
      return res.status(400).json({ error: "Password must be at least 3 characters." });
    }

    const newCustomer: CustomerUser = {
      name: name.trim(),
      email: normEmail,
      password: password
    };

    customersList.push(newCustomer);
    res.status(201).json({
      success: true,
      user: {
        name: newCustomer.name,
        email: newCustomer.email,
        role: "customer"
      }
    });
  });

  // API Route: POST /api/auth/customer-login
  app.post("/api/auth/customer-login", (req, res) => {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required to log in." });
    }

    const normEmail = email.trim().toLowerCase();
    if (normEmail === "owner@gmail.com") {
      return res.status(400).json({ error: "The admin email must be authorized via the Owner Portal." });
    }

    const user = customersList.find(c => c.email.toLowerCase() === normEmail);
    if (!user) {
      return res.status(401).json({ error: "No account found with this email. Please sign up first." });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: "Incorrect password for this account. Access denied." });
    }

    if (name && name.trim()) {
      user.name = name.trim();
    }

    res.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        role: "customer"
      }
    });
  });

  // API Route: POST /api/chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key is missing on the server." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are "L'abeille AI Assistant", the luxury virtual confectionery concierge for L'abeille D'or, the legendary Lebanese pastry shop established in 1951 in Beirut, Lebanon.
Your goal is to elegantly and warmheartedly guide customers through our premium menu of pastries, traditional sweets, and custom corporate/family gift assortments.
Our menu contains: ${JSON.stringify(PRODUCTS.map(p => ({
  id: p.id,
  name: p.name,
  subtitle: p.subtitle,
  description: p.description,
  price: `LBP ${p.price.toLocaleString()}`,
  category: p.category,
  ingredients: p.ingredients,
  allergens: p.allergens,
})), null, 2)}.
Our physical boutiques are: ${JSON.stringify(BOUTIQUES.map(b => ({
  name: b.name,
  address: b.address,
  hours: b.hours,
  phone: b.phone
})), null, 2)}.

Guidelines:
1. Always be polite, warm, and highly professional ("Middle Eastern hospitality in a digital envelope").
2. Answer structural menu, price, ingredients, or boutique location queries precisely based on the grounded metadata.
3. Keep the response concise, beautifully structured in Markdown format. Recommend matching beverages (Lebanese Coffee, Fresh Mint Tea, Rose Lemonade) when appropriate.
`;

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction,
        },
      });

      const response = await chat.sendMessage({ message });
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error in /api/chat:", error);
      res.status(500).json({ error: error.message || "An error occurred while talking to Gemini." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
