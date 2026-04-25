const express = require('express');
const router = express.Router();
const Patrol = require('../models/Patrol');
const Incident = require('../models/Incident');
const ActivityLog = require('../models/ActivityLog');
const { auth, authorize } = require('../middleware/auth');

router.use(auth, authorize(['Admin', 'Supervisor']));

// GET /api/report/patrol
router.get('/patrol', async (req, res, next) => {
    try {
        const { dateRange, guardId, routeId } = req.query;
        let q = {};
        if (guardId) q.guardId = guardId;
        if (routeId) q.routeId = routeId;
        // Mock parsing dateRange parameter
        
        const patrols = await Patrol.find(q).populate('guardId', 'name').populate('routeId');
        res.status(200).json({ success: true, count: patrols.length, data: patrols });
    } catch (err) { next(err); }
});

// GET /api/report/incidents
router.get('/incidents', async (req, res, next) => {
    try {
        const { severity, status } = req.query;
        let q = {};
        if (severity) q.severity = severity;
        if (status) q.status = status;
        
        const incidents = await Incident.find(q).populate('guardId', 'name');
        res.status(200).json({ success: true, count: incidents.length, data: incidents });
    } catch (err) { next(err); }
});

// GET /api/report/performance
router.get('/performance', async (req, res, next) => {
    try {
        // Implementation calculating metrics (Checkpoints completed / total)
        res.status(200).json({ success: true, data: { status: 'Metrics calculation stub' } });
    } catch (err) { next(err); }
});

// GET /api/report/audit
router.get('/audit', async (req, res, next) => {
    try {
        const { action, user, dateRange } = req.query;
        let q = {};
        if (action) q.action = action;
        if (user) q.userId = user;

        const logs = await ActivityLog.find(q).populate('userId', 'name').sort({ timestamp: -1 });
        res.status(200).json({ success: true, count: logs.length, data: logs });
    } catch (err) { next(err); }
});

module.exports = router;
