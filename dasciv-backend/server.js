const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');

// 1. Cargar variables de entorno PRIMERO
dotenv.config();

// 2. Importar las rutas de la API
const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
const moduleRoutes = require('./routes/modules');
const settingsRoutes = require('./routes/settings');
const userRoutes = require('./routes/users');

// 3. Inicializar la aplicación de Express
// Esta línea es crucial y debe ir antes de cualquier app.use()
const app = express();

// 4. Conectar a la base de datos
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB conectado exitosamente.'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// 5. Configurar los Middlewares
// Estos procesan las peticiones antes de que lleguen a las rutas
app.use(cors()); // Habilita CORS para permitir peticiones desde el frontend
app.use(express.json()); // Permite que Express entienda el formato JSON en el body

// 6. Servir los archivos estáticos del frontend (tu HTML, CSS, JS)
// Express buscará en la carpeta padre ('..') si la URL no coincide con una ruta de la API
app.use(express.static(path.join(__dirname, '..')));

// 7. Definir las rutas de la API
// Todas las rutas en auth.js estarán bajo el prefijo /api/auth
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/users', userRoutes);

// 8. Iniciar el servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
