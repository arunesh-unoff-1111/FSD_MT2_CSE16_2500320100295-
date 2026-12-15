
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(express.json());

// Product routes
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
// Home route
app.get('/', (req, res) => {
    res.send('E-Commerce REST API is running');
});

// Connect MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');

        app.listen(3005, () => {
            console.log('Server running on port 3005');
        });
    })
    .catch(error => {
        console.error('MongoDB Connection Error:', error.message);
        process.exit(1);
    });
