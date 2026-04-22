const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const authMiddleware = require('../middleware/auth'); 


router.post('/purchases', authMiddleware, purchaseController.processPurchase);

module.exports = router;