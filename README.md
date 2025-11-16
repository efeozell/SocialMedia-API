<div align="right">
  <small>
    <a href="https://github.com/efeozell/eticaret-API/blob/main/api/docs/README_tr.md">TR Türkçe versiyon için tıklayınız</a>
  </small>
</div>

# SocialMedia-API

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

## 📖 API Dokümantasyonu (Swagger)

## 🚀 Özellikler

- User Authentication (JWT)
- Post Management (CRUD)
- Comment System
- Like/Unlike System
- Story Feature
- Real-time Messaging
- Email Verification (AWS SES)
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
