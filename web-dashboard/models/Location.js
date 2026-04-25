const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patrolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patrol' },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    accuracy: { type: Number },
    timestamp: { type: Date, default: Date.now },
    address: { type: String },
    speed: { type: Number }
});

module.exports = mongoose.model('Location', locationSchema);
