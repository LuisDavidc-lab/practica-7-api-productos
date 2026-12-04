const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// POST /auth/registro - Registrar un usuario nuevo
const registrar = async (req, res) => {
    try {
        const { nombre, email, password } = req.body || {}

        // Los tres campos son obligatorios (y deben ser texto)
        if (!nombre || !email || !password ||
            typeof nombre !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ mensaje: 'Los campos nombre, email y password son obligatorios' })
        }

        const emailLimpio = email.trim().toLowerCase()

        // Si ya existe un usuario con ese email, responde 409
        const existente = await Usuario.findOne({ email: emailLimpio })
        if (existente) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        // Nunca se guarda la contraseña en texto plano: se encripta con bcrypt
        const passwordEncriptada = await bcrypt.hash(password, 10)

        const usuario = await Usuario.create({
            nombre: nombre.trim(),
            email: emailLimpio,
            password: passwordEncriptada
        })

        // Se responde SIN la contraseña (ni siquiera encriptada)
        res.status(201).json({
            mensaje: 'Usuario registrado',
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email }
        })
    } catch (error) {
        // 11000 = email duplicado detectado por el índice único de MongoDB
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: 'Datos invalidos' })
        }
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

// POST /auth/login - Iniciar sesión y recibir el token JWT
const login = async (req, res) => {
    try {
        const { email, password } = req.body || {}

        if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ mensaje: 'Los campos email y password son obligatorios' })
        }

        const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })

        // Mismo mensaje si el email no existe o la contraseña es incorrecta,
        // para no revelar si el correo está registrado
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }
        const passwordCorrecta = await bcrypt.compare(password, usuario.password)
        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Token firmado con la clave del .env, con el id del usuario y expiración de 1 hora
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email }
        })
    } catch (error) {
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

module.exports = { registrar, login }
