const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/estudiantes
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM estudiantes ORDER BY id');
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar estudiantes' });
  }
});

// GET /api/estudiantes/:id
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'El ID debe ser un entero positivo' });
  }

  try {
    const result = await db.query(
      'SELECT * FROM estudiantes WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al consultar el estudiante' });
  }
});

// POST /api/estudiantes
router.post('/', async (req, res) => {
  const { nombre, email, carrera } = req.body;
  if (![nombre, email, carrera].every(
    value => typeof value === 'string' && value.trim()
  )) {
    return res.status(400).json({
      error: 'nombre, email y carrera son obligatorios',
    });
  }

  try {
    const result = await db.query(
      `INSERT INTO estudiantes (nombre, email, carrera)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nombre.trim(), email.trim(), carrera.trim()]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ese correo ya está registrado' });
    }
    return res.status(500).json({ error: 'Error al crear el estudiante' });
  }
});

// PUT /api/estudiantes/:id
router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { nombre, email, carrera } = req.body;
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'El ID debe ser un entero positivo' });
  }
  if (![nombre, email, carrera].every(
    value => typeof value === 'string' && value.trim()
  )) {
    return res.status(400).json({
      error: 'nombre, email y carrera son obligatorios',
    });
  }

  try {
    const result = await db.query(
      `UPDATE estudiantes
       SET nombre = $1, email = $2, carrera = $3
       WHERE id = $4
       RETURNING *`,
      [nombre.trim(), email.trim(), carrera.trim(), id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ese correo ya está registrado' });
    }
    return res.status(500).json({ error: 'Error al actualizar el estudiante' });
  }
});

// DELETE /api/estudiantes/:id
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'El ID debe ser un entero positivo' });
  }

  try {
    const result = await db.query(
      'DELETE FROM estudiantes WHERE id = $1 RETURNING id',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    return res.status(200).json({ message: 'Estudiante eliminado' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al eliminar el estudiante' });
  }
});

module.exports = router;
