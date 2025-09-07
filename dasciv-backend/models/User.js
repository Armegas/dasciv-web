const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'El nombre de usuario es obligatorio'],
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria'],
        minlength: 6
  },
  email: {
    type: String,
    required: [true, 'El correo es obligatorio'],
    unique: true,
    trim: true,
    lowercase: true
  },
  cedula: { type: String, trim: true, unique: true, sparse: true },
  age: { type: Number },
  gender: { type: String, enum: ['Masculino', 'Femenino', 'Otro', 'Prefiero no decirlo'] },
  educationLevel: { type: String },
  currentCareer: { type: String },
  phone: { type: String, trim: true },
  country: { type: String, trim: true },
  careerToStudy: {
    type: String,
    required: true,
    enum: ['Data Science', 'Ciberseguridad', 'Data Engineer', 'Engineer Full stack', 'Data Analytics']
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'superadmin'],
    default: 'user'
  },
  bootcampStartDate: {
    type: Date,
    default: Date.now
  }
}, {
    timestamps: true
});

// Middleware para hashear la contraseña antes de guardar
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

module.exports = mongoose.model('User', UserSchema);
