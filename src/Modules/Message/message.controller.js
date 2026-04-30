import { msgModel } from "../../DB/Models/message.model.js";
import { userModel } from "../../DB/Models/user.model.js";
import { flags } from "./message.validation.js";

// ─── Send Message ──────────────────────────────────────────────────────────────
const send_message = async (req, res, next) => {
    try {
        const { content, reciever } = req.body;

        const recieverUser = await userModel.findById(reciever);
        if (!recieverUser) {
            return next(new Error("Receiver user not found"));
        }

        // Prevent sending a message to yourself
        if (reciever === req.userCheck._id.toString()) {
            return next(new Error("You cannot send a message to yourself"));
        }

        const message = await msgModel.create({
            content,
            reciever,
            sender: req.userCheck._id
        });

        return res.status(201).json({ message: "Message sent successfully", result: message, success: true });

    } catch (error) {
        return next(error);
    }
};

// ─── Get Single Message ────────────────────────────────────────────────────────
// FIX: messageID comes from req.params, not req.body
const get_single_message = async (req, res, next) => {
    try {
        const { messageID } = req.params;

        const message = await msgModel.findById(messageID)
            .populate("sender", "username email")
            .populate("reciever", "username email");

        if (!message) {
            return next(new Error("Message not found"));
        }

        const userId = req.userCheck._id.toString();
        const isReciever = message.reciever._id.toString() === userId;
        const isSender = message.sender._id.toString() === userId;

        if (!isReciever && !isSender) {
            return next(new Error("Unauthorized: you are not the sender or receiver of this message"));
        }

        return res.json({ success: true, result: message });

    } catch (error) {
        return next(error);
    }
};

// ─── Get All Messages (Inbox / Outbox) ────────────────────────────────────────
// FIX: msgModel.find() was missing the filter object
const get_all_messages = async (req, res, next) => {
    try {
        const { flag } = req.query;

        if (!flag) {
            return next(new Error("'flag' query param is required (inbox or outbox)"));
        }

        let messages;

        if (flag === flags.inbox) {
            messages = await msgModel
                .find({ reciever: req.userCheck._id })
                .populate("sender", "username email")
                .sort({ createdAt: -1 });

            return res.json({ message: "Inbox messages", count: messages.length, messages, success: true });

        } else if (flag === flags.outbox) {
            messages = await msgModel
                .find({ sender: req.userCheck._id })
                .populate("reciever", "username email")
                .sort({ createdAt: -1 });

            return res.json({ message: "Outbox messages", count: messages.length, messages, success: true });

        } else {
            return next(new Error("flag must be 'inbox' or 'outbox'"));
        }

    } catch (error) {
        return next(error);
    }
};

// ─── Update Message ────────────────────────────────────────────────────────────
const update_message = async (req, res, next) => {
    try {
        const { messageID } = req.params;
        const { content } = req.body;

        const message = await msgModel.findById(messageID);
        if (!message) {
            return next(new Error("Message not found"));
        }

        // Only the sender can edit their message
        if (message.sender.toString() !== req.userCheck._id.toString()) {
            return next(new Error("Unauthorized: only the sender can edit this message"));
        }

        message.content = content;
        await message.save();

        return res.json({ message: "Message updated successfully", result: message, success: true });

    } catch (error) {
        return next(error);
    }
};

// ─── Delete Message ────────────────────────────────────────────────────────────
const delete_message = async (req, res, next) => {
    try {
        const { messageID } = req.params;

        const message = await msgModel.findById(messageID);
        if (!message) {
            return next(new Error("Message not found"));
        }

        const userId = req.userCheck._id.toString();
        const isReciever = message.reciever.toString() === userId;
        const isSender = message.sender.toString() === userId;

        // Both sender and receiver can delete
        if (!isReciever && !isSender) {
            return next(new Error("Unauthorized: you cannot delete this message"));
        }

        await msgModel.findByIdAndDelete(messageID);

        return res.json({ message: "Message deleted successfully", success: true });

    } catch (error) {
        return next(error);
    }
};

export { send_message, get_single_message, get_all_messages, update_message, delete_message };
