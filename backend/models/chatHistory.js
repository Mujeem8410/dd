
const mongoose = require('mongoose');

const PartSchema = new mongoose.Schema({
    text: { type: String, required: true },
}, { _id: false });

const ContentSchema = new mongoose.Schema({
    role: { type: String, enum: ['user', 'model'], required: true },
    parts: { type: [PartSchema], required: true },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });


const ChatHistorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true 
    },
    history: {
        type: [ContentSchema], 
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

ChatHistorySchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const ChatHistory = mongoose.model('ChatHistory', ChatHistorySchema);

module.exports = ChatHistory;
