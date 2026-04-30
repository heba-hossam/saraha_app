import { userModel } from "../../DB/Models/user.model.js";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import CryptoJS from "crypto-js";
import { role } from "../../middlewares/auth.middle.js";

// ─── Sign Up ───────────────────────────────────────────────────────────────────
const Sign_UP = async (req, res, next) => {
    try {
        const { username, email, password, confirmPassword, role: userRole, phone, gender } = req.body;

        if (password !== confirmPassword) {
            return next(new Error("Password does not match confirm password"));
        }

        const userCheck = await userModel.findOne({ email });
        if (userCheck) {
            return next(new Error("Email already exists"));
        }

        const hashPassword = await bcrypt.hash(password, +process.env.SALT_ROUNDS);

        // Encrypt phone number if provided
        const Encrypt_phone = phone
            ? CryptoJS.AES.encrypt(phone, process.env.PHONE_SECRET_KEY).toString()
            : undefined;

        const user = new userModel({
            username,
            email,
            password: hashPassword,
            gender,
            role: userRole,
            phone: Encrypt_phone
        });

        await user.save();

        return res.status(201).json({ message: "User registered successfully", success: true });

    } catch (error) {
        return next(error);
    }
};

// ─── Sign In ───────────────────────────────────────────────────────────────────
const signIN = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const userCheck = await userModel.findOne({ email });
        if (!userCheck) {
            return next(new Error("Invalid email or password"));
        }

        const passwordMatch = await bcrypt.compare(password, userCheck.password);
        if (!passwordMatch) {
            return next(new Error("Invalid email or password"));
        }

        const userToken = jwt.sign(
            { email, _id: userCheck._id },
            userCheck.role === role.User ? process.env.USER_TOKEN : process.env.Admin_Token,
            { expiresIn: '4h' }
        );

        userCheck.token = userToken;
        await userCheck.save();

        return res.json({ message: "Logged in successfully", token: userToken, success: true });

    } catch (error) {
        return next(error);
    }
};

export { Sign_UP, signIN };
