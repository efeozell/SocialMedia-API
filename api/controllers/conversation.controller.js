import Conversation from "../db/models/conversation.model.js";
import User from "../db/models/user.model.js";
import CustomError from "../lib/Error.js";
import Response from "../lib/Response.js";
import Message from "../db/models/message.model.js";

export const createConversation = async (req, res) => {
  try {
    const { participants, isGroup, groupName, groupIcon } = req.body;
    const userId = req.user._id;

    if (!Array.isArray(participants)) {
      return res
        .status(400)
        .json(
          Response.errorResponse(new CustomError(400, "Participants must be an array", "InvalidParticipantsFormat"))
        );
    }

    if (!participants || participants.length === 0) {
      return res
        .status(400)
        .json(
          Response.errorResponse(new CustomError(400, "Participants list cannot be empty", "EmptyParticipantsList"))
        );
    }

    if (participants.includes(userId.toString())) {
      return res
        .status(400)
        .json(
          Response.errorResponse(
            new CustomError(400, "Creator cannot be in the participants list", "CreatorInParticipantsList")
          )
        );
    }

    const allParticipants = [...new Set([...participants, userId])];
    let finalConversation;

    //Eger grup konusmasi ise
    if (isGroup === true) {
      if (!groupName) {
        return res
          .status(400)
          .json(
            Response.errorResponse(new CustomError(400, "Group conversations require a group name", "MissingGroupName"))
          );
      }

      if (!Array.isArray(participants)) {
        return res
          .status(400)
          .json(
            Response.errorResponse(new CustomError(400, "Participants must be an array", "InvalidParticipantsFormat"))
          );
      }

      //Grup konusmasi icin Conversation olustur
      finalConversation = await Conversation.create({
        participants: allParticipants,
        isGroup: true,
        groupName: groupName,
        groupIcon: groupIcon || "",
        admins: [userId],
      });
      //Eger grup konusmasi degilse
    } else {
      //Eger katilimcilar 1'den fazla ise hata don
      if (participants.length > 1) {
        return res
          .status(400)
          .json(
            Response.errorResponse(
              new CustomError(400, "One-on-one conversations can only have one participant", "InvalidParticipantsCount")
            )
          );
      }

      //1'e 1 konusmasi icin mevcut katilimciyi degiskende tutuyoruz
      const targetUserId = participants[0];

      //Eger boyle bir sohbet var mi kontrol ediyoruz.
      const existingConversation = await Conversation.findOne({
        isGroup: false,
        participants: { $all: [userId, targetUserId] },
      });

      //Eger zaten boyle bir sohber varsa hata don
      if (existingConversation) {
        return res
          .status(400)
          .json(
            Response.errorResponse(
              new CustomError(400, "Conversation between these users already exists", "ConversationAlreadyExists")
            )
          );
      }

      //Kullanicilar birbirlerini takip ediyor mu ve engelleme durumunu kontrol ediyoruz
      const creator = await User.findById(userId).select("following blockList");
      const targetUser = await User.findById(targetUserId).select("following blockList");

      if (!creator) {
        return res
          .status(404)
          .json(Response.errorResponse(new CustomError(404, "Creator user not found", "CreatorUserNotFound")));
      }

      if (!targetUser) {
        return res
          .status(404)
          .json(Response.errorResponse(new CustomError(404, "Target user not found", "TargetUserNotFound")));
      }

      if (creator.blockList.includes(targetUserId) || targetUser.blockList.includes(userId)) {
        return res
          .status(403)
          .json(Response.errorResponse(new CustomError(403, "You have blocked this user", "UserBlocked")));
      }

      if (!creator.following.includes(targetUserId) || !targetUser.following.includes(userId)) {
        return res
          .status(403)
          .json(
            Response.errorResponse(
              new CustomError(403, "You must follow the user to start a conversation", "NotFollowingUser")
            )
          );
      }

      //1'e 1 konusmasi icin Conversation olustur
      finalConversation = await Conversation.create({
        participants: allParticipants,
        isGroup: false,
      });
    }

    const populatedConversation = await Conversation.findById(finalConversation._id).populate(
      "participants",
      "username name profilePicture"
    );

    res.status(201).json(Response.successResponse(populatedConversation, 201));
  } catch (error) {
    console.log("Error in createConversation: ", error);
    const response = Response.errorResponse(
      new CustomError(500, "Failed to create conversation", "CreateConversationError")
    );
    res.status(500).json(response);
  }
};

