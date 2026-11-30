// Cargar las variables de entorno desde el archivo .env
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const Producto = require('./models/Producto')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// Conexión a MongoDB (la URI viene del archivo .env)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(error => console.log('Error al conectar a MongoDB:', error.message))

// Responde según el tipo de error de Mongoose:
// CastError = id con formato inválido, ValidationError = faltan campos o datos inválidos
function manejarError(error, res) {
    if (error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'Id no valido' })
    }
    if (error.name === 'ValidationError') {
        return res.status(400).json({ mensaje: 'Datos invalidos: nombre, descripcion y precio son obligatorios y el precio no puede ser negativo' })
    }
    res.status(500).json({ mensaje: 'Error del servidor' })
}

// Verifica que lleguen los tres campos obligatorios en el body
function camposCompletos({ nombre, descripcion, precio } = {}) {
    return nombre && descripcion && precio !== undefined && precio !== null && precio !== ''
}

// GET - Listar todos los productos
app.get('/productos', async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        manejarError(error, res)
    }
})

// GET - Obtener un producto por id
app.get('/productos/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }
        res.json(producto)
    } catch (error) {
        manejarError(error, res)
    }
})

// POST - Crear un producto
app.post('/productos', async (req, res) => {
    try {
        if (!camposCompletos(req.body)) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }
        const { nombre, descripcion, precio } = req.body
        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
        res.status(201).json(nuevoProducto)
    } catch (error) {
        manejarError(error, res)
    }
})

// PUT - Actualizar un producto
app.put('/productos/:id', async (req, res) => {
    try {
        if (!camposCompletos(req.body)) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }
        const { nombre, descripcion, precio } = req.body
        // new: true devuelve el producto ya actualizado; runValidators aplica las validaciones del schema
        const actualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )
        if (!actualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }
        res.status(200).json(actualizado)
    } catch (error) {
        manejarError(error, res)
    }
})

// DELETE - Eliminar un producto
app.delete('/productos/:id', async (req, res) => {
    try {
        const eliminado = await Producto.findByIdAndDelete(req.params.id)
        if (!eliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }
        res.json({ mensaje: 'Producto eliminado', producto: eliminado })
    } catch (error) {
        manejarError(error, res)
    }
})

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
