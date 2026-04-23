const express = require('express');
const router = express.Router();
const Checkpoint = require('../models/Checkpoint');
const { auth } = require('../middleware/auth');

// PROTECT ALL
router.use(auth);

// POST /api/checkpoint/scan
router.post('/scan', async (req, res, next) => {
    try {
        const { patrolId, checkpointId } = req.body;
        // Verify Checkpoint Exists
        const checkpoint = await Checkpoint.findById(checkpointId);
        if (!checkpoint) return res.status(404).json({ success: false, error: 'Checkpoint missing' });

        const io = req.app.get('io');
        if (io) {
            io.to('supervisors').emit('checkpoint_completed', {
                guardId: req.user.id,
                checkpointId,
                timestamp: new Date()
            });
        }
        res.status(200).json({ success: true, data: checkpoint });
    } catch(err) { next(err); }
});

// GET /api/checkpoint/route/:routeId
router.get('/route/:routeId', async (req, res, next) => {
    try {
        const checkpoints = await Checkpoint.find({ routeId: req.params.routeId }).sort({ order: 1 });
        res.status(200).json({ success: true, count: checkpoints.length, data: checkpoints });
    } catch(err) { next(err); }
});

// GET /api/checkpoint/:checkpointId
router.get('/:checkpointId', async (req, res, next) => {
    try {
        const checkpoint = await Checkpoint.findById(req.params.checkpointId);
        if (!checkpoint) return res.status(404).json({ success: false, error: 'Not found' });
        res.status(200).json({ success: true, data: checkpoint });
    } catch(err) { next(err); }
});

module.exports = router;
