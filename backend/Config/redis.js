const redis = require('redis');

// Simple Redis client for Upstash
const redisClient = redis.createClient({
    url: process.env.REDIS_URL,
    socket: {
        tls: true,
        connectTimeout: 20000,
        commandTimeout: 5000,
    }
});

// Connection events
redisClient.on('connect', () => {
    console.log('🔄 Connecting to Redis...');
});

redisClient.on('ready', () => {
    console.log('✅ Redis connected and ready!');
});

redisClient.on('error', (err) => {
    console.error('❌ Redis error:', err.message);
});

redisClient.on('end', () => {
    console.log('⚠️ Redis connection ended');
});

// Connect function
const connectRedis = async () => {
    try {
        console.log('� Initializing Redis connection...');
        await redisClient.connect();
    } catch (error) {
        console.error('💥 Failed to connect to Redis:', error.message);
        throw error; // Let the app know Redis failed
    }
};

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('🛑 Shutting down Redis connection...');
    try {
        await redisClient.quit();
    } catch (error) {
        console.error('Error closing Redis:', error.message);
    }
    process.exit(0);
});

module.exports = { redisClient, connectRedis };
