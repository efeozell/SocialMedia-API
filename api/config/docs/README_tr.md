<div align="right">
  <small>
    <a href="https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/README_tr.md">🇹🇷 Türkçe versiyon için tıklayınız</a>
  </small>
</div>

# SocialMedia-API

## 🌐 API Dokümantasyonu

📚 **Swagger UI**: `http://localhost:5252/api-docs`  
🔍 **Health Check**: `http://localhost:5252/health`

![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger1.png?raw=true)
![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger2.png?raw=true)
![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger3.png?raw=true)

Bu proje, Node.js, Express ve MongoDB kullanılarak sıfırdan oluşturulmuş, yüksek performanslı, ölçeklenebilir ve tamamen belgelenmiş bir sosyal medya RESTful API'sidir.

Bu, basit bir CRUD (Create, Read, Update, Delete) uygulamasının çok ötesindedir. Bu API, karmaşık iş mantığını (business logic), derinlemesine veri ilişkilerini ve gerçek dünya senaryolarının gerektirdiği sağlam güvenlik kontrollerini ele almak için tasarlanmıştır.

Bu API'nin tasarımı, "sadece çalışsın" mantığına değil, "doğru ve verimli çalışsın" ilkesine dayanır. Asıl odak noktası, yüzeysel özellikler değil, altta yatan mimarinin sağlamlığıdır.

API, sadece veri saklamakla kalmaz, verinin anlamlı kalmasını sağlar.

Veri Bütünlüğü (Data Integrity): Bir ana yorum (Comment) silindiğinde, sistem bu yoruma ait tüm yanıtları (Reply) ve bu yanıtların tüm beğenilerini (Like) de kademeli (cascading) olarak temizler. Veritabanında asla "yetim" (orphan) veri bırakılmaz.

Durum Yönetimi (State Management): Senin de bahsettiğin gibi; bir grup sohbetinin (Conversation) son yöneticisi (admin) gruptan ayrılırsa, sistem grubu kilitlemek yerine, kalan katılımcılardan birini otomatik olarak yeni yönetici olarak atar. Bu, uygulamanın kendi kendini onarmasını (self-healing) sağlar.

## ⚡Performans ve Ölçeklenebilirlik

Performans Odaklı Sorgular: Ana akış (getPostForFlow) gibi karmaşık veri gerektiren endpoint'ler, find() ile birden fazla sorgu yapmak yerine, MongoDB'nin Aggregation Pipeline'ını ($lookup, $facet, $project) kullanır. Bu sayede, "gönderi sayısı", "beğeni sayısı", "yorum sayısı" ve "benim tarafımdan beğenildi mi?" gibi zenginleştirilmiş veriler tek ve verimli bir veritabanı sorgusuyla getirilir.

"Unbounded Array" Anti-Pattern'inden Kaçınma: Post modelinde comments dizisi veya Conversation modelinde messages dizisi tutulmaz. Bunun yerine, Comment ve Message modelleri ayrı koleksiyonlarda tutularak 16MB'lık MongoDB döküman limitine takılma riski tamamen ortadan kaldırılmıştır.

Hızlı Sayaçlar (Counters): Bir kullanıcının profilini getirirken followers dizisinin tamamını çekip .length (veya yavaş $size) ile saymak yerine, followersCount gibi denormalize edilmiş sayaçlar kullanılır. Bu sayaçlar, bir takip/takip bırakma işlemi olduğunda $inc operatörü ile anlık olarak güncellenir ve profil okumalarını ışık hızına çıkarır.

## 🛡️Derinlemesine Yetkilendirme ve Güvenlik

Bu API, protectRoute (JWT/Cookie) middleware'inin ötesinde, bağlamsal (context-aware) güvenlik kontrolleri uygular.

Kör Eylemlere İzin Yok: Bir like veya comment isteği geldiğinde, sistem sadece "giriş yapmış mı?" diye bakmaz. Şu kontrolleri de yapar:

"Bu kullanıcıyı engellemiş miyim?"

"O kullanıcı beni engellemiş mi?"

"Bu bir 1'e 1 sohbetse, o kullanıcıyı takip ediyor muyum?"

Sahip Kontrolü (Ownership): Bir DELETE /comments/:id isteği, sadece o yorumun sahibi (veya bir admin) tarafından yapılabilir.

## 🚀 Ana Özellikler

- **🔐 Gelişmiş Kimlik Doğrulama**: JWT + Refresh Token, 2FA, Email Verification
- **📝 Post Yönetimi**: CRUD, Media Upload (AWS S3), Like/Unlike
- **💬 Yorum Sistemi**: Nested Comments, Reply System, Cascading Delete
- **📖 Story Feature**: 24 saat otomatik silinme
- **💬 Mesajlaşma**: 1-to-1 ve Group conversations
- **🛡️ Güvenlik**: Rate Limiting, CORS, Input Validation, Error Handling
- **📊 Performans**: Redis Caching, MongoDB Aggregation Pipeline
- **📚 API Dokümantasyonu**: Swagger/OpenAPI 3.0

## 🛠️ Teknoloji Stack

