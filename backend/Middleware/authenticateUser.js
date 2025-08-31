const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateUser = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
        if (!token) {
            return res.status(401).json({ error: "Unauthorized access, please login first" });
        }

        // Use the correct secret name
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        if (!decoded || !decoded.id) {
            return res.status(403).json({ error: "Invalid token" });
        }

        // Attach all decoded info if needed
        req.user = { id: decoded.id };
        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
};

module.exports = authenticateUser;