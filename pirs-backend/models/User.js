const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // hashed using bcrypt
    role: { type: String, enum: ['Guard', 'Supervisor', 'Admin'], required: true },
    phone: { type: String },
    employeeId: { type: String, unique: true },
    assignedRoutes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Route' }],
    status: { type: String, enum: ['Active', 'Inactive', 'OnLeave'], default: 'Active' },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date }
});

module.exports = mongoose.model('User', userSchema);
