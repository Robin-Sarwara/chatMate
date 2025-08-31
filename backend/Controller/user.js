const users = require("../Models/users");
const getUser = async(req, res)=>{
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(400).json({ error: "User ID not found in request" });
        }
        const user = await users.findById(userId).select("-password -__v");
        if(!user){
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json({ message: "User retrieved successfully", user });
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = { getUser };
