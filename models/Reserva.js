const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema(
  {
    huesped: {
      type: String,
      required: true,
      trim: true,
    },
    habitacion: {
      type: String,
      required: true,
      trim: true,
    },
    fecha_entrada: {
      type: Date,
      required: true,
    },
    estado: {
      type: String,
      default: 'Pendiente',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reserva', reservaSchema);