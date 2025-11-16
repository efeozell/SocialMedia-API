import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {
  createConversation,
  getUserConversations,
  deleteConversationById,
  quitConversationGroup,
  getConversationById,
} from "../controllers/conversation.controller.js";

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ConversationCreateInput:
 *       type: object
 *       description: Yeni bir sohbet (1'e 1 veya grup) oluşturmak için
 *       required:
 *         - participants
 *       properties:
 *         participants:
 *           type: array
 *           items:
 *             type: string
 *           description: Katılımcıların User ID'leri
 *           example: ["60d21b4667d0d8992e610c85", "60d21b4667d0d8992e610c86"]
 *         isGroup:
 *           type: boolean
 *           description: Grup sohbeti mi?
 *           example: false
 *         groupName:
 *           type: string
 *           description: Grup adı (sadece grup sohbetleri için)
 *           example: "Arkadaşlar Grubu"
 *         groupIcon:
 *           type: string
 *           description: Grup ikonu URL'i
 *           example: "https://example.com/group-icon.jpg"
 *     ConversationResponse:
 *       type: object
 *       description: Sohbet bilgileri
 *       properties:
 *         _id:
 *           type: string
 *           example: "60d21b4667d0d8992e610c85"
 *         participants:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/UserBasicInfo'
 *         isGroup:
 *           type: boolean
 *           example: false
 *         groupName:
 *           type: string
 *           example: "Arkadaşlar Grubu"
 *         groupIcon:
 *           type: string
 *           example: "https://example.com/group-icon.jpg"
 *         admins:
 *           type: array
 *           items:
 *             type: string
 *           description: Grup yöneticilerinin ID'leri
 *         lastMessage:
 *           $ref: '#/components/schemas/MessageResponse'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     MessageResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         sender:
 *           $ref: '#/components/schemas/UserBasicInfo'
 *         content:
 *           type: string
 *           example: "Merhaba, nasilsin?"
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   name: Conversations
 *   description: Konusma islemleri
 */

/**
 * @swagger
 * /conversation/create:
 *   post:
 *     summary: Yeni bir konuşma oluşturur
 *     description: İki kişi arasında veya grup sohbeti oluşturur. 1'e 1 sohbet için sadece bir katılımcı, grup için birden fazla katılımcı gerekir.
 *     tags: [Conversations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConversationCreateInput'
 *     responses:
 *       201:
 *         description: Konuşma başarıyla oluşturuldu
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ConversationResponse'
 *       400:
 *         description: Geçersiz istek verisi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Yetkisiz erişim
 *       403:
 *         description: Kullanıcı bloklanmış veya takip etmiyor
 *       404:
 *         description: Hedef kullanıcı bulunamadı
 *       500:
 *         description: Sunucu hatası
 *
 * /conversation/{userId}:
 *   get:
 *     summary: Kullanıcı ile olan konuşmayı getirir
 *     description: Belirtilen kullanıcı ile olan 1'e 1 konuşmayı getirir
 *     tags: [Conversations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: Konuşma yapılacak kullanıcının ID'si
 *         example: "60d21b4667d0d8992e610c85"
 *     responses:
 *       200:
 *         description: Konuşma bilgileri getirildi (null olabilir)
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: "null"
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       $ref: '#/components/schemas/ConversationResponse'
 *       401:
 *         description: Yetkisiz erişim
 *       500:
 *         description: Sunucu hatası
 *
 * /conversation/delete/{conversationId}:
 *   delete:
 *     summary: Konuşmayı siler
 *     description: Belirtilen konuşmayı tamamen siler
 *     tags: [Conversations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Silinecek konuşmanın ID'si
 *         example: "60d21b4667d0d8992e610c85"
 *     responses:
 *       200:
 *         description: Konuşma başarıyla silindi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Conversation deleted successfully"
 *       401:
 *         description: Yetkisiz erişim
 *       403:
 *         description: Bu konuşmayı silme yetkiniz yok
 *       404:
 *         description: Konuşma bulunamadı
 *       500:
 *         description: Sunucu hatası
 *
 * /conversation/quit/{conversationId}:
 *   post:
 *     summary: Grup konuşmasından ayrılır
 *     description: Kullanıcı grup konuşmasından ayrılır
 *     tags: [Conversations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Ayrılınacak grup konuşmasının ID'si
 *         example: "60d21b4667d0d8992e610c85"
 *     responses:
 *       200:
 *         description: Gruptan başarıyla ayrıldı
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Left group successfully"
 *       401:
 *         description: Yetkisiz erişim
 *       403:
 *         description: Bu grup konuşmasından ayrılma yetkiniz yok
 *       404:
 *         description: Grup konuşması bulunamadı
 *       500:
 *         description: Sunucu hatası
 *
 * /conversation/get/{conversationId}:
 *   get:
 *     summary: Ilgili sohbeti sohbetId ile getirir
 *     description: Belirtilen sohbeti getirir
 *     tags: [Conversations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Getirilecek sohbetin ID'si
 *         example: "60d21b4667d0d8992e610c85"
 *     responses:
 *       200:
 *         description: Konuşma bilgileri getirildi (null olabilir)
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: "null"
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       $ref: '#/components/schemas/ConversationResponse'
 *       401:
 *         description: Yetkisiz erişim
 *       500:
 *         description: Sunucu hatası
 */

router.post("/create", protectRoute, createConversation);

router.get("/:userId", protectRoute, getUserConversations);

router.get("/get/:conversationId", protectRoute, getConversationById);

router.delete("/delete/:conversationId", protectRoute, deleteConversationById);

router.post("/quit/:conversationId", protectRoute, quitConversationGroup);

export default router;
