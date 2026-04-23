const express = require('express');
const router = express.Router();
const Location = require('../models/Location');
const { auth } = require('../middleware/auth');

router.use(auth);

// POST /api/location/update
router.post('/update', async (req, res, next) => {
    try {
        req.body.guardId = req.user.id;
        const location = await Location.create(req.body);

        const io = req.app.get('io');
        if (io) io.to('supervisors').emit('location_updated', {
            guardId: req.user.id,
            latitude: location.latitude,
            longitude: location.longitude,
            timestamp: location.timestamp
        });

        res.status(201).json({ success: true, data: location });
    } catch (err) { next(err); }
});

// GET /api/location/guard/:guardId
router.get('/guard/:guardId', async (req, res, next) => {
    try {
        // Last 10 locations
        const limit = 10;
        const locations = await Location.find({ guardId: req.params.guardId })
            .sort({ timestamp: -1 })
            .limit(limit);

        res.status(200).json({ success: true, count: locations.length, data: locations });
    } catch (err) { next(err); }
});

// GET /api/location/patrol/:patrolId
router.get('/patrol/:patrolId', async (req, res, next) => {
    try {
        const locations = await Location.find({ patrolId: req.params.patrolId }).sort({ timestamp: 1 });
        res.status(200).json({ success: true, count: locations.length, data: locations });
    } catch (err) { next(err); }
});

module.exports = router;
