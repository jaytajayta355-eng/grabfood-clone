import express from 'express';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import db from './db';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// Ensure uploads directory exists
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static('uploads'));

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  const authorize = (roles: string[]) => (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };

  // --- Auth Routes ---
  app.post('/api/auth/register', async (req: any, res: any) => {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run(name, email, hashedPassword, role);
      res.json({ id: result.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/auth/login', async (req: any, res: any) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  });

  // --- User Routes (Admin) ---
  app.get('/api/users', authenticate, authorize(['admin']), (req: any, res: any) => {
    const users = db.prepare('SELECT id, name, email, role FROM users').all();
    res.json(users);
  });

  // --- Restaurant Routes ---
  app.get('/api/restaurants', (req: any, res: any) => {
    const restaurants = db.prepare('SELECT * FROM restaurants').all();
    res.json(restaurants);
  });

  app.post('/api/restaurants', authenticate, authorize(['restaurant_owner', 'admin']), upload.single('image'), (req: any, res: any) => {
    const { name, description } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const ownerId = req.user.id;
    const result = db.prepare('INSERT INTO restaurants (name, description, image_url, owner_id) VALUES (?, ?, ?, ?)').run(name, description, imageUrl, ownerId);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/restaurants/:id', authenticate, authorize(['admin', 'restaurant_owner']), (req: any, res: any) => {
    const { id } = req.params;
    // Check ownership if not admin
    if (req.user.role !== 'admin') {
      const restaurant: any = db.prepare('SELECT owner_id FROM restaurants WHERE id = ?').get(id);
      if (!restaurant || restaurant.owner_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    }
    db.prepare('DELETE FROM restaurants WHERE id = ?').run(id);
    res.json({ success: true });
  });

  // --- Menu Routes ---
  app.get('/api/restaurants/:id/menus', (req: any, res: any) => {
    const menus = db.prepare('SELECT * FROM menus WHERE restaurant_id = ?').all(req.params.id);
    res.json(menus);
  });

  app.post('/api/menus', authenticate, authorize(['restaurant_owner']), upload.single('image'), (req: any, res: any) => {
    const { restaurant_id, name, description, price } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    
    // Verify ownership
    const restaurant: any = db.prepare('SELECT owner_id FROM restaurants WHERE id = ?').get(restaurant_id);
    if (!restaurant || restaurant.owner_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const result = db.prepare('INSERT INTO menus (restaurant_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?)').run(restaurant_id, name, description, price, imageUrl);
    res.json({ id: result.lastInsertRowid });
  });

  // --- Order Routes ---
  app.post('/api/orders', authenticate, authorize(['customer']), (req: any, res: any) => {
    const { restaurant_id, items, total_price } = req.body;
    const customer_id = req.user.id;
    
    const result = db.prepare('INSERT INTO orders (customer_id, restaurant_id, total_price) VALUES (?, ?, ?)').run(customer_id, restaurant_id, total_price);
    const orderId = result.lastInsertRowid;

    const insertItem = db.prepare('INSERT INTO order_items (order_id, menu_id, quantity, price) VALUES (?, ?, ?, ?)');
    for (const item of items) {
      insertItem.run(orderId, item.menu_id, item.quantity, item.price);
    }
    res.json({ id: orderId });
  });

  app.get('/api/orders', authenticate, (req: any, res: any) => {
    let orders;
    if (req.user.role === 'customer') {
      orders = db.prepare('SELECT o.*, r.name as restaurant_name FROM orders o JOIN restaurants r ON o.restaurant_id = r.id WHERE o.customer_id = ? ORDER BY o.created_at DESC').all(req.user.id);
    } else if (req.user.role === 'restaurant_owner') {
      orders = db.prepare('SELECT o.*, r.name as restaurant_name, u.name as customer_name FROM orders o JOIN restaurants r ON o.restaurant_id = r.id JOIN users u ON o.customer_id = u.id WHERE r.owner_id = ? ORDER BY o.created_at DESC').all(req.user.id);
    } else if (req.user.role === 'rider') {
      orders = db.prepare('SELECT o.*, r.name as restaurant_name, u.name as customer_name FROM orders o JOIN restaurants r ON o.restaurant_id = r.id JOIN users u ON o.customer_id = u.id WHERE o.status = "cooking" OR o.rider_id = ? ORDER BY o.created_at DESC').all(req.user.id);
    } else {
      orders = db.prepare('SELECT o.*, r.name as restaurant_name, u.name as customer_name FROM orders o JOIN restaurants r ON o.restaurant_id = r.id JOIN users u ON o.customer_id = u.id ORDER BY o.created_at DESC').all();
    }
    res.json(orders);
  });

  app.patch('/api/orders/:id/status', authenticate, (req: any, res: any) => {
    const { id } = req.params;
    const { status } = req.body;
    const role = req.user.role;

    if (role === 'restaurant_owner') {
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    } else if (role === 'rider') {
      if (status === 'delivering') {
        db.prepare('UPDATE orders SET status = ?, rider_id = ? WHERE id = ?').run(status, req.user.id, id);
      } else {
        db.prepare('UPDATE orders SET status = ? WHERE id = ? AND rider_id = ?').run(status, id, req.user.id);
      }
    }
    res.json({ success: true });
  });


  // --- Search & Discovery ---
  app.get('/api/search', (req: any, res: any) => {
    const { q } = req.query;
    if (!q) return res.json({ restaurants: [], menus: [] });

    const restaurants = db.prepare('SELECT * FROM restaurants WHERE name LIKE ? OR description LIKE ?').all(`%${q}%`, `%${q}%`);
    const menus = db.prepare('SELECT m.*, r.name as restaurant_name FROM menus m JOIN restaurants r ON m.restaurant_id = r.id WHERE m.name LIKE ? OR m.description LIKE ?').all(`%${q}%`, `%${q}%`);
    
    res.json({ restaurants, menus });
  });

  app.get('/api/recommended-menus', (req: any, res: any) => {
    // Just get 6 random menus for recommendation
    const menus = db.prepare('SELECT m.*, r.name as restaurant_name FROM menus m JOIN restaurants r ON m.restaurant_id = r.id ORDER BY RANDOM() LIMIT 6').all();
    res.json(menus);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => res.sendFile(path.resolve('dist/index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
