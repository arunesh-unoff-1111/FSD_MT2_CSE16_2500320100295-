
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Product = require('../models/product');

// POST - Add Product
router.post('/', async (req, res) => {
    try {
        const { productName, category, price, stock } = req.body;

        if (!productName || !category) {
            return res.status(400).json({
                message: 'Product name and category are required'
            });
        }

        if (price === undefined || Number(price) <= 0) {
            return res.status(400).json({
                message: 'Price must be greater than zero'
            });
        }

        if (stock === undefined || Number(stock) < 0) {
            return res.status(400).json({
                message: 'Stock cannot be negative'
            });
        }

        const product = await Product.create(req.body);

        res.status(201).json({
            message: 'Product added successfully',
            product
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET - All Products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json(products);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET - Product by ID
router.get('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json(product);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT - Update Product
router.put('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({
            message: 'Product updated successfully',
            product
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE - Product
router.delete('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
