
const express = require('express');
const pool = require('./db');
require('dotenv').config();

const app = express();

// JSON data receive karne ke liye
app.use(express.json());

// POST API: Register a new user
app.post('/users', async (req, res) => {
    try {
        const { name, email } = req.body;

        // Check required fields
        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            });
        }

        // Save user in PostgreSQL
        const result = await pool.query(
            'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
            [name, email]
        );

        // Return created user
        res.status(201).json({
            message: 'User created successfully',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            message: 'Internal server error'
        });
    }
});

// Export app for integration testing
module.exports = app;

// Start server when run directly
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}
