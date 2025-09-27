// Bot Configuration
const config = {
    // Bot owner information
    OWNER: {
        name: "Radhey",
        number: "+917304937349",
        website: "https://sunradhey.github.io/radhey",
        username: "@boloradhey"
    },
    
    // Bot phone number (the number that will run the bot)
    BOT_NUMBER: "+917889304185",
    
    // Welcome message
    WELCOME_MESSAGE: `*🚀 WELCOME TO AI BOT BY #RADHEY*

🤖 *Advanced AI Assistant*

Available Commands:
• /help - To know how to use this bot
• /owner - To know about the developer  
• /script - To get this script for yourself
• /clear - Clear conversation history

Just send your query and I'll provide AI-powered answers!`,

    // Help message
    HELP_MESSAGE: `*🤖 HOW TO USE THIS BOT*

📖 *Instructions:*
1. Simply type your question/message
2. I'll respond with AI-powered answers
3. Use commands for special functions

🛠 *Available Commands:*
• /help - Show this help message
• /owner - Developer information
• /script - Get this bot script
• /clear - Clear chat history

💡 *Examples:*
• "Hello, how are you?"
• "Explain quantum physics"
• "Write a Python script for calculator"
• "Help me with math homework"

*Developer:* @boloradhey | +917304937349`,

    // Owner information message
    OWNER_MESSAGE: `*👨‍💻 DEVELOPER INFORMATION*

*Name:* Radhey
*Contact:* +917304937349
*Username:* @boloradhey
*Portfolio:* https://sunradhey.github.io/radhey

*About:*
Professional developer specializing in:
• WhatsApp/Telegram Bots
• AI Integration
• Web Development
• Automation Scripts

*Contact for custom bot development!*`,

    // Script information message
    SCRIPT_MESSAGE: `*📜 BOT SCRIPT INFORMATION*

This is a custom AI WhatsApp bot developed by Radhey.

*To get this script:*
📞 Contact: *+917304937349*
👤 Username: *@boloradhey*

*Features included:*
• AI-powered responses
• Conversation memory
• Multiple commands
• Easy to customize
• Free to use

*Credits:*
Developer: @boloradhey
Contact: +917304937349

*Want your own custom bot? Contact us!*`,

    // Venice AI Configuration (same as your Telegram bot)
    VENICE_AI_HEADERS: {
        'authority': 'outerface.venice.ai',
        'accept': '*/*',
        'accept-language': 'en-US,en;q=0.9',
        'content-type': 'application/json',
        'origin': 'https://venice.ai',
        'referer': 'https://venice.ai/',
        'sec-ch-ua': '"Chromium";v="137", "Not/A)Brand";v="24"',
        'sec-ch-ua-mobile': '?1',
        'sec-ch-ua-platform': '"Android"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-site',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36',
        'x-venice-version': 'interface@20250626.212124+945291c',
    }
};

module.exports = config;