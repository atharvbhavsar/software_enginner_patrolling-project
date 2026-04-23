const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { auth } = require('../middleware/auth');

router.use(auth);

// POST /api/alert/panic
router.post('/panic', async (req, res, next) => {
    try {
        const alert = await Alert.create({
            alertType: 'Panic',
            guardId: req.user.id,
            message: 'PANIC ALERT',
            location: req.body.location,
            priority: 'Critical'
        });

        // Broadcast IMMMEDIATELY
        const io = req.app.get('io');
        if (io) io.to('supervisors').emit('panic_received', { alertId: alert._id, priority: 'CRITICAL', guardId: req.user.id, location: req.body.location });

        res.status(201).json({ success: true, data: alert });
    } catch (err) { next(err); }
});

// POST /api/alert/acknowledge
router.post('/acknowledge', async (req, res, next) => {
    try {
        const { alertId } = req.body;
        const alert = await Alert.findByIdAndUpdate(alertId, {
            status: 'Acknowledged',
            supervisorId: req.user.id,
            acknowledgedAt: Date.now()
        }, { new: true });

        if (!alert) return res.status(404).json({ success: false, error: 'Alert missing' });

        const io = req.app.get('io');
        if (io) io.to('supervisors').emit('alert_acknowledged', { alertId, supervisorId: req.user.id });

        res.status(200).json({ success: true, data: alert });
    } catch (err) { next(err); }
});

// GET /api/alert/active
router.get('/active', async (req, res, next) => {
    try {
        const alerts = await Alert.find({ status: { $in: ['Active', 'Acknowledged'] } })
            .populate('guardId', 'name employeeId')
            .sort({ priority: -1, createdAt: -1 });
        res.status(200).json({ success: true, count: alerts.length, data: alerts });
    } catch (err) { next(err); }
});

// GET /api/alert/history
router.get('/history', async (req, res, next) => {
    try {
        const alerts = await Alert.find().sort({ createdAt: -1 }).populate('guardId', 'name');
        res.status(200).json({ success: true, count: alerts.length, data: alerts });
    } catch (err) { next(err); }
});

// GET /api/alert/:alertId
router.get('/:alertId', async (req, res, next) => {
    try {
        const alert = await Alert.findById(req.params.alertId);
        if(!alert) return res.status(404).json({ success: false, error: 'Not found' });
        res.status(200).json({ success: true, data: alert });
    } catch (err) { next(err); }
});

module.exports = router;
