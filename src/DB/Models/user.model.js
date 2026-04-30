import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
    username: {
        type: String,
        required: [true, "username is required"],
        lowercase: true,
        minLength: [3, "username at least 3 characters length"],
        maxLength: [15, "username at most 15 characters length"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "email is required"],
        unique: [true, "email must be unique"],
        match: /^[\w\-\.]+@([\w-]+\.)+[\w-]{2,}$/,
        trim: true
    },
    password: {
        type: String,
        required: [true, "password is required"]
    },
    gender: {
        type: String,
        enum: {
            values: ["female", "male", "not specified"],
            message: "gender must be female or male only"
        },
        default: "not specified"
    },
    confirmEmail: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: {
            values: ["User", "Admin"],
            message: "user must be a User or Admin",
        },
        default: "User"
    },
    DOB: String,
    address: String,
    phone: String,
    profile_picture: String,
    token: String
}, { timestamps: true });

export const userModel = mongoose.model('User', userSchema);
