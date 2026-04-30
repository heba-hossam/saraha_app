import { userModel } from "../../DB/Models/user.model.js";
import jwt from "jsonwebtoken";
import CryptoJS from "crypto-js";
import bcrypt from 'bcrypt'; // FIX: was imported as 'bctypt'

// ─── Get All Users (Admin only) ────────────────────────────────────────────────
const get_user_data = async (req, res, next) => {
    try {
        const users = await userModel.find({}).select("-password -token");

        // Decrypt phone numbers for admin view
        const usersWithDecryptedPhone = users.map(user => {
            const userObj = user.toObject();
            if (userObj.phone) {
                try {
                    userObj.phone = CryptoJS.AES.decrypt(userObj.phone, process.env.PHONE_SECRET_KEY)
                        .toString(CryptoJS.enc.Utf8);
                } catch {
                    userObj.phone = "Could not decrypt";
                }
            }
            return userObj;
        });

        return res.json({
            message: "Users retrieved successfully",
            count: users.length,
            users: usersWithDecryptedPhone,
            success: true
        });

    } catch (error) {
        return next(error);
    }
};

// ─── Get My Profile ────────────────────────────────────────────────────────────
const get_my_profile = async (req, res, next) => {
    try {
        const userCheck = req.userCheck;

        const userObj = userCheck.toObject();
        delete userObj.password;
        delete userObj.token;

        if (userObj.phone) {
            userObj.phone = CryptoJS.AES.decrypt(userObj.phone, process.env.PHONE_SECRET_KEY)
                .toString(CryptoJS.enc.Utf8);
        }

        return res.json({ message: "Profile retrieved successfully", user: userObj, success: true });
    } catch (error) {
        return next(error);
    }
};

// ─── Update User Profile ───────────────────────────────────────────────────────
const update_user_profile = async (req, res, next) => {
    try {
        // Prevent updating sensitive fields through this route
        delete req.body.password;
        delete req.body.role;
        delete req.body.token;

        if (req.body.phone) {
            req.body.phone = CryptoJS.AES.encrypt(req.body.phone, process.env.PHONE_SECRET_KEY).toString();
        }

        const updated_user = await userModel.findByIdAndUpdate(
            req.userCheck._id,
            { ...req.body },
            { new: true, runValidators: true }
        ).select("-password -token");

        return res.json({ message: "Profile updated successfully", user: updated_user, success: true });

    } catch (error) {
        return next(error);
    }
};

// ─── Change Password ───────────────────────────────────────────────────────────
const changePass = async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;

        // Compare old password
        const isPasswordMatch = await bcrypt.compare(oldPassword, req.userCheck.password);
        if (!isPasswordMatch) {
            return next(new Error("Old password does not match"));
        }

        // Hash new password
        const hashNewPassword = await bcrypt.hash(newPassword, +process.env.SALT_ROUNDS);

        // Update password and invalidate current token (force re-login)
        await userModel.findByIdAndUpdate(
            req.userCheck._id,
            { password: hashNewPassword, token: null },
            { new: true }
        );

        return res.json({ message: "Password updated successfully — please log in again", success: true });

    } catch (error) {
        return next(error);
    }
};

// ─── Delete Account ────────────────────────────────────────────────────────────
const delete_account = async (req, res, next) => {
    try {
        await userModel.findByIdAndDelete(req.userCheck._id);
        return res.json({ message: "Account deleted successfully", success: true });
    } catch (error) {
        return next(error);
    }
};

export { get_user_data, get_my_profile, update_user_profile, changePass, delete_account };
