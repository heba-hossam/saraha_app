import { Router } from "express";
import { Validation } from "../../middlewares/validation.middle.js";
import * as MSGValidation from "./message.validation.js";
import * as MC from "./message.controller.js";
import { allowTo, authentication } from "../../middlewares/auth.middle.js";

const router = Router();

// Send a message
// FIX: allowTo(['user']) → allowTo(['User']) (must match role enum exactly)
router.post(
    '/send',
    authentication,
    allowTo(['User']),
    Validation(MSGValidation.sendMessageSchema),
    MC.send_message
);

// Get a single message by ID
// FIX: was missing '/' before ':messageID'
router.get(
    "/get/:messageID",
    authentication,
    allowTo(['User', 'Admin']),
    Validation(MSGValidation.get_single_message_schema),
    MC.get_single_message
);

// Get all messages (inbox or outbox)
router.get(
    "/all",
    authentication,
    allowTo(["User", "Admin"]),
    Validation(MSGValidation.get_all_messages_schema),
    MC.get_all_messages
);

// Update a message (sender only)
router.patch(
    "/update/:messageID",
    authentication,
    allowTo(["User"]),
    MC.update_message
);

// Delete a message (sender or receiver)
router.delete(
    "/delete/:messageID",
    authentication,
    allowTo(["User", "Admin"]),
    MC.delete_message
);

export default router;
