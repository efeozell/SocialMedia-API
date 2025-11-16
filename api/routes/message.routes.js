import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { sendMessage, getMessages, deleteMessage } from "../controllers/message.controller.js";

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     MessageCreateInput:
 *       type: object
 *       description: Yeni bir mesaj göndermek için
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *           description: Mesaj içeriği
 *           example: "Merhaba, nasılsın?"
 */

/**
 * @swagger
 * components:
 *   parameters:
 *     conversationIdInPath:
 *       in: path
 *       name: conversationId
 *       required: true
 *       schema:
 *         type: string
 *         description: Sohbet ID'si
 *         example: "60d0fe4f5311236168a109ca"
 *     messageIdInPath:
 *       in: path
 *       name: messageId
 *       required: true
 *       schema:
 *         type: string
 *         description: Silinecek mesajın benzersiz kimliği
 *         example: "60d0fe4f5311236168a109ca"
 */

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Mesaj işlemleri
 */

/**
 * @swagger
 * /message/create/{conversationId}:
 *   post:
 *     summary: Yeni bir mesaj gönder
 *     description: Belirtilen sohbet içinde yeni bir mesaj oluşturur.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Sohbet ID'si
 *         example: "60d0fe4f5311236168a109ca"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MessageCreateInput'
 *     responses:
 *       201:
 *         description: Mesaj başarıyla gönderildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       401:
 *         description: Yetkilendirme hatası
 *       403:
 *         description: Sohbet katılımcısı değilsiniz
 *       404:
 *         description: Sohbet bulunamadı
 *       500:
 *         description: Sunucu hatası
 */

/**
 * @swagger
 * /message/{conversationId}:
 *   get:
 *     summary: Sohbet mesajlarını getirir
 *     description: Belirtilen sohbet içindeki tüm mesajları getirir.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/conversationIdInPath'
 *     responses:
 *       200:
 *         description: Mesajlar başarıyla getirildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MessageResponse'
 *       401:
 *         description: Yetkilendirme hatası
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Sohbet katılımcısı değilsiniz
 *       404:
 *         description: Sohbet bulunamadı
 *       500:
 *         description: Sunucu hatası
 */

/**
 * @swagger
 * /message/delete/{messageId}:
 *   delete:
 *     summary: Bir mesajı siler
 *     description: Sadece mesajı gönderen ('sender') kişinin kendi mesajını silmesini sağlar.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/messageIdInPath'
 *     responses:
 *       200:
 *         description: Mesaj başarıyla silindi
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
 *                   example: "Message deleted successfully"
 *       401:
 *         description: Yetkilendirme hatası
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Bu mesajı silme yetkiniz yok
 *       404:
 *         description: Mesaj bulunamadı
 *       500:
 *         description: Sunucu hatası
 */
router.post("/create/:conversationId", protectRoute, sendMessage);

router.get("/:conversationId", protectRoute, getMessages);

router.delete("/delete/:messageId", protectRoute, deleteMessage);

export default router;
