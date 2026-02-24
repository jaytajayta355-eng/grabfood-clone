import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('food_delivery.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'restaurant_owner', 'customer', 'rider')) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    owner_id INTEGER NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image_url TEXT,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,
    rider_id INTEGER,
    status TEXT CHECK(status IN ('pending', 'accepted', 'cooking', 'delivering', 'completed')) DEFAULT 'pending',
    total_price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    FOREIGN KEY (rider_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    menu_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (menu_id) REFERENCES menus(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as any;
if (userCount.count === 0) {
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.default.hash('password123', 10);

  // Create Users
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Admin User', 'admin@example.com', hashedPassword, 'admin');
  const ownerResult = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Restaurant Owner', 'owner@example.com', hashedPassword, 'restaurant_owner');
  const ownerId = ownerResult.lastInsertRowid;
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Rider User', 'rider@example.com', hashedPassword, 'rider');
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Customer User', 'customer@example.com', hashedPassword, 'customer');

  // Create Restaurants
  const restaurants = [
    {
      name: 'Green Garden Thai Cuisine',
      description: 'Authentic Thai food made with fresh organic ingredients from our local garden.',
      image_url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80',
      owner_id: ownerId
    },
    {
      name: 'The Burger Joint',
      description: 'Juicy, flame-grilled burgers with premium wagyu beef and homemade sauces.',
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      owner_id: ownerId
    },
    {
      name: 'Sushi Master',
      description: 'Traditional Japanese sushi and sashimi prepared by master chefs with fresh catch of the day.',
      image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
      owner_id: ownerId
    },
    {
      name: 'Pasta Palace',
      description: 'Homemade Italian pasta and wood-fired pizzas in a cozy, rustic atmosphere.',
      image_url: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?auto=format&fit=crop&w=800&q=80',
      owner_id: ownerId
    }
  ];

  for (const res of restaurants) {
    const result = db.prepare('INSERT INTO restaurants (name, description, image_url, owner_id) VALUES (?, ?, ?, ?)').run(res.name, res.description, res.image_url, res.owner_id);
    const restaurantId = result.lastInsertRowid;

    // Create Menus for each restaurant
    if (res.name === 'Green Garden Thai Cuisine') {
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Pad Thai', 'Classic stir-fried rice noodles with shrimp, tofu, and peanuts.', 120, 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=400&q=80');
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Tom Yum Goong', 'Spicy and sour soup with jumbo prawns and lemongrass.', 180, 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&w=400&q=80');
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Green Curry Chicken', 'Rich and creamy green curry with tender chicken and Thai eggplant.', 150, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=400&q=80');
    } else if (res.name === 'The Burger Joint') {
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Signature Wagyu Burger', 'Double wagyu patty, truffle mayo, and caramelized onions.', 320, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80');
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Crispy Chicken Burger', 'Buttermilk fried chicken with spicy slaw and pickles.', 240, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80');
    } else if (res.name === 'Sushi Master') {
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Salmon Sashimi Set', 'Premium Norwegian salmon slices served with fresh wasabi.', 450, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80');
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Dragon Roll', 'Eel and cucumber roll topped with avocado and unagi sauce.', 380, 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=400&q=80');
    } else if (res.name === 'Pasta Palace') {
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Truffle Carbonara', 'Creamy pasta with fresh black truffle and crispy pancetta.', 290, 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?auto=format&fit=crop&w=400&q=80');
      db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurantId, 'Margherita Pizza', 'Wood-fired pizza with San Marzano tomatoes and buffalo mozzarella.', 260, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80');
    }
  }
}

export default db;
