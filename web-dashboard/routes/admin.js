const express = require('express');
const router = express.Router();
const { 
    getUsers, createUser, getUser, updateUser, deleteUser, changeStatus,
    getRoutes, createRoute, getRoute, updateRoute, deleteRoute,
    getAssignments, createAssignment, getAssignment, updateAssignment, deleteAssignment, getAssignmentsByGuard
} = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

router.use(auth, authorize(['Admin']));

// Users
router.get('/users', getUsers);
router.post('/users', createUser);
router.get('/users/:userId', getUser);
router.put('/users/:userId', updateUser);
router.delete('/users/:userId', deleteUser);
router.put('/users/:userId/status', changeStatus);

// Routes
router.get('/routes', getRoutes);
router.post('/routes', createRoute);
router.get('/routes/:routeId', getRoute);
router.put('/routes/:routeId', updateRoute);
router.delete('/routes/:routeId', deleteRoute);

// Assignments
router.get('/assignments', getAssignments);
router.post('/assignments', createAssignment);
router.get('/assignments/:assignmentId', getAssignment);
router.put('/assignments/:assignmentId', updateAssignment);
router.delete('/assignments/:assignmentId', deleteAssignment);
router.get('/assignments/guard/:guardId', getAssignmentsByGuard);

// Settings (Mock endpoint mapping)
router.get('/settings', (req, res) => res.json({ success: true, data: { theme: 'dark', gpsTracking: true } }));
router.put('/settings', (req, res) => res.json({ success: true, data: req.body }));

module.exports = router;
