import mongoose from "mongoose";


export default async function connectDB() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/chat_app");
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
}
