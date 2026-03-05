const db = require('../config/database');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');

const register = (req, res) => {
  const { email, password, name, phone, role } = req.body;

  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!['customer', 'driver'].includes(role)) {
    return res.status(400).json({ error: 'Role must be customer or driver' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const sql = `
    INSERT INTO users (email, password, name, phone, role)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [email, hashedPassword, name, phone || null, role], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    const user = { id: this.lastID, email, name, phone, role };
    const token = generateToken(user);
    res.status(201).json({ message: 'User registered successfully', user, token });
  });
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const sql = 'SELECT * FROM users WHERE email = ?';

  db.get(sql, [email], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    delete user.password;
    const token = generateToken(user);
    res.json({ message: 'Login successful', user, token });
  });
};

const getProfile = (req, res) => {
  const sql = 'SELECT id, email, name, phone, role, is_online, rating, total_deliveries, total_earnings, created_at FROM users WHERE id = ?';
  
  db.get(sql, [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
};

const updateProfile = (req, res) => {
  const { name, phone } = req.body;
  const sql = 'UPDATE users SET name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  
  db.run(sql, [name, phone, req.user.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const selectSql = 'SELECT id, email, name, phone, role, is_online, rating, total_deliveries, total_earnings FROM users WHERE id = ?';
    db.get(selectSql, [req.user.id], (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(user);
    });
  });
};

const toggleOnline = (req, res) => {
  const { is_online } = req.body;
  const sql = 'UPDATE users SET is_online = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  
  db.run(sql, [is_online ? 1 : 0, req.user.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: is_online ? 'Driver is now online' : 'Driver is now offline' });
  });
};

module.exports = { register, login, getProfile, updateProfile, toggleOnline };
