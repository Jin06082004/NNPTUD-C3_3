let mongoose = require('mongoose');
let productSchema = new mongoose.Schema({
    title: {
        type: String,
        unique: [true, "title khong duoc trung"],
        required: [true, "title khong duoc rong"]
    },
    slug: {
        type: String,
        unique: [true, "slug khong duoc trung"],
        required: [true, "slug khong duoc rong"]
    },
    price: {
        type: Number,
        default: 0,
        min: [0, "gia khong duoc nho hon 0"],
    },
    description: {
        type: String,
        default: ""
    },
    images: {
        type: [String],
        default: ["https://i.imgur.com/ZANVnHE.jpeg"]
    },
    category: {
        type: mongoose.Types.ObjectId,
        ref: 'category',
        required: true
    }
    ,
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

//hook - generate slug
productSchema.pre('save', async function () {
    //this.slug = this.slug + "-1"
    let Product = this.constructor;
    let products = await Product.find({
        slug: new RegExp(this.slug, 'i')
    });
    if (products.length > 0) {
        this.slug = this.slug + "-" + products.length
    }
})

// hook - create inventory document after product is saved
productSchema.post('save', async function (doc) {
    try {
        // Check if inventory already exists for this product
        const inventoryModel = require('./inventory');
        const existingInventory = await inventoryModel.findOne({ product: doc._id });
        
        // Only create inventory if it doesn't already exist
        if (!existingInventory) {
            await inventoryModel.create({
                product: doc._id,
                stock: 0,
                reserved: 0,
                soldCount: 0
            });
        }
    } catch (error) {
        console.error('Error creating inventory for product:', error.message);
        // Don't throw error here - product should be created even if inventory creation fails
    }
});

module.exports = new mongoose.model(
    'product', productSchema
)

