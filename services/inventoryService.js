const inventoryModel = require('../schemas/inventory');

const InventoryService = {
    /**
     * Get all inventories with populated product
     */
    getAllInventories: async function (filters = {}) {
        try {
            const inventories = await inventoryModel
                .find(filters)
                .populate('product', 'title slug price description images category');
            return inventories;
        } catch (error) {
            throw {
                code: 'GET_INVENTORY_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Get inventory by ID with populated product
     */
    getInventoryById: async function (inventoryId) {
        try {
            const inventory = await inventoryModel
                .findById(inventoryId)
                .populate('product', 'title slug price description images category');
            
            if (!inventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found'
                };
            }
            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'GET_INVENTORY_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Get inventory by product ID
     */
    getInventoryByProductId: async function (productId) {
        try {
            const inventory = await inventoryModel
                .findOne({ product: productId })
                .populate('product', 'title slug price description images category');
            
            if (!inventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }
            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'GET_INVENTORY_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Add stock to inventory
     * Atomic operation using findOneAndUpdate
     */
    addStock: async function (productId, quantity) {
        try {
            // Validate inputs
            if (!quantity || quantity <= 0) {
                throw {
                    code: 'INVALID_QUANTITY',
                    message: 'Quantity must be greater than 0'
                };
            }

            const inventory = await inventoryModel.findOneAndUpdate(
                { product: productId },
                { $inc: { stock: quantity } },
                { new: true, runValidators: true }
            ).populate('product', 'title slug price description images category');

            if (!inventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }

            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'ADD_STOCK_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Remove stock from inventory
     * Atomic operation - prevents stock from going below 0
     */
    removeStock: async function (productId, quantity) {
        try {
            // Validate inputs
            if (!quantity || quantity <= 0) {
                throw {
                    code: 'INVALID_QUANTITY',
                    message: 'Quantity must be greater than 0'
                };
            }

            // Find current inventory
            const currentInventory = await inventoryModel.findOne({ product: productId });
            if (!currentInventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }

            // Check if enough stock available
            if (currentInventory.stock < quantity) {
                throw {
                    code: 'INSUFFICIENT_STOCK',
                    message: `Insufficient stock. Available: ${currentInventory.stock}, Requested: ${quantity}`
                };
            }

            // Atomic update with condition
            const inventory = await inventoryModel.findOneAndUpdate(
                { 
                    product: productId,
                    stock: { $gte: quantity } // Ensure stock >= quantity
                },
                { $inc: { stock: -quantity } },
                { new: true, runValidators: true }
            ).populate('product', 'title slug price description images category');

            if (!inventory) {
                throw {
                    code: 'INSUFFICIENT_STOCK',
                    message: 'Stock update failed - insufficient stock'
                };
            }

            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'REMOVE_STOCK_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Reserve stock for an order
     * Decreases stock and increases reserved atomically
     */
    reserveStock: async function (productId, quantity) {
        try {
            // Validate inputs
            if (!quantity || quantity <= 0) {
                throw {
                    code: 'INVALID_QUANTITY',
                    message: 'Quantity must be greater than 0'
                };
            }

            // Find current inventory
            const currentInventory = await inventoryModel.findOne({ product: productId });
            if (!currentInventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }

            // Check if enough stock available
            if (currentInventory.stock < quantity) {
                throw {
                    code: 'INSUFFICIENT_STOCK',
                    message: `Insufficient stock. Available: ${currentInventory.stock}, Requested: ${quantity}`
                };
            }

            // Atomic update: decrease stock and increase reserved
            const inventory = await inventoryModel.findOneAndUpdate(
                { 
                    product: productId,
                    stock: { $gte: quantity } // Ensure stock >= quantity
                },
                { 
                    $inc: { 
                        stock: -quantity,
                        reserved: quantity 
                    } 
                },
                { new: true, runValidators: true }
            ).populate('product', 'title slug price description images category');

            if (!inventory) {
                throw {
                    code: 'INSUFFICIENT_STOCK',
                    message: 'Reservation failed - insufficient stock'
                };
            }

            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'RESERVE_STOCK_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Mark reserved items as sold
     * Decreases reserved and increases soldCount atomically
     */
    markSold: async function (productId, quantity) {
        try {
            // Validate inputs
            if (!quantity || quantity <= 0) {
                throw {
                    code: 'INVALID_QUANTITY',
                    message: 'Quantity must be greater than 0'
                };
            }

            // Find current inventory
            const currentInventory = await inventoryModel.findOne({ product: productId });
            if (!currentInventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }

            // Check if enough reserved items
            if (currentInventory.reserved < quantity) {
                throw {
                    code: 'INSUFFICIENT_RESERVED',
                    message: `Insufficient reserved items. Reserved: ${currentInventory.reserved}, Requested: ${quantity}`
                };
            }

            // Atomic update: decrease reserved and increase soldCount
            const inventory = await inventoryModel.findOneAndUpdate(
                { 
                    product: productId,
                    reserved: { $gte: quantity } // Ensure reserved >= quantity
                },
                { 
                    $inc: { 
                        reserved: -quantity,
                        soldCount: quantity 
                    } 
                },
                { new: true, runValidators: true }
            ).populate('product', 'title slug price description images category');

            if (!inventory) {
                throw {
                    code: 'INSUFFICIENT_RESERVED',
                    message: 'Sell operation failed - insufficient reserved items'
                };
            }

            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'MARK_SOLD_ERROR',
                message: error.message
            };
        }
    },

    /**
     * Cancel reservation (increase stock, decrease reserved)
     */
    cancelReservation: async function (productId, quantity) {
        try {
            // Validate inputs
            if (!quantity || quantity <= 0) {
                throw {
                    code: 'INVALID_QUANTITY',
                    message: 'Quantity must be greater than 0'
                };
            }

            // Find current inventory
            const currentInventory = await inventoryModel.findOne({ product: productId });
            if (!currentInventory) {
                throw {
                    code: 'INVENTORY_NOT_FOUND',
                    message: 'Inventory not found for this product'
                };
            }

            // Check if enough reserved items
            if (currentInventory.reserved < quantity) {
                throw {
                    code: 'INSUFFICIENT_RESERVED',
                    message: `Insufficient reserved items. Reserved: ${currentInventory.reserved}, Requested: ${quantity}`
                };
            }

            // Atomic update: increase stock and decrease reserved
            const inventory = await inventoryModel.findOneAndUpdate(
                { 
                    product: productId,
                    reserved: { $gte: quantity }
                },
                { 
                    $inc: { 
                        stock: quantity,
                        reserved: -quantity 
                    } 
                },
                { new: true, runValidators: true }
            ).populate('product', 'title slug price description images category');

            if (!inventory) {
                throw {
                    code: 'INSUFFICIENT_RESERVED',
                    message: 'Cancellation failed - insufficient reserved items'
                };
            }

            return inventory;
        } catch (error) {
            if (error.code) throw error;
            throw {
                code: 'CANCEL_RESERVATION_ERROR',
                message: error.message
            };
        }
    }
};

module.exports = InventoryService;
