import express from "express";
import authRouter from "./routes/auth.js";
import connectDB from "./db.js";
import bodyParser from "body-parser";
import session from "express-session";
import MongoStore from "connect-mongo";
import { randomBytes } from "crypto";
import passport from "passport";
import { checkAuth } from "./controllers/auth.js";
import expressWs from "express-ws";


const app = express();
const wsInstance = expressWs(app);
const wsClients = new Set();





//todo : learn about csrf protection and the prevention method of csrf token using csurf package

app.use(bodyParser.json());

const sessCookieSettings = {
    httpOnly: true,
    sameSite: true,
    secure: app.get("env") === "production",
    maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    
    
    





}

app.use(session({
    secret: [process.env.LATEST_SECRET_KEY],
    saveUninitialized: false,
    resave: false, // 1 week
    cookie: sessCookieSettings,
    store: MongoStore.create({
        mongoUrl: process.env.DB_URL,
        collectionName: "sessions",
        ttl: 60 * 60 * 24 * 7

    })
    
}))

app.use(passport.authenticate("session"));
// app.use("/", mainRouter);
app.use("/", authRouter);
app.use(checkAuth);
app.ws("/chat", (ws, req) => {
    console.log(req.user)

    wsClients.add({ ws, userId: req.user._id });
    console.log(wsClients.entries());
    ws.on("message", (sendData) => {
        // check if the receiver is connected and find the receiver socket from wsClients
        sendData = JSON.parse(sendData);
        const receiverClient = Array.from(wsClients).find(client => client.userId === sendData.receiverId);
        console.log("Receiver Client:", receiverClient);
        if (receiverClient) {
            receiverClient.ws.send(JSON.stringify({
                type: "message:receive",
                data: {
                    senderId: req.user.id,
                    message: sendData.message,
                    timestamp: new Date().toISOString()
                }
            }));
        }
    })
});





async function startServer() {
    try {
        await connectDB();
    } catch (error) {
        console.error("Error starting server:", error);
        return;
    }
    app.listen(3000, () => {
        console.log("Server is running on port 3000");
    });
}

startServer();
