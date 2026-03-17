let mongoose = require('mongoose');

let inventorySchema = new mongoose.Schema({
    product: {
        type: mongoose.Types.ObjectId,
        ref: 'product',
        required: [true, 'product khong duoc rong'],
        unique: [true, 'san pham da co trong inventory']
    },
    stock: {
        type: Number,
        min: [0, 'stock khong duoc nho hon 0'],
        default: 0
    },
    reserved: {
        type: Number,
        min: [0, 'reserved khong duoc nho hon 0'],
        default: 0
    },
    soldCount: {
        type: Number,
        min: [0, 'soldCount khong duoc nho hon 0'],
        default: 0
    }
}, {
    timestamps: true
});

// Virtual field for available stock (stock - reserved)
inventorySchema.virtual('available').get(function() {
    return this.stock - this.reserved;
});

// Ensure virtuals are included in JSON
inventorySchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('inventory', inventorySchema);
