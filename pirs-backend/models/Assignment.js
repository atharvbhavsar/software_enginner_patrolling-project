const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
    supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    shiftType: { type: String, enum: ['Morning', 'Afternoon', 'Night'], required: true },
    status: { 
        type: String, 
        enum: ['Scheduled', 'Active', 'Completed', 'Cancelled'],
        default: 'Scheduled'
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Assignment', assignmentSchema);
