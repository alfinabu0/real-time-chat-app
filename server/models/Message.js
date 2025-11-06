import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema({
    text: { type: String, required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    timestamp: { type: Date, default: Date.now },
    read: { type: Boolean, default: false }
 
});

messageSchema.index({ senderId: 1, receiverId: 1, timestamp: -1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;