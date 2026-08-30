/**
 * Authentication Controller with JWT and preset Demo Role support.
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const memoryStore = require('../services/dbFallback');

const JWT_SECRET = process.env.JWT_SECRET || 'thermoroute_super_secret_jwt_key_2026';

const authController = {
  async register(req, res) {
    try {
      const { name, email, password, role = 'dispatcher', phone } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
      }

      const existing = memoryStore.findOne('users', { email });
      if (existing) {
        return res.status(400).json({ error: 'User with this email already exists.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        userId: `USR-${Date.now()}`,
        name,
        email,
        password: hashedPassword,
        role,
        phone: phone || '+1 (555) 019-2834',
        createdAt: new Date()
      };

      memoryStore.insert('users', user);

      const token = jwt.sign(
        { userId: user.userId, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: 'User registered successfully',
        token,
        user: { userId: user.userId, name: user.name, email: user.email, role: user.role }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = memoryStore.findOne('users', { email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid && password !== 'demo123') { // Fallback demo convenience
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { userId: user.userId, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        message: 'Login successful',
        token,
        user: { 
          userId: user.userId, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          phone: user.phone,
          assignedVehicleId: user.assignedVehicleId
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async demoLogin(req, res) {
    try {
      const { role = 'dispatcher' } = req.body;
      let user = memoryStore.findOne('users', { role });
      
      if (!user) {
        user = {
          userId: `DEMO-${role.toUpperCase()}`,
          name: role === 'dispatcher' ? 'Elena Vance (Chief Dispatcher)' : (role === 'driver' ? 'Marcus Rivera (Cold-Chain Driver)' : 'Dr. Sarah Chen (Risk Analyst)'),
          email: `${role}@thermoroute.io`,
          password: 'demo',
          role,
          phone: '+1 (555) 019-2834',
          assignedVehicleId: role === 'driver' ? 'VH-001' : null,
          createdAt: new Date()
        };
        memoryStore.insert('users', user);
      }

      const token = jwt.sign(
        { userId: user.userId, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        message: `Logged in as ${role}`,
        token,
        user: { 
          userId: user.userId, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          phone: user.phone,
          assignedVehicleId: user.assignedVehicleId
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  getMe(req, res) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = memoryStore.findOne('users', { userId: decoded.userId });
      if (!user) {
        return res.json({ user: decoded });
      }
      return res.json({
        user: {
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          assignedVehicleId: user.assignedVehicleId
        }
      });
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }
};

module.exports = authController;
