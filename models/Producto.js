const mongoose = require('mongoose')

// Schema del producto: define los campos y sus validaciones
const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },
    // El precio es obligatorio y no puede ser negativo
    precio: { type: Number, required: true, min: 0 }
})

// Exportar el modelo (la colección en MongoDB será "productos")
module.exports = mongoose.model('Producto', productoSchema)
