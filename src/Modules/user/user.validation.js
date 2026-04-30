import Joi from "joi";

export const update_user_schema = Joi.object({
    username: Joi.string().min(3).max(15),
    email: Joi.string().email(),
    gender: Joi.string().valid("male", "female", "not specified").default("not specified"),
    phone: Joi.string().pattern(/^01[0-2,5][0-9]{8}$/),
    DOB: Joi.string(),
    address: Joi.string()
}).required();

// FIX: confirmPassword should ref "newPassword", not "password"
export const changePassword_schema = Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).not(Joi.ref("oldPassword")).required()
        .messages({ "any.invalid": "New password must be different from old password" }),
    confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required()
        .messages({ "any.only": "Passwords do not match" })
}).required();
