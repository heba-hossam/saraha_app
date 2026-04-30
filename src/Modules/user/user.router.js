import { Router } from "express";
import * as UC from './user.controller.js';
import { allowTo, authentication } from "../../middlewares/auth.middle.js";
import { Validation } from "../../middlewares/validation.middle.js";
import * as UserValidation from "./user.validation.js";

const router = Router();

// Get all users — Admin only
router.get("/", authentication, allowTo(["Admin"]), UC.get_user_data);

// Get my own profile
router.get("/me", authentication, allowTo(["User", "Admin"]), UC.get_my_profile);

// Update profile
router.patch(
    "/updateUserProfile",
    authentication,
    allowTo(["User", "Admin"]),
    Validation(UserValidation.update_user_schema),  // FIX: was missing schema
    UC.update_user_profile
);

// Change password
router.patch(
    "/changePassword",
    authentication,
    allowTo(["User", "Admin"]),
    Validation(UserValidation.changePassword_schema),
    UC.changePass
);

// Delete own account
router.delete("/deleteAccount", authentication, allowTo(["User", "Admin"]), UC.delete_account);

export default router;
