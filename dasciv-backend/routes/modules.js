const express = require('express');
const router = express.Router();
const { getModules, createModule, deleteModule } = require('../controllers/moduleController');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

router.get('/', verifyToken, getModules);

router.post('/', verifyToken, verifyAdmin, createModule);

router.delete('/:id', verifyToken, verifyAdmin, deleteModule);

module.exports = router;