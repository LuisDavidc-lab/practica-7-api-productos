const mongoose = require('mongoose')

// Schema de usuario: el email es único y la contraseña se guarda ya encriptada (bcrypt)
const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
})

module.exports = mongoose.model('Usuario', usuarioSchema)
