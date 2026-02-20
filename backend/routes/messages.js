import express from 'express';
import mongoose from 'mongoose';
import { authMiddleware as auth } from '../middleware/auth.js';
import Message from '../models/Message.js';

const router = express.Router();

// Get messages for an entity
router.get('/:entityModel/:entityId', auth, async (req, res) => {
    try {
        const { entityModel, entityId } = req.params;

        // Find messages related to this entity
        const messages = await Message.find({
            entityModel: entityModel,
            entityId: entityId
        })
            .populate('sender', 'firstName lastName role')
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (err) {
        console.error('Error fetching messages:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// Post a new message
router.post('/', auth, async (req, res) => {
    try {
        const { entityId, entityModel, message, receiver } = req.body;

        const newMessage = new Message({
            sender: req.user.id,
            receiver: receiver || null,
            entityId,
            entityModel,
            message
        });

        await newMessage.save();

        // Populate sender info to return
        const populatedMessage = await Message.findById(newMessage._id).populate('sender', 'firstName lastName role');

        res.json(populatedMessage);
    } catch (err) {
        console.error('Error creating message:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

export default router;
