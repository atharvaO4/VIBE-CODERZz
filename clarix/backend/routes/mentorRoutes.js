// routes/mentorRoutes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/mentorController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/',               ctrl.getMentors);
router.post('/request',       ctrl.sendRequest);
router.get('/my-requests',    ctrl.myRequests);
router.get('/incoming',       ctrl.incomingRequests);
router.patch('/request/:id',  ctrl.updateRequest);

module.exports = router;
