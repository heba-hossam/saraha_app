import Joi from "joi";
import mongoose from "mongoose";

export const flags = {
    inbox: "inbox",
    outbox: "outbox"
};

// FIX: was missing () on .required at the end
export const sendMessageSchema = Joi.object({
    content: Joi.string().required(),
    reciever: Joi.string().custom((value, helpers) => {
        if (mongoose.Types.ObjectId.isValid(value)) {
            return value;
        }
        return helpers.error("any.invalid");
    }).required().messages({ "any.invalid": "Receiver is not a valid ID" })
}).required();

export const get_single_message_schema = Joi.object({
    messageID: Joi.string().custom((value, helpers) => {
        if (mongoose.Types.ObjectId.isValid(value)) {
            return value;
        }
        return helpers.error("any.invalid");
    }).required().messages({ "any.invalid": "Not a valid message ID" })
}).required();

export const get_all_messages_schema = Joi.object({
    flag: Joi.string().valid(...Object.values(flags)).required()
}).required();
