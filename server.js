// FoodExpress - Node.js HTTP server (no external dependencies)
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const restaurants = [
  {
    id: 1, name: "Spice Garden", cuisine: "Indian",
    description: "Comforting Indian favourites",
    image: "/public/images/paneer.jpg",
    menu: [
      { item: "Paneer Butter Masala", price: 220 },
      { item: "Butter Naan", price: 40 },
      { item: "Veg Biryani", price: 180 }
    ]
  },
  {
    id: 2, name: "Pizza Point", cuisine: "Italian",
    description: "Freshly baked pizza and sides",
    image: "/public/images/pizza.jpg",
    menu: [
      { item: "Margherita", price: 250 },
      { item: "Garlic Bread", price: 120 }
    ]
  },
  {
    id: 3, name: "Dosa Corner", cuisine: "South Indian",
    description: "Crispy dosas and breakfast classics",
    image: "/public/images/dosa.jpg",
    menu: [
      { item: "Masala Dosa", price: 90 },
      { item: "Idli (2 pcs)", price: 50 }
    ]
  }
];

const orders = [];
let nextId = 101;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function readBody(req, callback) {
  let raw = "";
  req.on("data", chunk => {
    raw += chunk;
    if (raw.length > 1_000_000) {
      req.destroy();
    }
  });
  req.on("end", () => {
    try {
      callback(JSON.parse(raw || "{}"));
    } catch {
      callback(null);
    }
  });
}

function serveStatic(req, res, pathname) {
  const relativePath = pathname === "/" ? "public/index.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(__dirname, relativePath);

  // Only serve files inside this project folder.
  if (!filePath.startsWith(path.resolve(__dirname) + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("File not found");
    }
    const type = mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const parts = url.pathname.split("/").filter(Boolean);

  // Frontend files and local images
  if (req.method === "GET" &&
      (url.pathname === "/" || url.pathname.startsWith("/public/"))) {
    return serveStatic(req, res, url.pathname);
  }

  // GET /api/restaurants
  if (req.method === "GET" && url.pathname === "/api/restaurants") {
    return send(res, 200, restaurants.map(({ menu, ...restaurant }) => restaurant));
  }

  // GET /api/restaurants/:id/menu
  if (req.method === "GET" &&
      parts[0] === "api" && parts[1] === "restaurants" &&
      parts[3] === "menu" && parts.length === 4) {
    const restaurant = restaurants.find(item => item.id === Number(parts[2]));
    return restaurant
      ? send(res, 200, restaurant.menu)
      : send(res, 404, { error: "Restaurant not found" });
  }

  // POST /api/orders
  if (req.method === "POST" && url.pathname === "/api/orders") {
    return readBody(req, body => {
      if (!body) return send(res, 400, { error: "Invalid JSON request body" });

      const restaurant = restaurants.find(item => item.id === Number(body.restaurantId));
      if (!restaurant) return send(res, 404, { error: "Restaurant not found" });

      if (!Array.isArray(body.items) || body.items.length === 0 ||
          typeof body.address !== "string" || !body.address.trim()) {
        return send(res, 400, { error: "Items and delivery address are required" });
      }

      let total = 0;
      const orderItems = [];

      for (const line of body.items) {
        const menuItem = restaurant.menu.find(item => item.item === line.item);
        const qty = Number(line.qty);

        if (!menuItem || !Number.isInteger(qty) || qty < 1 || qty > 50) {
          return send(res, 400, { error: `Invalid item or quantity: ${line.item || "unknown"}` });
        }

        total += menuItem.price * qty;
        orderItems.push({ item: menuItem.item, price: menuItem.price, qty });
      }

      const order = {
        orderId: nextId++,
        restaurantId: restaurant.id,
        restaurant: restaurant.name,
        items: orderItems,
        total,
        address: body.address.trim(),
        status: "Placed",
        createdAt: new Date().toISOString()
      };

      orders.push(order);
      return send(res, 201, order);
    });
  }

  // GET /api/orders/:id
  if (req.method === "GET" &&
      parts[0] === "api" && parts[1] === "orders" &&
      parts.length === 3) {
    const order = orders.find(item => item.orderId === Number(parts[2]));
    return order
      ? send(res, 200, order)
      : send(res, 404, { error: "Order not found. Check the Order ID." });
  }

  send(res, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`\nFoodExpress is running at http://localhost:${PORT}`);
  console.log("Press Ctrl+C to stop the server.\n");
});
