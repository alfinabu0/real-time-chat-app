//implement the signup and login functionality using JWT and bcryptjs

export const checkAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        next();
    } else {
        res.status(401).json({ message: "Unauthorized" });
    }
}