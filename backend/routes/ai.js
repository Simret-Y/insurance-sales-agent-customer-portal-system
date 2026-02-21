import express from 'express';
import AIService from '../services/aiService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const aiService = new AIService();

// Public chat query (no auth required for basic widget)
router.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const response = await aiService.getChatbotResponse(message);
        res.json({ response });
    } catch (error) {
        res.status(500).json({ error: 'AI processing failed' });
    }
});

// Protected specialized queries
router.post('/analyze-claim', authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        const analysis = await aiService.analyzeClaimText(text);
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: 'Analysis failed' });
    }
});

export default router;
