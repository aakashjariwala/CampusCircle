const Message = require('../models/messageModel')
const mongoose = require('mongoose')

const Circle = require('../models/circleModel')

// GET /api/messages/:id, where :id is a circle (its group chat) or another user (your DMs with them).
// The server decides what you may read, so other people's DMs never reach the browser.
const getMessages = async (req, res) => {
    const id = req.params.id
    const me = String(req.user._id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ error: 'No such chat' })
    }
    const circle = await Circle.findById(id)
    let query
    if (circle) {
        if (!circle.members.map(String).includes(me)) {
            return res.status(403).json({ error: 'Join the circle to read its chat' })
        }
        query = { circles: id }
    } else {
        // A DM is stored with [recipient, sender], so a conversation is every message holding exactly both.
        query = { circles: { $all: [id, me], $size: 2 } }
    }
    const messages = await Message.find(query).sort({ createdAt: 1 })
    res.status(200).json(messages)
}

const createMessage = async (req, res) => {
    const {message, username, circle, isDM} = req.body;
    const user = req.user._id;

    let emptyFields = []
    if(!message) {
        emptyFields.push('message')
    }
    if(!user) {
        emptyFields.push('user')
    }
    if (!circle) {
        emptyFields.push('circle')
    }
    if(emptyFields.length > 0) {
        return res.status(400).json({ error: 'Please fill in all fields', emptyFields })
    }
    const circles = []
    circles.push(circle)
    if (isDM) circles.push(user)
    try {
        const message1 = await Message.create({user, username, message, circles})
        res.status(200).json(message1)
    } catch (error) {
        res.status(400).json({error: error.message})
    }
}

module.exports = { 
    getMessages,
    createMessage,
}