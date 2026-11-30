const Reserva = require('../models/Reserva');

// GET /api/reservas - Obtener todas las reservas
const obtenerReservas = async (req, res) => {
  try {
    const reservas = await Reserva.find().sort({ createdAt: -1 });
    return res.status(200).json(reservas);
  } catch (error) {
    console.error('Error al obtener reservas:', error.message);
    return res.status(500).json({ mensaje: 'Error al obtener reservas' });
  }
};

// POST /api/reservas - Crear una nueva reserva
const crearReserva = async (req, res) => {
  const { huesped, habitacion, fecha_entrada, estado } = req.body;

  if (!huesped || !habitacion || !fecha_entrada) {
    return res.status(400).json({ mensaje: 'Faltan datos obligatorios' });
  }

  try {
    const nuevaReserva = new Reserva({
      huesped,
      habitacion,
      fecha_entrada,
      estado: estado || 'Pendiente',
    });

    const reservaGuardada = await nuevaReserva.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('nueva_reserva', {
        id: reservaGuardada._id,
        huesped: reservaGuardada.huesped,
        habitacion: reservaGuardada.habitacion,
      });
    }

    return res.status(201).json({
      mensaje: 'Reserva creada exitosamente',
      id: reservaGuardada._id,
      reserva: reservaGuardada,
    });
  } catch (error) {
    console.error('Error al crear reserva:', error.message);
    return res.status(500).json({ mensaje: 'Error interno al crear reserva' });
  }
};

module.exports = {
  obtenerReservas,
  crearReserva,
};