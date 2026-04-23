const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
    incidentNumber: { type: String, unique: true }, // Auto-generated INC-001
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    incidentType: { 
        type: String, 
        enum: ['Suspicious Activity', 'Property Damage', 'Unauthorized Access', 'Medical Emergency', 'Other'],
        required: true
    },
    severity: { 
        type: String, 
        enum: ['Low', 'Medium', 'High', 'Critical'],
        required: true
    },
    location: {
        latitude: { type: Number },
        longitude: { type: Number },
        address: { type: String }
    },
    photos: [{ type: String }],
    reportedAt: { type: Date, default: Date.now },
    status: { 
        type: String, 
        enum: ['Reported', 'Acknowledged', 'Resolved', 'Closed'],
        default: 'Reported'
    },
    resolvedAt: { type: Date },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String }
});

// Auto-generate incident number pre-save
incidentSchema.pre('save', async function(next) {
    if (!this.incidentNumber) {
        const count = await mongoose.model('Incident').countDocuments();
        this.incidentNumber = `INC-${String(count + 1).padStart(3, '0')}`;
    }
    next();
});

module.exports = mongoose.model('Incident', incidentSchema);
