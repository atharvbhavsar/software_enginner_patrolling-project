const mongoose = require('mongoose');

const patrolSchema = new mongoose.Schema({
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
    status: { type: String, enum: ['Active', 'Completed', 'Paused'], default: 'Active' },
    checkpointsCompleted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Checkpoint' }],
    totalCheckpoints: { type: Number, default: 0 },
    duration: { type: Number }, // in minutes
    currentLocation: {
        latitude: Number,
        longitude: Number,
        timestamp: Date
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now },
    completedAt: { type: Date }
});

module.exports = mongoose.model('Patrol', patrolSchema);
