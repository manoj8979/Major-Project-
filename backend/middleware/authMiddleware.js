const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Access denied. No token." });
    }

    const token = authHeader.split(" ")[1];

    try {
        const verified = jwt.verify(token, "secretkey123");
        req.user = verified;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token." });
    }
}

module.exports = authMiddleware;