const Patrol = require('../models/Patrol');
const Route = require('../models/Route');

exports.startPatrol = async (req, res, next) => {
    try {
        const { guardId, routeId } = req.body;

        // Verify guard matching logged in user or higher level auth
        if(req.user.role === 'Guard' && req.user.id !== guardId) {
            return res.status(403).json({ success: false, error: 'Not authorized for this guardId' });
        }

        const route = await Route.findById(routeId);
        if (!route) {
            return res.status(404).json({ success: false, error: 'Route not found' });
        }

        const patrol = await Patrol.create({
            guardId,
            routeId,
            totalCheckpoints: route.totalCheckpoints || route.checkpoints.length,
            status: 'Active'
        });

        res.status(201).json({ success: true, data: patrol });
    } catch (err) {
        next(err);
    }
};

exports.stopPatrol = async (req, res, next) => {
    try {
        const { patrolId } = req.body;
        const patrol = await Patrol.findById(patrolId);
        
        if (!patrol) return res.status(404).json({ success: false, error: 'Patrol not found' });
        
        if(req.user.role === 'Guard' && String(patrol.guardId) !== req.user.id) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        patrol.status = 'Completed';
        patrol.completedAt = Date.now();
        patrol.endTime = Date.now();
        patrol.duration = Math.round((patrol.endTime - patrol.startTime) / 60000); // minutes
        
        await patrol.save();

        res.status(200).json({ success: true, data: patrol });
    } catch (err) {
        next(err);
    }
};

exports.getPatrol = async (req, res, next) => {
    try {
        const patrol = await Patrol.findById(req.params.patrolId)
            .populate('guardId', 'name')
            .populate('routeId');
            
        if (!patrol) return res.status(404).json({ success: false, error: 'Patrol not found' });
        res.status(200).json({ success: true, data: patrol });
    } catch (err) {
        next(err);
    }
};

exports.updatePatrol = async (req, res, next) => {
    try {
        const patrol = await Patrol.findByIdAndUpdate(req.params.patrolId, req.body, { new: true, runValidators: true });
        if (!patrol) return res.status(404).json({ success: false, error: 'Patrol not found' });
        res.status(200).json({ success: true, data: patrol });
    } catch (err) {
        next(err);
    }
};

exports.getPatrolsByGuard = async (req, res, next) => {
    try {
        const patrols = await Patrol.find({ guardId: req.params.guardId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: patrols.length, data: patrols });
    } catch (err) {
        next(err);
    }
};

exports.updateLocation = async (req, res, next) => {
    try {
        const patrol = await Patrol.findById(req.params.patrolId);
        if (!patrol) return res.status(404).json({ success: false, error: 'Patrol not found' });

        patrol.currentLocation = req.body.location || req.body;
        await patrol.save();

        res.status(200).json({ success: true, data: patrol.currentLocation });
    } catch (err) {
        next(err);
    }
};