export const getUserConversations = async (req, res) => {
  try {
    const { userId } = req.params;
    const loggedInUserId = req.user._id;
    if (loggedInUserId.equals(userId)) {
      return res
        .status(400)
        .json(
          Response.errorResponse(
            new CustomError(400, "Cannot get conversation with yourself", "GetConversationWithSelfError")
          )
        );
    }

    const populateFields = "username name profilePicture";

    const conversations = await Conversation.findOne({
      isGroup: false,
      participants: { $all: [loggedInUserId, userId] },
    })
      .populate("participants", populateFields)
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: populateFields,
        },
      });

    if (!conversations) {
      return res.status(200).json(null);
    }

    res.status(200).json(Response.successResponse(conversations));
  } catch (error) {
    console.log("Error in getUserConversation: ", error);
    const response = Response.errorResponse(error);
    res.status(500).json(response);
  }
};

export const deleteConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res
        .status(404)
        .json(Response.errorResponse(new CustomError(404, "Conversation not found", "ConversationNotFound")));
    }

    //Eger sohbet grup ise admin mi bunu kontrol ediyoruz
    if (conversation.isGroup === true) {
      if (!conversation.admins.includes(userId)) {
        return res
          .status(403)
          .json(
            Response.errorResponse(new CustomError(403, "Only admins can delete the group conversation", "NotAnAdmin"))
          );
      }
    } else {
      //1'e 1 konusmasi ise iki katilimcilarinda silme yetkisi var ama sohbetin katilimcilari arasinda mi kontrol ediyoruz
      if (!conversation.participants.includes(userId)) {
        return res
          .status(403)
          .json(
            Response.errorResponse(
              new CustomError(403, "You are not a participant of this conversation", "NotAParticipant")
            )
          );
      }
    }

    const session = await Conversation.startSession();
    session.startTransaction();
    try {
      await Message.deleteMany({ conversation: conversationId });
      await conversation.deleteOne();
      await session.commitTransaction();
      return res.status(200).json(Response.successResponse("Conversation deleted successfully"));
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error) {
    console.log("Error in deleteConversationById: ", error);
    const response = Response.errorResponse(
      new CustomError(500, "Failed to delete conversation", "DeleteConversationError")
    );
    res.status(500).json(response);
  }
};

export const quitConversationGroup = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;
    //Sohbet idsini bulup eger grup sohbeti ise kullanici katilimcilar dizisinde cikarticaz

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res
        .status(404)
        .json(Response.errorResponse(new CustomError(404, "Conversation not found", "ConversationNotFound")));
    }

    if (!conversation.isGroup) {
      return res
        .status(400)
        .json(
          Response.errorResponse(new CustomError(400, "Only group conversations can be quit", "NotAGroupConversation"))
        );
    }

    const isParticipant = conversation.participants.some((p) => p.equals(userId));
    //kullanici sohbetin katilimcilarinda mi kontrol ediyoruz?
    if (!isParticipant) {
      return res
        .status(400)
        .json(
          Response.errorResponse(
            new CustomError(400, "You are not a participant of this conversation", "NotAParticipant")
          )
        );
    }

    //Eger admin gruptan cikarsa adminligi katilimcilar arasindan birisine veriyoruz
    if (conversation.admins.includes(userId) || conversation.admins.length === 1) {
      conversation.admins = conversation.admins.filter((adminId) => !adminId.equals(userId));
      if (conversation.admins.length === 0 && conversation.participants.length > 1) {
        const newAdminId = conversation.participants.find((participantId) => !participantId.equals(userId));
        conversation.admins.push(newAdminId);
      }
    }

    //Kullaniciyi katilimcilar dizisinden cikart
    conversation.participants = conversation.participants.filter((participantsId) => !participantsId.equals(userId));
    await conversation.save();

    res.status(200).json(Response.successResponse("Successfully quit the conversation group"));
  } catch (error) {
    console.log("Error in quitConversationGroup: ", error);
    const response = Response.errorResponse(
      new CustomError(500, "Failed to quit conversation group", "QuitConversationGroupError")
    );
    res.status(500).json(response);
  }
};

export const getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res
        .status(404)
        .json(Response.errorResponse(new CustomError(404, "Conversation not found", "ConversationNotFound")));
    }

    const isParticipant = conversation.participants.some((p) => p.equals(userId));

    if (!isParticipant) {
      return res
        .status(403)
        .json(
          Response.errorResponse(
            new CustomError(403, "You are not a participant of this conversation", "NotAParticipant")
          )
        );
    }

    res.status(200).json({ message: "Conversation retrieved successfully", data: conversation });
  } catch (error) {
    console.log("Error in getConversationById: ", error);
    const response = Response.errorResponse(
      new CustomError(500, "Failed to get conversation by ID", "GetConversationByIdError")
    );
    res.status(500).json(response);
  }
};
