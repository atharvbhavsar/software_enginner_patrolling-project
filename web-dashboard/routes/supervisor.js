const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');
const Patrol = require('../models/Patrol');
const { auth, authorize } = require('../middleware/auth');

router.use(auth, authorize(['Supervisor', 'Admin']));

// GET /api/supervisor/dashboard
router.get('/dashboard', async (req, res, next) => {
    try {
        const activeGuards = await User.countDocuments({ role: 'Guard', status: 'Active' }); // Basic mock
        const activeAlertsCount = await Alert.countDocuments({ status: 'Active' });
        const incidentsTodayCount = await Incident.countDocuments({ status: { $ne: 'Closed' } }); // Mock logic
        
        res.status(200).json({
            success: true,
            data: {
                activeGuards,
                activeAlertsCount,
                incidentsTodayCount
            }
        });
    } catch (err) { next(err); }
});

// GET /api/supervisor/guards/live
router.get('/guards/live', async (req, res, next) => {
    try {
        // Just return active guards. Real UI merges this with WS locations.
        const guards = await User.find({ role: 'Guard', status: 'Active' }).select('-password');
        res.status(200).json({ success: true, count: guards.length, data: guards });
    } catch (err) { next(err); }
});

// GET /api/supervisor/alerts
router.get('/alerts', async (req, res, next) => {
    try {
        const alerts = await Alert.find({ status: { $ne: 'Resolved' } }).sort({ priority: -1, createdAt: -1 });
        res.status(200).json({ success: true, count: alerts.length, data: alerts });
    } catch (err) { next(err); }
});

// GET /api/supervisor/incidents
router.get('/incidents', async (req, res, next) => {
    try {
        const incidents = await Incident.find({ status: { $ne: 'Closed' } }).sort({ reportedAt: -1 });
        res.status(200).json({ success: true, count: incidents.length, data: incidents });
    } catch (err) { next(err); }
});

// POST /api/supervisor/respond/:alertId
router.post('/respond/:alertId', async (req, res, next) => {
    try {
        const alert = await Alert.findByIdAndUpdate(req.params.alertId, {
            status: 'Acknowledged',
            supervisorId: req.user.id,
            acknowledgedAt: Date.now()
        }, { new: true });
        
        if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
        
        req.app.get('io') && req.app.get('io').to('supervisors').emit('alert_acknowledged', { alertId: alert._id, supervisorId: req.user.id });
        
        res.status(200).json({ success: true, data: alert });
    } catch (err) { next(err); }
});

module.exports = router;
