const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
    res.json({
        status: 'online',
        service: 'WhatsApp AI Bot by Radhey',
        message: 'Bot is running successfully!',
        developer: '@boloradhey',
        contact: '+917304937349'
    });
});

// Ping endpoint
app.get('/ping', (req, res) => {
    res.json({ status: 'ok', ping: 'pong' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 WhatsApp Bot server running on port ${PORT}`);
});

module.exports = app;