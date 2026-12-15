const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(express.json());

// Product routes
app.use('/api/products', require('./routes/productRoutes'));

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected');

        app.listen(3005, () => {
            console.log('Server running on port 3005');
        });
    })
    .catch(err => console.log(err));