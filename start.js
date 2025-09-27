const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const WhatsAppDatabase = require('./database');
const WhatsAppBotHandlers = require('./bot_handlers');
require('./server'); // Start web server

console.log(`
╔══════════════════════════════════╗
║      WHATSAPP AI BOT BY RADHEY   ║
║           Developer: @boloradhey ║
║         Contact: +917304937349   ║
╚══════════════════════════════════╝
`);

// Initialize database and handlers
const database = new WhatsAppDatabase();
const botHandlers = new WhatsAppBotHandlers(database);

// Create WhatsApp client
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Generate QR code for authentication
client.on('qr', (qr) => {
    console.log('📱 Scan the QR code below with WhatsApp:');
    qrcode.generate(qr, { small: true });
});

// When client is ready
client.on('ready', () => {
    console.log('✅ WhatsApp client is ready!');
    console.log('🤖 AI Bot is now active on your WhatsApp number');
    console.log('💡 Send a message to your bot number to test');
});

// Handle incoming messages
client.on('message', async (message) => {
    // Ignore messages from status broadcasts and groups
    if (message.from === 'status@broadcast' || message.isGroup) return;

    try {
        const user = {
            id: message.from,
            name: message._data.notifyName || 'User',
            number: message.from.split('@')[0]
        };

        console.log(`📨 Message from ${user.name} (${user.number}): ${message.body}`);

        // Handle the message
        const response = await botHandlers.handleMessage(message, user);

        // Send response
        if (response) {
            await message.reply(response);
            console.log(`🤖 Response sent to ${user.name}`);
        }

    } catch (error) {
        console.error('Error handling message:', error);
        try {
            await message.reply('❌ Sorry, I encountered an error. Please try again.');
        } catch (replyError) {
            console.error('Error sending error message:', replyError);
        }
    }
});

// Handle errors
client.on('auth_failure', (msg) => {
    console.error('❌ Authentication failed:', msg);
});

client.on('disconnected', (reason) => {
    console.log('🔌 Client was logged out:', reason);
});

// Initialize the client
client.initialize();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down bot...');
    await client.destroy();
    database.close();
    process.exit(0);
});