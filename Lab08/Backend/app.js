const db = require('./db');
const express = require('express');
const path = require('path');
const studentRoutes = require('./routes/studentRoutes');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Middleware propio Logger
app.use((req, res, next) => {
    console.log(
        `[${new Date().toISOString()}] ${req.method} en ${req.url}`
    );
    next();
});

app.use('/api/estudiantes', studentRoutes);
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

db.query('SELECT NOW()')
  .then(result => console.log('Conectado a PostgreSQL:', result.rows[0]))
  .catch(error => console.error('Error de conexión:', error.message));

app.listen(port, () => {
  console.log(`Servidor ejecutándose en el puerto ${port}`);
});
