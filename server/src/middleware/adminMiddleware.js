const User = require("../models/User");

module.exports = async (req, res, next) => {
  const user = await User.findById(req.user);

  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }

  if (!user.isAdmin) {
    return res.status(403).json({ message: "Admin only" });
  }

  next();
};
