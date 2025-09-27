const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const config = require('./config');

class VeniceAI {
    constructor() {
        this.baseUrl = "https://outerface.venice.ai/api/inference/chat";
        this.headers = config.VENICE_AI_HEADERS;
    }

    generateIds() {
        return {
            requestId: `req_${uuidv4().replace(/-/g, '')}`,
            messageId: `msg_${uuidv4().replace(/-/g, '')}`,
            userId: `user_anon_${uuidv4().replace(/-/g, '')}`
        };
    }

    preparePayload(conversationHistory, userMessage) {
        const ids = this.generateIds();
        
        const currentPrompt = conversationHistory.concat([
            { role: 'user', content: userMessage }
        ]);

        return {
            requestId: ids.requestId,
            conversationType: 'text',
            type: 'text',
            modelId: 'dolphin-3.0-mistral-24b',
            modelName: 'Venice Uncensored',
            modelType: 'text',
            prompt: currentPrompt,
            systemPrompt: '',
            messageId: ids.messageId,
            includeVeniceSystemPrompt: true,
            isCharacter: false,
            userId: ids.userId,
            simpleMode: false,
            characterId: '',
            id: '',
            textToSpeech: {
                voiceId: 'af_sky',
                speed: 1,
            },
            webEnabled: true,
            reasoning: true,
            temperature: 0.3,
            topP: 1,
            clientProcessingTime: 11,
        };
    }

    async getAIResponse(conversationHistory, userMessage) {
        try {
            const payload = this.preparePayload(conversationHistory, userMessage);
            
            const response = await axios.post(this.baseUrl, payload, {
                headers: this.headers,
                timeout: 30000
            });

            if (response.status !== 200) {
                throw new Error(`API returned status ${response.status}`);
            }

            let fullText = '';
            const lines = response.data.split('\n').filter(line => line.trim());

            for (const line of lines) {
                try {
                    const data = JSON.parse(line.trim());
                    if (data && typeof data.content === 'string') {
                        fullText += data.content;
                    }
                } catch (parseError) {
                    // Skip lines that can't be parsed as JSON
                    continue;
                }
            }

            if (!fullText.trim()) {
                return "🤖 I received your message but couldn't generate a proper response. Please try rephrasing your question.";
            }

            return fullText.trim();

        } catch (error) {
            console.error('Venice AI Error:', error.message);
            
            if (error.code === 'ECONNABORTED') {
                return "⏰ The AI is taking too long to respond. Please try again.";
            } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
                return "🌐 Connection error. Please check your internet connection and try again.";
            } else {
                return "❌ An unexpected error occurred. Please try again later.";
            }
        }
    }
}

module.exports = VeniceAI;