const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    username: {type: String, required: true, unique: true}, // Main display name & @mentions
    avatar: {type: String, default: ''}, // Profile picture URL
    bio: {type: String, default: '', maxlength: 200}, // User bio/status
    isOnline: {type: Boolean, default: false}, // Online status for chat
    lastSeen: {type: Date, default: Date.now}, // Last active time
    friends: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}], // Friend list
    blockedUsers: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}], // Blocked users
    isVerified: {type: Boolean, default: false}, // Email verification status
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for faster queries (only for fields without unique: true)
schema.index({ isOnline: 1 });

module.exports = mongoose.model('User', schema);