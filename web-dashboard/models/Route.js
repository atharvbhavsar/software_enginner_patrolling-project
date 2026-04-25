const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    checkpoints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Checkpoint' }],
    totalCheckpoints: { type: Number, default: 0 },
    estimatedDuration: { type: Number }, // in minutes
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update timestamp
routeSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Route', routeSchema);
