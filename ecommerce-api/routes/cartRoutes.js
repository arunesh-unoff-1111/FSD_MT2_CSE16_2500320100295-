
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Cart = require('../models/Cart');
const Product = require('../models/Product');

// POST - Add product to cart
router.post('/', async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || quantity === undefined) {
            return res.status(400).json({
                message: 'userName, productId and quantity are required'
            });
        }

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity must be a positive integer'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const cartItem = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json({
            message: 'Product added to cart successfully',
            cartItem
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET - Get cart items by username
router.get('/:userName', async (req, res) => {
    try {
        const cartItems = await Cart.find({
            userName: req.params.userName
        }).populate('productId');

        res.status(200).json(cartItems);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT - Update cart quantity
router.put('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid cart ID'
            });
        }

        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity must be a positive integer'
            });
        }

        const cartItem = await Cart.findByIdAndUpdate(
            req.params.id,
            { quantity },
            { new: true, runValidators: true }
        );

        if (!cartItem) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        res.status(200).json({
            message: 'Cart quantity updated successfully',
            cartItem
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE - Remove item from cart
router.delete('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid cart ID'
            });
        }

        const cartItem = await Cart.findByIdAndDelete(req.params.id);

        if (!cartItem) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        res.status(200).json({
            message: 'Item removed from cart successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
