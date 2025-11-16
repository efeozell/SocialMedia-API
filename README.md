# SocialMedia-API

Bir sosyal medya uygulamasının temelde ihtiyaç duyacağı tüm isteklere cevap veren bir REST API.

## 🚀 Özellikler

- User Authentication (JWT)
- Post Management (CRUD)
- Comment System
- Like/Unlike System
- Story Feature
- Real-time Messaging
- File Upload (AWS S3)
- Email Verification
- Swagger API Documentation

## 🛠️ Teknolojiler

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Cache**: Redis
- **Authentication**: JWT
- **File Storage**: AWS S3
- **Email**: AWS SES / Resend
- **Containerization**: Docker

## 📦 Kurulum

### Docker ile Çalıştırma

```bash
# Repository'yi klonlayın
git clone https://github.com/efeozell/SocialMedia-API.git
cd SocialMedia-API/api

# Environment variables'ı ayarlayın
cp .env.example .env.docker

# Docker ile başlatın
docker-compose up -d
```

### Manuel Kurulum

```bash
# Dependencies'leri yükleyin
npm install

# Environment variables'ı ayarlayın
cp .env.example .env

# Başlatın
npm run dev
```

## 🌐 API Endpoints

API dokümantasyonu: `http://localhost:5252/api-docs`

### Authentication

- `POST /api/auth/signup` - Kullanıcı kaydı
- `POST /api/auth/login` - Giriş yapma
- `GET /api/auth/verify-email/:token` - Email doğrulama

### Posts

- `GET /api/posts` - Tüm postları getir
- `POST /api/posts` - Yeni post oluştur
- `PUT /api/posts/:id` - Post güncelle
- `DELETE /api/posts/:id` - Post sil

### Comments

- `GET /api/comments/:postId` - Post yorumlarını getir
- `POST /api/comments` - Yorum ekle

## 🔧 Environment Variables

`.env` dosyanızı oluşturun ve aşağıdaki değerleri ayarlayın:

```env
PORT=5252
MONGO_URI=mongodb://localhost:27017/socialmedia-API
REDIS_URL=redis://localhost:6379
ACCESS_TOKEN_SECRET=your-secret
REFRESH_TOKEN_SECRET=your-secret
NODE_ENV=development
AWS_ACCESS_KEY=your-key
AWS_SECRET_KEY=your-secret
EMAIL_FROM=your-email@domain.com
BASE_URL=http://localhost:5252
```

## 📝 License

MIT
