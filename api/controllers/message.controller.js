import Conversation from "../db/models/conversation.model.js";
import Message from "../db/models/message.model.js";
import CustomError from "../lib/Error.js";
import Response from "../lib/Response.js";

export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;
    const senderId = req.user._id;
    if (!content || content.trim() === "" || content.trim().length === 0 || typeof content !== "string") {
      return res.status(400).json({ message: "Message content cannot be empty" });
    }

    const conversation = await Conversation.findById(conversationId).populate("participants", "_id");
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isParticipant = conversation.participants.some((participant) => participant._id.toString() === senderId);
    if (!isParticipant) {
      return res.status(403).json({ message: "You are not a participant in this conversation" });
    }

    const readBy = conversation.participants.filter((participant) => participant._id.toString() !== senderId);

    const newMessage = await Message.create({
      conversation: conversationId,
      sender: senderId,
      content,
      readBy: readBy.map((user) => user._id),
    });

    conversation.lastMessage = newMessage._id;

    await conversation.save();
    return res.status(201).json({ message: "Message sent successfully", data: newMessage });
  } catch (error) {
    console.log("Error in sendMessage: ", error);
    const response = Response.errorResponse(new CustomError(500, "Internal Server Error", "InternalError"));
    return res.status(response.statusCode).json(response);
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    //Sohbeti bul
    const conversation = await Conversation.findById(conversationId).populate("participants", "_id");
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    //Sohbet katilimcisi mi kontrol et
    if (!conversation.participants.some((participant) => participant._id.toString() === userId.toString())) {
      return res.status(403).json({ message: "You are not a participant in this conversation" });
    }

    //Eger katilimci ise sohbet mesajlarini getir
    const messages = await Message.find({ conversation: conversationId }).sort({ createdAt: 1 });
    if (messages.length === 0) {
      return res.status(404).json({ message: "No messages found in this conversation" });
    }

    return res.status(200).json(Response.successResponse(messages, 200));
  } catch (error) {
    console.log("Error in getMessages: ", error);
    const response = Response.errorResponse(new CustomError(500, "Internal Server Error", "InternalError"));
    return res.status(response.statusCode).json(response);
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You are not authorized to delete this message" });
    }

    const conversation = await Conversation.findById(message.conversation);
    if (conversation && conversation.lastMessage?.toString() === messageId) {
      const newLastMessage = await Message.findOne({ conversation: conversation._id, _id: { $ne: messageId } }).sort({
        createdAt: -1,
      });

      conversation.lastMessage = newLastMessage ? newLastMessage._id : null;
      await conversation.save();
    }

    await message.deleteOne();
    return res.status(200).json({ message: "Message deleted successfully" });
  } catch (error) {
    console.log("Error in deleteMessage: ", error);
    const response = Response.errorResponse(new CustomError(500, "Internal Server Error", "InternalError"));
    return res.status(response.statusCode).json(response);
  }
};
