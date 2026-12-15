
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Order = require('../models/order');
const Product = require('../models/Product');

// POST - Place a new order
router.post('/', async (req, res) => {
    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                message: 'Username and products are required'
            });
        }

        let totalAmount = 0;
        const orderProducts = [];

        for (const item of products) {
            if (!mongoose.isValidObjectId(item.productId)) {
                return res.status(400).json({
                    message: 'Invalid product ID'
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: 'Invalid product quantity'
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: 'Insufficient stock for ' + product.productName
                });
            }

            orderProducts.push({
                productId: product._id,
                productName: product.productName,
                price: product.price,
                quantity: item.quantity
            });

            totalAmount += product.price * item.quantity;
        }

        // Reduce product stock
        for (const item of products) {
            await Product.findByIdAndUpdate(
                item.productId,
                { $inc: { stock: -item.quantity } }
            );
        }

        const order = await Order.create({
            userName,
            products: orderProducts,
            totalAmount,
            orderStatus: 'Pending'
        });

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET - Retrieve all orders
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find();

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET - Retrieve order by ID
router.get('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
