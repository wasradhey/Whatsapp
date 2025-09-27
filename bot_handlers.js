const config = require('./config');
const VeniceAI = require('./venice_ai');

class WhatsAppBotHandlers {
    constructor(database) {
        this.db = database;
        this.ai = new VeniceAI();
        this.userStates = new Map(); // Track user states
    }

    // Handle incoming messages
    async handleMessage(message, user) {
        const userId = user.id;
        const messageText = message.body.toLowerCase().trim();

        // Add user to database
        await this.db.addUser(userId, user.name, user.number);

        // Handle commands
        if (messageText.startsWith('/')) {
            return await this.handleCommand(message, user);
        }

        // Handle regular messages with AI
        return await this.handleAIChat(message, user);
    }

    async handleCommand(message, user) {
        const command = message.body.toLowerCase().trim();
        const userId = user.id;

        switch (command) {
            case '/start':
                return config.WELCOME_MESSAGE;

            case '/help':
                return config.HELP_MESSAGE;

            case '/owner':
                return config.OWNER_MESSAGE;

            case '/script':
                return config.SCRIPT_MESSAGE;

            case '/clear':
                await this.db.clearConversation(userId);
                return "🗑️ *Conversation cleared!*\n\nYour chat history has been reset.";

            default:
                return `❌ Unknown command. Use /help to see available commands.`;
        }
    }

    async handleAIChat(message, user) {
        const userId = user.id;
        const userMessage = message.body;

        try {
            // Get conversation history
            const conversationHistory = await this.db.getConversationHistory(userId);
            const contextMemory = await this.db.getContextMemory(userId);

            // Analyze and store context
            await this.analyzeAndStoreContext(userId, userMessage);

            // Prepare enhanced prompt
            const enhancedHistory = this.prepareEnhancedPrompt(conversationHistory, contextMemory, userMessage);

            // Get AI response
            const aiResponse = await this.ai.getAIResponse(enhancedHistory, userMessage);

            // Save conversation
            await this.db.addConversation(userId, 'user', userMessage);
            await this.db.addConversation(userId, 'assistant', aiResponse);

            return this.formatResponse(aiResponse);

        } catch (error) {
            console.error('AI Chat Error:', error);
            return "❌ Something went wrong. Please try again.";
        }
    }

    async analyzeAndStoreContext(userId, message) {
        const messageLower = message.toLowerCase();
        
        // Detect project creation requests
        if (['make', 'create', 'build', 'tool', 'project', 'app'].some(keyword => 
            messageLower.includes(keyword))) {
            
            if (messageLower.includes('python')) {
                await this.db.storeContextMemory(userId, "current_project", `Python project: ${message.substring(0, 100)}`);
            } else if (messageLower.includes('website') || messageLower.includes('web')) {
                await this.db.storeContextMemory(userId, "current_project", `Web project: ${message.substring(0, 100)}`);
            } else {
                await this.db.storeContextMemory(userId, "current_project", `General project: ${message.substring(0, 100)}`);
            }
        }

        // Detect improvement requests
        if (['better', 'improve', 'enhance', 'add', 'modify', 'change'].some(keyword =>
            messageLower.includes(keyword))) {
            await this.db.storeContextMemory(userId, "last_request", `Improvement request: ${message.substring(0, 100)}`);
        }

        // Store user preferences
        if (messageLower.includes('like') || messageLower.includes('want') || messageLower.includes('prefer')) {
            await this.db.storeContextMemory(userId, "user_preferences", message.substring(0, 150));
        }
    }

    prepareEnhancedPrompt(conversationHistory, contextMemory, currentMessage) {
        let enhancedHistory = [];

        // Add context memory as system context
        if (contextMemory.length > 0) {
            const contextSummary = contextMemory.slice(0, 3).map(ctx => {
                if (ctx.type === "current_project") {
                    return `Current project context: ${ctx.data}`;
                } else if (ctx.type === "last_request") {
                    return `Previous request: ${ctx.data}`;
                } else if (ctx.type === "user_preferences") {
                    return `User preference: ${ctx.data}`;
                }
                return null;
            }).filter(Boolean);

            if (contextSummary.length > 0) {
                enhancedHistory.push({
                    role: "system",
                    content: `Context from previous conversations: ${contextSummary.join(' | ')}`
                });
            }
        }

        // Add conversation history
        enhancedHistory = enhancedHistory.concat(conversationHistory);

        return enhancedHistory;
    }

    formatResponse(response) {
        // Basic formatting for WhatsApp
        let formatted = response
            .replace(/\*\*(.*?)\*\*/g, '*$1*') // Convert **bold** to *bold*
            .replace(/\n{3,}/g, '\n\n'); // Limit consecutive newlines

        // Ensure response isn't too long for WhatsApp
        if (formatted.length > 4000) {
            formatted = formatted.substring(0, 3997) + '...';
        }

        return formatted;
    }
}

module.exports = WhatsAppBotHandlers;