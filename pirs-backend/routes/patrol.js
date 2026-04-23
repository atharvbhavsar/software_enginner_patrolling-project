const express = require('express');
const router = express.Router();
const { startPatrol, stopPatrol, getPatrol, updatePatrol, getPatrolsByGuard, updateLocation } = require('../controllers/patrolController');
const { auth } = require('../middleware/auth');

router.use(auth); // Protect all routes

router.post('/start', startPatrol);
router.post('/stop', stopPatrol);
router.get('/:patrolId', getPatrol);
router.put('/:patrolId', updatePatrol);
router.get('/guard/:guardId', getPatrolsByGuard);
router.put('/:patrolId/location', updateLocation);

module.exports = router;
