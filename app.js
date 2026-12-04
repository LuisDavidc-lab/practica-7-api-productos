// Cargar las variables de entorno desde el archivo .env
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const app = express()
const PORT = process.env.PORT || 3000

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json())

// Conexión a MongoDB (la URI viene del archivo .env)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(error => console.log('Error al conectar a MongoDB:', error.message))

// Montaje de las rutas: app.js ya no contiene la lógica de cada operación
app.use('/auth', require('./routes/authRoutes'))
app.use('/productos', require('./routes/productoRoutes'))

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
