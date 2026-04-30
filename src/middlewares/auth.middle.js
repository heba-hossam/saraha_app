import jwt from 'jsonwebtoken';
import { userModel } from '../DB/Models/user.model.js';

export const role = {
    User: "User",
    Admin: "Admin"
};

export const authentication = async (req, res, next) => {
    let token;
    let token_signature;

    try {
        const { authorization } = req.headers;

        if (!authorization) {
            return next(new Error("Forbidden: no authorization header provided"));
        }

        const [Bearer, extractedToken] = authorization.split(" ");
        token = extractedToken;

        if (!Bearer || !token) {
            return next(new Error("Invalid authorization format. Use: 'User <token>' or 'Admin <token>'"));
        }

        switch (Bearer) {
            case "User":
                token_signature = process.env.USER_TOKEN;
                break;
            case "Admin":
                token_signature = process.env.Admin_Token;
                break;
            default:
                return next(new Error("Invalid Bearer prefix. Must be 'User' or 'Admin'"));
        }

        const { _id } = jwt.verify(token, token_signature);
        const userCheck = await userModel.findById(_id);

        if (!userCheck) {
            return next(new Error("User not found, may have been deleted"));
        }

        req.userCheck = userCheck;
        return next();

    } catch (error) {
        // Handle expired token — issue a refresh token
        if (error.name === "TokenExpiredError") {
            try {
                const { _id } = jwt.verify(token, token_signature, { ignoreExpiration: true });

                const user = await userModel.findById(_id);
                if (!user) {
                    return next(new Error("User not found to refresh token"));
                }

                if (user.token !== token) {
                    return next(new Error("Token mismatch — please log in again"));
                }

                const refresh_Token = jwt.sign(
                    { email: user.email, _id: user._id },
                    user.role === role.User ? process.env.USER_TOKEN : process.env.Admin_Token,
                    { expiresIn: "4h" }
                );

                user.token = refresh_Token;
                await user.save();

                return res.json({ message: "Token refreshed successfully", refresh_Token });
            } catch (refreshError) {
                return next(new Error("Failed to refresh token — please log in again"));
            }
        }

        return next(new Error("Invalid token or session expired"));
    }
};

export const allowTo = (roles = []) => {
    return (req, res, next) => {
        if (!req.userCheck) {
            return next(new Error("Authentication required"));
        }
        if (!roles.includes(req.userCheck.role)) {
            return next(new Error("Forbidden: you don't have permission to access this resource"));
        }
        return next();
    };
};
