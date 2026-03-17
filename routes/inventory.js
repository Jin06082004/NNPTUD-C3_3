var express = require('express');
var router = express.Router();
const inventoryController = require('../controllers/inventory');

/**
 * GET /api/v1/inventory
 * Get all inventories with optional product filter
 * Query: ?product=<productId> (optional)
 */
router.get('/', inventoryController.getAllInventories);

/**
 * GET /api/v1/inventory/:id
 * Get inventory by ID with populated product
 */
router.get('/:id', inventoryController.getInventoryById);

/**
 * POST /api/v1/inventory/add-stock
 * Add stock to inventory
 * Body: { product: ObjectId, quantity: number }
 */
router.post('/add-stock', inventoryController.addStock);

/**
 * POST /api/v1/inventory/remove-stock
 * Remove stock from inventory (will not allow stock < 0)
 * Body: { product: ObjectId, quantity: number }
 */
router.post('/remove-stock', inventoryController.removeStock);

/**
 * POST /api/v1/inventory/reserve
 * Reserve stock for an order
 * Decreases stock and increases reserved atomically
 * Body: { product: ObjectId, quantity: number }
 */
router.post('/reserve', inventoryController.reserveStock);

/**
 * POST /api/v1/inventory/sold
 * Mark reserved items as sold
 * Decreases reserved and increases soldCount atomically
 * Body: { product: ObjectId, quantity: number }
 */
router.post('/sold', inventoryController.markSold);

/**
 * POST /api/v1/inventory/cancel-reservation
 * Cancel a reservation
 * Increases stock and decreases reserved atomically
 * Body: { product: ObjectId, quantity: number }
 */
router.post('/cancel-reservation', inventoryController.cancelReservation);

module.exports = router;
