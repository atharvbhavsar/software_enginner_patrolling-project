const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    alertType: { 
        type: String, 
        enum: ['Panic', 'Missed Checkpoint', 'Incident', 'System'],
        required: true
    },
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: { type: String, required: true },
    location: {
        latitude: { type: Number },
        longitude: { type: Number }
    },
    createdAt: { type: Date, default: Date.now },
    acknowledgedAt: { type: Date },
    status: { 
        type: String, 
        enum: ['Active', 'Acknowledged', 'Resolved'],
        default: 'Active'
    },
    priority: { 
        type: String, 
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
    }
});

module.exports = mongoose.model('Alert', alertSchema);
