const inventoryService = require('../services/inventoryService');

module.exports = {
    /**
     * GET /inventory
     * Get all inventories with populated product information
     */
    getAllInventories: async function (req, res) {
        try {
            const filters = req.query.product ? { product: req.query.product } : {};
            const inventories = await inventoryService.getAllInventories(filters);
            
            res.json({
                success: true,
                data: inventories,
                count: inventories.length
            });
        } catch (error) {
            console.error('Get inventories error:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error retrieving inventories'
            });
        }
    },

    /**
     * GET /inventory/:id
     * Get inventory by ID with populated product
     */
    getInventoryById: async function (req, res) {
        try {
            const { id } = req.params;
            const inventory = await inventoryService.getInventoryById(id);
            
            res.json({
                success: true,
                data: inventory
            });
        } catch (error) {
            console.error('Get inventory error:', error);
            
            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error retrieving inventory'
            });
        }
    },

    /**
     * POST /inventory/add-stock
     * Add stock to inventory
     * Body: { product, quantity }
     */
    addStock: async function (req, res) {
        try {
            const { product, quantity } = req.body;

            // Validate required fields
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: 'Product ID is required'
                });
            }

            if (!quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity is required'
                });
            }

            const inventory = await inventoryService.addStock(product, parseInt(quantity));

            res.json({
                success: true,
                message: 'Stock added successfully',
                data: inventory
            });
        } catch (error) {
            console.error('Add stock error:', error);

            if (error.code === 'INVALID_QUANTITY') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error adding stock'
            });
        }
    },

    /**
     * POST /inventory/remove-stock
     * Remove stock from inventory
     * Body: { product, quantity }
     */
    removeStock: async function (req, res) {
        try {
            const { product, quantity } = req.body;

            // Validate required fields
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: 'Product ID is required'
                });
            }

            if (!quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity is required'
                });
            }

            const inventory = await inventoryService.removeStock(product, parseInt(quantity));

            res.json({
                success: true,
                message: 'Stock removed successfully',
                data: inventory
            });
        } catch (error) {
            console.error('Remove stock error:', error);

            if (error.code === 'INVALID_QUANTITY') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INSUFFICIENT_STOCK') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error removing stock'
            });
        }
    },

    /**
     * POST /inventory/reserve
     * Reserve stock for an order
     * Body: { product, quantity }
     */
    reserveStock: async function (req, res) {
        try {
            const { product, quantity } = req.body;

            // Validate required fields
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: 'Product ID is required'
                });
            }

            if (!quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity is required'
                });
            }

            const inventory = await inventoryService.reserveStock(product, parseInt(quantity));

            res.json({
                success: true,
                message: 'Stock reserved successfully',
                data: inventory
            });
        } catch (error) {
            console.error('Reserve stock error:', error);

            if (error.code === 'INVALID_QUANTITY') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INSUFFICIENT_STOCK') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error reserving stock'
            });
        }
    },

    /**
     * POST /inventory/sold
     * Mark reserved items as sold
     * Body: { product, quantity }
     */
    markSold: async function (req, res) {
        try {
            const { product, quantity } = req.body;

            // Validate required fields
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: 'Product ID is required'
                });
            }

            if (!quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity is required'
                });
            }

            const inventory = await inventoryService.markSold(product, parseInt(quantity));

            res.json({
                success: true,
                message: 'Items marked as sold successfully',
                data: inventory
            });
        } catch (error) {
            console.error('Mark sold error:', error);

            if (error.code === 'INVALID_QUANTITY') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INSUFFICIENT_RESERVED') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error marking items as sold'
            });
        }
    },

    /**
     * POST /inventory/cancel-reservation
     * Cancel a reservation (increase stock, decrease reserved)
     * Body: { product, quantity }
     */
    cancelReservation: async function (req, res) {
        try {
            const { product, quantity } = req.body;

            // Validate required fields
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: 'Product ID is required'
                });
            }

            if (!quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity is required'
                });
            }

            const inventory = await inventoryService.cancelReservation(product, parseInt(quantity));

            res.json({
                success: true,
                message: 'Reservation cancelled successfully',
                data: inventory
            });
        } catch (error) {
            console.error('Cancel reservation error:', error);

            if (error.code === 'INVALID_QUANTITY') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INVENTORY_NOT_FOUND') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.code === 'INSUFFICIENT_RESERVED') {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Error cancelling reservation'
            });
        }
    }
};
