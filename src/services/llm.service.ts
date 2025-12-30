import { Ollama } from 'ollama';

interface GenerateConversationParams {
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
    tone: 'formal' | 'informal' | 'neutral';
    wordLimit: number;
    vocabularyWords?: string[];
}

interface ConversationLine {
    speaker: 'A' | 'B';
    text: string;
}

class LLMService {
    private ollama: Ollama;
    private readonly model = 'llama3.2';

    constructor() {
        // Initialize Ollama client (defaults to http://localhost:11434)
        this.ollama = new Ollama();
    }

    /**
     * Generate a conversation using Ollama
     */
    async generateConversation(params: GenerateConversationParams): Promise<ConversationLine[]> {
        const prompt = this.buildPrompt(params);

        try {
            // Calculate tokens needed: words * 1.33 (tokens per word) + buffer
            // For 2000 words, we need ~2660 tokens
            const tokensNeeded = Math.ceil(params.wordLimit * 1.33 * 1.2); // 20% buffer
            const numPredict = Math.max(500, Math.min(tokensNeeded, 4096)); // Cap at 4096

            const response = await this.ollama.generate({
                model: this.model,
                prompt,
                stream: false,
                options: {
                    temperature: 0.8,
                    num_predict: numPredict,
                },
            });

            return this.parseConversation(response.response);
        } catch (error: any) {
            console.error('Ollama API Error:', error);

            if (error.message?.includes('ECONNREFUSED')) {
                throw new Error('Ollama server is not running. Please start it with: ollama serve');
            }

            throw new Error(`Failed to generate conversation: ${error.message}`);
        }
    }

    /**
     * Build the prompt for conversation generation
     */
    private buildPrompt(params: GenerateConversationParams): string {
        const { topic, difficulty, tone, wordLimit, vocabularyWords } = params;

        const topicNames: Record<string, string> = {
            office: 'Office & Workplace',
            home: 'Home & Family',
            shopping: 'Shopping & Retail',
            meeting: 'Business Meeting',
            restaurant: 'Restaurant & Dining',
            travel: 'Travel & Vacation',
            health: 'Health & Medical',
            education: 'Education & School',
            technology: 'Technology & Gadgets',
            sports: 'Sports & Fitness',
            entertainment: 'Entertainment & Movies',
            weather: 'Weather & Seasons',
            finance: 'Banking & Finance',
            socialMedia: 'Social Media & Internet',
        };

        const difficultyDesc: Record<string, string> = {
            easy: 'simple vocabulary, short sentences, common words',
            medium: 'intermediate vocabulary, varied sentence structures',
            hard: 'advanced vocabulary, complex sentences, professional language',
        };

        const toneDesc: Record<string, string> = {
            formal: 'formal and professional',
            informal: 'casual and friendly',
            neutral: 'neutral and balanced',
        };

        const topicName = topicNames[topic] || topic;
        const estimatedExchanges = Math.max(4, Math.floor(wordLimit / 12));

        let prompt = `You are a helpful assistant that generates natural English conversations for language learning. Always format conversations with "A:" and "B:" prefixes for each speaker.

Generate a natural English conversation between two people (Speaker A and Speaker B) about "${topicName}".

Requirements:
- Difficulty: ${difficulty} (${difficultyDesc[difficulty]})
- Tone: ${toneDesc[tone] || 'neutral'}
- **CRITICAL**: The conversation MUST be approximately ${wordLimit} words in total length. This is very important - aim for ${wordLimit} words.
- Estimated exchanges needed: approximately ${estimatedExchanges} back-and-forth exchanges
- Make it sound like a real human conversation with natural flow
- Include greetings, topic discussion, questions, responses, and a natural ending
- Each speaker should respond meaningfully to what the other person said
- Continue the conversation until you reach approximately ${wordLimit} total words`;


        if (vocabularyWords && vocabularyWords.length > 0) {
            prompt += `\n- IMPORTANT: Naturally incorporate these vocabulary words/phrases in the conversation: ${vocabularyWords.join(', ')}`;
        }

        prompt += `\n\nFormat each line exactly like this:
A: [Speaker A's dialogue]
B: [Speaker B's dialogue]

Start the conversation now:`;

        return prompt;
    }

    /**
     * Parse LLM response into conversation format
     */
    private parseConversation(text: string): ConversationLine[] {
        const lines: ConversationLine[] = [];
        const regex = /^([AB]):\s*(.+)$/gm;
        let match;

        while ((match = regex.exec(text)) !== null) {
            const speaker = match[1] as 'A' | 'B';
            const dialogue = match[2].trim();
            if (dialogue) {
                lines.push({ speaker, text: dialogue });
            }
        }

        // If parsing failed, try alternative formats
        if (lines.length === 0) {
            const altRegex = /^(?:Speaker\s+)?([AB]):\s*(.+)$/gm;
            while ((match = altRegex.exec(text)) !== null) {
                const speaker = match[1] as 'A' | 'B';
                const dialogue = match[2].trim();
                if (dialogue) {
                    lines.push({ speaker, text: dialogue });
                }
            }
        }

        // If still no lines, try to extract any dialogue-like content
        if (lines.length === 0) {
            const fallbackLines = text.split('\n').filter(line => line.trim());
            let currentSpeaker: 'A' | 'B' = 'A';
            for (const line of fallbackLines) {
                const cleanLine = line.replace(/^[-*•]\s*/, '').trim();
                if (cleanLine && cleanLine.length > 5) {
                    lines.push({ speaker: currentSpeaker, text: cleanLine });
                    currentSpeaker = currentSpeaker === 'A' ? 'B' : 'A';
                }
            }
        }

        return lines;
    }

    /**
     * Check if Ollama is available
     */
    async checkAvailability(): Promise<boolean> {
        try {
            await this.ollama.list();
            return true;
        } catch (error) {
            return false;
        }
    }
}

export const llmService = new LLMService();
