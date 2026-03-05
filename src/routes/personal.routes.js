const express = require('express');
const Staff = require('../models/Staff');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/personal - Listar todo el personal
router.get('/', async (req, res) => {
  try {
    const { search, area, activo } = req.query;
    let filter = {};
    
    if (activo !== undefined) filter.activo = activo === 'true';
    if (area) filter.area = area;
    if (search) {
      filter.$or = [
        { nombres: { $regex: search, $options: 'i' } },
        { cargo: { $regex: search, $options: 'i' } },
        { cedula: { $regex: search, $options: 'i' } }
      ];
    }

    const staff = await Staff.find(filter).sort({ orden: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener personal' });
  }
});

// GET /api/personal/:id
router.get('/:id', async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ error: 'Personal no encontrado' });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener personal' });
  }
});

// POST /api/personal - Crear personal y auto-crear usuario
router.post('/', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'TALENTO_HUMANO'), async (req, res) => {
  try {
    const staff = new Staff(req.body);
    await staff.save();

    // Auto-crear usuario si tiene email y cedula
    if (req.body.email && req.body.cedula) {
      const existingUser = await User.findOne({ email: req.body.email.toLowerCase() });
      if (!existingUser) {
        const newUser = new User({
          name: req.body.nombres,
          email: req.body.email.toLowerCase(),
          password: req.body.cedula, // La cédula como contraseña inicial
          role: req.body.rolUsuario || 'INSPECTOR',
          active: true
        });
        await newUser.save();
        console.log(`✅ Usuario creado automáticamente para ${req.body.nombres} (${req.body.email})`);
      }
    }

    res.status(201).json(staff);
  } catch (error) {
    res.status(400).json({ error: 'Error al crear personal', details: error.message });
  }
});

// PUT /api/personal/:id
router.put('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'TALENTO_HUMANO'), async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!staff) return res.status(404).json({ error: 'Personal no encontrado' });
    res.json(staff);
  } catch (error) {
    res.status(400).json({ error: 'Error al actualizar personal', details: error.message });
  }
});

// DELETE /api/personal/:id
router.delete('/:id', auth, authorize('SUPERADMIN', 'ADMIN_OPERATIVO', 'TALENTO_HUMANO'), async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ error: 'Personal no encontrado' });
    res.json({ message: 'Personal eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar personal' });
  }
});

module.exports = router;
