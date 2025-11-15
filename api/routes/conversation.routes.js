import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {
  createConversation,
  getUserConversations,
  deleteConversationById,
  quitConversationGroup,
} from "../controllers/conversation.controller.js";

const router = express.Router();

router.post("/create", protectRoute, createConversation);

router.get("/:userId", protectRoute, getUserConversations);

router.delete("/delete/:conversationId", protectRoute, deleteConversationById);

router.post("/quit/:conversationId", protectRoute, quitConversationGroup);

export default router;
