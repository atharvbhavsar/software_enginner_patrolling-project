const mongoose = require('mongoose');

const checkpointSchema = new mongoose.Schema({
    name: { type: String, required: true },
    qrCode: { type: String, unique: true, required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    description: { type: String },
    order: { type: Number }, 
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Checkpoint', checkpointSchema);
