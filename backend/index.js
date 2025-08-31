const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./Models/dbConnection');
const { connectRedis } = require('./Config/redis');  
const app = express();
const port = process.env.PORT || 5000;
const cookieParser = require('cookie-parser');
const authRoutes = require('./Routes/auth');
const userRoutes = require('./Routes/user');


app.use(cors({
    origin: 'http://localhost:5173',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}))

app.use(express.json());
app.use(cookieParser());

app.use('/api', authRoutes)
app.use('/api', userRoutes);

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.listen(port, async () => {
    console.log(`Server is running on http://localhost:${port}`);
    // Initialize Redis connection
    await connectRedis();
});

