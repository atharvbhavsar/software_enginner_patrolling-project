const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { 
        type: String, 
        enum: ['Login', 'Create', 'Update', 'Delete', 'Report', 'Scan'],
        required: true 
    },
    targetType: { 
        type: String, 
        enum: ['User', 'Route', 'Incident', 'Patrol', 'System'],
        required: true
    },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    details: { type: String },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now },
    status: { type: String, enum: ['Success', 'Failed'], default: 'Success' }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
