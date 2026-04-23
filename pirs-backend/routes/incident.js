const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const { auth } = require('../middleware/auth');

router.use(auth);

router.post('/report', async (req, res, next) => {
    try {
        req.body.guardId = req.user.id;
        const incident = await Incident.create(req.body);

        const io = req.app.get('io');
        if (io) io.to('supervisors').emit('new_incident', incident);

        res.status(201).json({ success: true, data: incident });
    } catch (err) { next(err); }
});

router.get('/list', async (req, res, next) => {
    try {
        const { status, guardId, dateRange } = req.query;
        let query = {};
        if (status) query.status = status;
        if (guardId) query.guardId = guardId;
        // basic dateRange handling mock
        if (dateRange === 'today') {
            const start = new Date(); start.setHours(0,0,0,0);
            query.reportedAt = { $gte: start };
        }

        const incidents = await Incident.find(query).sort({ reportedAt: -1 }).populate('guardId', 'name');
        res.status(200).json({ success: true, count: incidents.length, data: incidents });
    } catch (err) { next(err); }
});

router.get('/:incidentId', async (req, res, next) => {
    try {
        const incident = await Incident.findById(req.params.incidentId).populate('guardId', 'name').populate('resolvedBy', 'name');
        if (!incident) return res.status(404).json({ success: false, error: 'Not found' });
        res.status(200).json({ success: true, data: incident });
    } catch (err) { next(err); }
});

router.put('/:incidentId', async (req, res, next) => {
    try {
        const incident = await Incident.findByIdAndUpdate(req.params.incidentId, req.body, { new: true });
        res.status(200).json({ success: true, data: incident });
    } catch (err) { next(err); }
});

router.put('/:incidentId/resolve', async (req, res, next) => {
    try {
        const incident = await Incident.findByIdAndUpdate(
            req.params.incidentId, 
            { 
                status: 'Resolved', 
                resolvedAt: Date.now(), 
                resolvedBy: req.user.id,
                notes: req.body.notes 
            }, 
            { new: true }
        );
        res.status(200).json({ success: true, data: incident });
    } catch (err) { next(err); }
});

module.exports = router;
