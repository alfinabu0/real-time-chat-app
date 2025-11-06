import { Router } from "express";
import argon2 from "argon2";
import crypto from "crypto";
import { Strategy as LocalStrategy } from "passport-local";
import passport from "passport";
import User from "../models/User.js";

const router = Router();

passport.use(new LocalStrategy({
    usernameField: "email",
    passwordField: "password"
}, async (email, password, done) => {
    try {
        const user = await User.findOne({ email });
        if (!user) { 
            return done(null, false, { message: "User not found" });
        }

        // verify password with the salt
        const isValid = await argon2.verify(user.password, password, { secret: Buffer.from(process.env.ARGON2PEPPER, "hex") });
        if (!isValid) {
            return done(null, false, { message: "Invalid password" });
        }
        return done(null, user);
        
    } catch (error) {
        
    }
 
}))

//todo remove storing entire user object in session and store only necessary info like user id

passport.serializeUser((user, done) => {
    process.nextTick(() => done(null, user));
});

passport.deserializeUser((user, done) => {
    process.nextTick(() => done(null, user));
});


//todo : send a response middlware to handle success and failure of login  also study the effect of next()


router.post("/login", passport.authenticate("local"), (req, res, next) => {
    if (req.user) {
        res.status(200).json({ message: "Login successful", user: req.user });
    } else {
        res.status(401).json({ message: "Login failed" });
    }
});

//todo : add input validation using express-validator package and learn about error handling middleware in express instead of try catch in every route handler
router.post("/register", async (req, res) => {
    const { fullName, email, password } = req.body;
    
    if (!fullName || !email || !password) {
        res.status(400).send("All fields are required");
        return;
    }

    try {

        let user = await User.findOne({ email: email })
        if (user) { 
            res.status(400).send("User already exists");
            return;
        }

        const pepper = Buffer.from(process.env.ARGON2PEPPER, "hex");
        const hashedPassword = await argon2.hash(password, { secret: pepper });

        user = new User({
            fullName,
            email,
            password: hashedPassword
        })

        await user.save();
        res.status(201).send("User registered successfully");
        

        

        

        
        
    } catch (error) {
        res.status(500).send(error)
    }
});

export default router;