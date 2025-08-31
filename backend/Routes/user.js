const { getUser } = require('../Controller/user');
const authenticateUser = require('../Middleware/authenticateUser');

const router = require('express').Router();

router.get('/get-user', authenticateUser, getUser);

module.exports = router;