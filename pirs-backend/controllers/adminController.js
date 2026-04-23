const User = require('../models/User');
const Route = require('../models/Route');
const Assignment = require('../models/Assignment');
const bcrypt = require('bcryptjs');

// === USERS ===
exports.getUsers = async (req, res, next) => {
    try {
        // Handle queries: /api/admin/users?role=Guard&status=Active
        const users = await User.find(req.query).select('-password');
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch(err) { next(err); }
};

exports.createUser = async (req, res, next) => {
    try {
        let user = await User.findOne({ email: req.body.email });
        if (user) return res.status(400).json({ success: false, error: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        req.body.password = await bcrypt.hash(req.body.password || 'Temp1234!', salt);

        user = await User.create(req.body);

        // Socket.io emit
        const io = req.app.get('io');
        if (io) io.to('admins').emit('user_updated', user);

        res.status(201).json({ success: true, data: user });
    } catch(err) { next(err); }
};

exports.getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        res.status(200).json({ success: true, data: user });
    } catch(err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.userId, req.body, { new: true, runValidators: true }).select('-password');
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        
        req.app.get('io') && req.app.get('io').to('admins').emit('user_updated', user);
        res.status(200).json({ success: true, data: user });
    } catch(err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
    try {
        const user = await User.findByIdAndDelete(req.params.userId);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        
        req.app.get('io') && req.app.get('io').to('admins').emit('user_deleted', { id: user._id });
        res.status(200).json({ success: true, data: {} });
    } catch(err) { next(err); }
};

exports.changeStatus = async (req, res, next) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.userId, { status: req.body.status }, { new: true }).select('-password');
        res.status(200).json({ success: true, data: user });
    } catch(err) { next(err); }
};

// === ROUTES ===
exports.getRoutes = async (req, res, next) => {
    try {
        const routes = await Route.find(req.query);
        res.status(200).json({ success: true, count: routes.length, data: routes });
    } catch(err) { next(err); }
};

exports.createRoute = async (req, res, next) => {
    try {
        req.body.createdBy = req.user.id;
        if(req.body.checkpoints) {
            req.body.totalCheckpoints = req.body.checkpoints.length;
        }
        const route = await Route.create(req.body);
        
        req.app.get('io') && req.app.get('io').to('admins').emit('route_updated', route);
        res.status(201).json({ success: true, data: route });
    } catch(err) { next(err); }
};

exports.getRoute = async (req, res, next) => {
    try {
        const route = await Route.findById(req.params.routeId);
        if(!route) return res.status(404).json({ success: false, error: 'Route not found' });
        res.status(200).json({ success: true, data: route });
    } catch(err) { next(err); }
};

exports.updateRoute = async (req, res, next) => {
    try {
        if(req.body.checkpoints) {
            req.body.totalCheckpoints = req.body.checkpoints.length;
        }
        const route = await Route.findByIdAndUpdate(req.params.routeId, req.body, { new: true, runValidators: true });
        
        req.app.get('io') && req.app.get('io').to('admins').emit('route_updated', route);
        res.status(200).json({ success: true, data: route });
    } catch(err) { next(err); }
};

exports.deleteRoute = async (req, res, next) => {
    try {
        await Route.findByIdAndDelete(req.params.routeId);
        res.status(200).json({ success: true, data: {} });
    } catch(err) { next(err); }
};

// === ASSIGNMENTS ===
exports.getAssignments = async (req, res, next) => {
    try {
        const assignments = await Assignment.find(req.query).populate('guardId', 'name').populate('routeId', 'name');
        res.status(200).json({ success: true, count: assignments.length, data: assignments });
    } catch(err) { next(err); }
};

exports.createAssignment = async (req, res, next) => {
    try {
        req.body.supervisorId = req.user.id;
        const assignment = await Assignment.create(req.body);
        res.status(201).json({ success: true, data: assignment });
    } catch(err) { next(err); }
};

exports.getAssignment = async (req, res, next) => {
    try {
        const assignment = await Assignment.findById(req.params.assignmentId).populate('guardId', 'name');
        if(!assignment) return res.status(404).json({ success: false, error: 'Not found' });
        res.status(200).json({ success: true, data: assignment });
    } catch(err) { next(err); }
};

exports.updateAssignment = async (req, res, next) => {
    try {
        const assignment = await Assignment.findByIdAndUpdate(req.params.assignmentId, req.body, { new: true, runValidators: true });
        res.status(200).json({ success: true, data: assignment });
    } catch(err) { next(err); }
};

exports.deleteAssignment = async (req, res, next) => {
    try {
        await Assignment.findByIdAndDelete(req.params.assignmentId);
        res.status(200).json({ success: true, data: {} });
    } catch(err) { next(err); }
};

exports.getAssignmentsByGuard = async (req, res, next) => {
    try {
        const assignments = await Assignment.find({ guardId: req.params.guardId }).sort({ assignedDate: -1 });
        res.status(200).json({ success: true, count: assignments.length, data: assignments });
    } catch(err) { next(err); }
};