| Kategori             | Teknoloji                        |
| -------------------- | -------------------------------- |
| **Backend**          | Node.js, Express.js              |
| **Database**         | MongoDB, Mongoose ODM            |
| **Cache**            | Redis                            |
| **Authentication**   | JWT, bcrypt                      |
| **File Storage**     | AWS S3                           |
| **Email Service**    | AWS SES, Resend                  |
| **Security**         | Helmet, express-rate-limit, CORS |
| **Validation**       | express-validator                |
| **Documentation**    | Swagger/OpenAPI 3.0              |
| **Containerization** | Docker, Docker Compose           |
| **Code Quality**     | ESLint                           |

## 📦 Hızlı Başlangıç

### 🐳 Docker ile Çalıştırma (Önerilen)

```bash
# Repository'yi klonlayın
git clone https://github.com/efeozell/SocialMedia-API.git
cd SocialMedia-API/api

# Environment variables'ı ayarlayın
cp .env.example .env.docker

# Docker ile başlatın
docker-compose up -d

# API durumunu kontrol edin
curl http://localhost:5252/health
```

### 🔧 Manuel Kurulum

```bash
# Gereksinimler: Node.js 18+, MongoDB, Redis

# Dependencies'leri yükleyin
npm install

# Environment variables'ı ayarlayın
cp .env.example .env

# MongoDB ve Redis'i başlatın (yerel)
# Geliştirme modunda başlatın
npm run dev
```

### 📊 Docker Yönetimi

```bash
# Konteynerları durdur
docker-compose down

# Logları görüntüle
docker logs socialmedia-api

# MongoDB Studio 3T bağlantısı
mongodb://localhost:27018/socialmedia-API
```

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
RESEND_API_KEY=your-resend-api-key
```

## 🌐 API Endpoints

### 🔐 Authentication

- `POST /api/auth/signup` - Kullanıcı kaydı
- `POST /api/auth/login` - Giriş yapma
- `POST /api/auth/logout` - Çıkış yapma
- `POST /api/auth/refresh-token` - Token yenileme
- `GET /api/auth/verify-email/:token` - Email doğrulama
- `POST /api/auth/enable-2fa` - 2FA etkinleştirme

### 👤 User Management

- `GET /api/users/profile` - Profil bilgileri
- `PUT /api/users/profile` - Profil güncelleme
- `POST /api/users/follow/:userId` - Kullanıcı takip et
- `DELETE /api/users/unfollow/:userId` - Takibi bırak

### 📝 Posts

- `GET /api/posts` - Tüm postları getir
- `POST /api/posts` - Yeni post oluştur
- `GET /api/posts/:id` - Post detayı
- `PUT /api/posts/:id` - Post güncelle
- `DELETE /api/posts/:id` - Post sil
- `POST /api/posts/:id/like` - Post beğen
- `DELETE /api/posts/:id/unlike` - Beğeniyi kaldır

### 💬 Comments

- `GET /api/comments/:postId` - Post yorumları
- `POST /api/comments` - Yorum ekle
- `DELETE /api/comments/:id` - Yorum sil
- `POST /api/comments/:id/like` - Yorum beğen

### 📖 Stories

- `GET /api/stories` - Hikayeleri getir
- `POST /api/stories` - Hikaye oluştur
- `DELETE /api/stories/:id` - Hikaye sil

### 💬 Messaging

- `GET /api/conversations` - Konuşmalar
- `POST /api/conversations` - Yeni konuşma
- `GET /api/messages/:conversationId` - Mesajları getir
- `POST /api/messages` - Mesaj gönder

### 🔍 System

- `GET /health` - Sistem durumu

## 🛡️ Güvenlik Özellikleri

- **Rate Limiting**:
  - Genel API: 100 req/15min
  - Auth endpoints: 5 req/5min
- **CORS Protection**: Production-ready CORS yapılandırması
- **Input Validation**: express-validator ile veri doğrulama
- **Error Handling**: Production'da stack trace gizleme
- **Security Headers**: Helmet.js ile güvenlik başlıkları
- **JWT Security**: Access + Refresh token stratejisi
- **Password Security**: bcrypt ile hash'leme

## ⚡ Performans Optimizasyonları

- **Redis Caching**: Session ve frequent data caching
- **MongoDB Aggregation**: Kompleks sorgular için pipeline
- **Denormalized Counters**: Hızlı sayaç işlemleri
- **Pagination**: Büyük veri setleri için sayfalama
- **Image Optimization**: AWS S3 entegrasyonu
- **Connection Pooling**: Veritabanı bağlantı havuzu

## 🚀 Production Deployment

```bash
# Environment variables'ları ayarlayın
NODE_ENV=production
MONGO_URI=mongodb://your-production-db/socialmedia-API
REDIS_URL=redis://your-redis-url:6379

# Docker ile production build
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Commit yapın (`git commit -m 'Add some AmazingFeature'`)
4. Branch'i push edin (`git push origin feature/AmazingFeature`)
5. Pull Request oluşturun

## 📞 İletişim

- **GitHub**: [@efeozell](https://github.com/efeozell)
- **Email**: efeqozel@gmail.com
- **LinkedIn**: [linkedin.com/in/efeozell](https://www.linkedin.com/in/efeozell/)

## 📝 License

MIT License - detaylar için [LICENSE](LICENSE) dosyasına bakın.
