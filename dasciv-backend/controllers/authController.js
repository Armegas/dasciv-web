const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- Helper para calcular el progreso ---
const calculateProgress = (startDate) => {
    if (!startDate) return 0;
    const bootcampDurationDays = 180;
    const endDate = new Date(startDate);
    endDate.setDate(new Date(startDate).getDate() + bootcampDurationDays);
    const today = new Date();

    if (today < startDate) return 0;
    if (today >= endDate) return 100;

    const totalDuration = endDate.getTime() - new Date(startDate).getTime();
    const elapsedDuration = today.getTime() - new Date(startDate).getTime();
    
    return Math.floor((elapsedDuration / totalDuration) * 100);
};

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { 
            username, 
            password,
            email,
            cedula,
            age,
            gender,
            educationLevel,
            currentCareer,
            phone,
            country,
            careerToStudy
        } = req.body;
        // La fecha de inicio del bootcamp se establece por defecto en el modelo
        // Crear y guardar el nuevo usuario (la contraseña se hashea en el modelo)
        const user = await User.create({
            username, 
            password,
            email,
            cedula,
            age,
            gender,
            educationLevel,
            currentCareer,
            phone,
            country,
            careerToStudy
        });

        res.status(201).json({ success: true, message: 'Usuario registrado exitosamente' });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al registrar el usuario', error: error.message });
    }
};

// @desc    Iniciar sesión
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Verificar si el usuario existe
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
        }

        // Verificar la contraseña
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
        }

        // Crear y firmar el token JWT
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: '1d' // El token expira en 1 día
        });

        res.status(200).json({ success: true, token });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
    }
};

// @desc    Obtener el perfil del usuario autenticado
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    // req.user.id es añadido por el middleware verifyToken
    const user = await User.findById(req.user.id).select('-password'); // .select('-password') para no enviar el hash
    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    // Convertimos a objeto para añadir el progreso
    const userObject = user.toObject();
    userObject.progressPercentage = calculateProgress(user.bootcampStartDate);

    res.status(200).json({ success: true, data: userObject });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
  }
};

// @desc    Obtener todos los usuarios (solo para administradores)
// @route   GET /api/auth/users
// @access  Admin
exports.getAllUsers = async (req, res) => {
  try {
    // Esta ruta está protegida por el middleware de admin
    const users = await User.find({}).select('-password');

    // Añadimos el progreso a cada usuario
    const usersWithProgress = users.map(user => {
        const userObject = user.toObject();
        userObject.progressPercentage = calculateProgress(user.bootcampStartDate);
        return userObject;
    });
    res.status(200).json({ success: true, count: users.length, data: usersWithProgress });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
};
