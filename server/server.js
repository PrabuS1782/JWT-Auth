import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

dotenv.config();

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: false }));
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// In-memory demo DB (replace with real DB in production)
const users = []; // { id, name, email, passwordHash }
const products = [
  { id: 'p1', name: 'Wireless Mouse', price: 899, description: '2.4Ghz ergonomic mouse' },
  { id: 'p2', name: 'Mechanical Keyboard', price: 3499, description: 'Blue switches, RGB' },
  { id: 'p3', name: 'USB-C Hub', price: 1499, description: 'HDMI + USB 3.0 + PD' },
  { id: 'p4', name: 'Noise-Cancelling Headphones', price: 5999, description: 'Over-ear, 35h battery' }
];

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Missing token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Auth API running' });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = { id: uuid(), name, email: email.toLowerCase(), passwordHash };
    users.push(newUser);

    return res.status(201).json({ message: 'Registered successfully' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = users.find(u => u.email === email.toLowerCase());
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken({ id: user.id, email: user.email });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Protected products endpoint
app.get('/api/products', authMiddleware, (req, res) => {
  return res.json({ products });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
