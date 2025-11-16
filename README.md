<div align="center">
  <h1>SocialMedia-API</h1>
  <p>A high-performance, scalable, and fully documented social media RESTful API</p>
  
  <div align="right">
    <small>
      <a href="https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/README_tr.md">🇹🇷 Türkçe versiyonu için tıklayın</a>
    </small>
  </div>
</div>

## 🌐 API Documentation

📚 **Swagger UI**: `http://localhost:5252/api-docs`  
🔍 **Health Check**: `http://localhost:5252/health`

![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger1.png?raw=true)
![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger2.png?raw=true)
![App Screenshot](https://github.com/efeozell/SocialMedia-API/blob/main/api/config/docs/swagger3.png?raw=true)

This project is a high-performance, scalable, and fully documented social media RESTful API built from scratch using Node.js, Express, and MongoDB.

This goes far beyond a simple CRUD (Create, Read, Update, Delete) application. This API is designed to handle complex business logic, deep data relationships, and robust security controls required by real-world scenarios.

The design philosophy of this API is not "just make it work" but "make it work correctly and efficiently." The main focus is not on surface-level features, but on the robustness of the underlying architecture.

The API doesn't just store data; it ensures data remains meaningful.

**Data Integrity**: When a parent comment is deleted, the system cascades and cleanly removes all replies and their likes. No "orphan" data is ever left in the database.

**State Management**: When the last admin of a group conversation leaves, instead of locking the group, the system automatically assigns one of the remaining participants as the new admin. This enables self-healing application behavior.

## ⚡ Performance and Scalability

**Performance-Focused Queries**: Complex data-requiring endpoints like the main feed (getPostForFlow) use MongoDB's Aggregation Pipeline ($lookup, $facet, $project) instead of multiple find() queries. This way, enriched data such as "post count", "like count", "comment count", and "liked by me?" is retrieved with a single, efficient database query.

**Avoiding the "Unbounded Array" Anti-Pattern**: Comments arrays are not stored in Post models, nor are messages arrays stored in Conversation models. Instead, Comment and Message models are maintained in separate collections, completely eliminating the risk of hitting MongoDB's 16MB document limit.

**Fast Counters**: When retrieving a user's profile, instead of fetching the entire followers array and counting with .length (or slow $size), denormalized counters like followersCount are used. These counters are instantly updated with the $inc operator during follow/unfollow operations, making profile reads lightning-fast.

## 🛡️ Deep Authorization and Security

This API implements context-aware security controls beyond protectRoute (JWT/Cookie) middleware.

**No Blind Actions**: When a like or comment request comes in, the system doesn't just check "is the user logged in?" It also performs these checks:

- "Have I blocked this user?"
- "Has this user blocked me?"
- "If this is a 1-to-1 chat, am I following this user?"

**Ownership Control**: A DELETE /comments/:id request can only be performed by the comment owner (or an admin).

## 🚀 Key Features

- **🔐 Advanced Authentication**: JWT + Refresh Token, 2FA, Email Verification
- **📝 Post Management**: CRUD, Media Upload (AWS S3), Like/Unlike
- **💬 Comment System**: Nested Comments, Reply System, Cascading Delete
- **📖 Story Feature**: 24-hour auto-deletion
- **💬 Messaging**: 1-to-1 and Group conversations
- **🛡️ Security**: Rate Limiting, CORS, Input Validation, Error Handling
- **📊 Performance**: Redis Caching, MongoDB Aggregation Pipeline
- **📚 API Documentation**: Swagger/OpenAPI 3.0

## 🛠️ Technology Stack

| Category             | Technology                       |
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

## 📦 Quick Start

### 🐳 Run with Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/efeozell/SocialMedia-API.git
cd SocialMedia-API/api

# Set up environment variables
cp .env.example .env.docker

# Start with Docker
docker-compose up -d

# Check API status
curl http://localhost:5252/health
```

### 🔧 Manual Installation

```bash
# Requirements: Node.js 18+, MongoDB, Redis

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Start MongoDB and Redis (local)
# Start in development mode
npm run dev
```

### 📊 Docker Management

```bash
# Stop containers
docker-compose down

# View logs
docker logs socialmedia-api

# MongoDB Studio 3T connection
mongodb://localhost:27018/socialmedia-API
```

## 🔧 Environment Variables

Create your `.env` file and set the following values:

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

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Token refresh
- `GET /api/auth/verify-email/:token` - Email verification
- `POST /api/auth/enable-2fa` - Enable 2FA

### 👤 User Management

- `GET /api/users/profile` - Get profile information
- `PUT /api/users/profile` - Update profile
- `POST /api/users/follow/:userId` - Follow user
- `DELETE /api/users/unfollow/:userId` - Unfollow user

### 📝 Posts

- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post details
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like post
- `DELETE /api/posts/:id/unlike` - Unlike post

### 💬 Comments

- `GET /api/comments/:postId` - Get post comments
- `POST /api/comments` - Add comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like comment

### 📖 Stories

- `GET /api/stories` - Get stories
- `POST /api/stories` - Create story
- `DELETE /api/stories/:id` - Delete story

### 💬 Messaging

- `GET /api/conversations` - Get conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/messages/:conversationId` - Get messages
- `POST /api/messages` - Send message

### 🔍 System

- `GET /health` - System health check

## 🛡️ Security Features

- **Rate Limiting**:
  - General API: 100 req/15min
  - Auth endpoints: 5 req/5min
- **CORS Protection**: Production-ready CORS configuration
- **Input Validation**: Data validation with express-validator
- **Error Handling**: Stack trace hiding in production
- **Security Headers**: Security headers with Helmet.js
- **JWT Security**: Access + Refresh token strategy
- **Password Security**: bcrypt hashing

## ⚡ Performance Optimizations

- **Redis Caching**: Session and frequent data caching
- **MongoDB Aggregation**: Pipeline for complex queries
- **Denormalized Counters**: Fast counter operations
- **Pagination**: For large datasets
- **Image Optimization**: AWS S3 integration
- **Connection Pooling**: Database connection pooling

## 🚀 Production Deployment

```bash
# Set environment variables
NODE_ENV=production
MONGO_URI=mongodb://your-production-db/socialmedia-API
REDIS_URL=redis://your-redis-url:6379

# Production build with Docker
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Contact

- **GitHub**: [@efeozell](https://github.com/efeozell)
- **Email**: efeqozel@gmail.com
- **LinkedIn**: [linkedin.com/in/efeozell](https://www.linkedin.com/in/efeozell/)

## 📝 License

MIT License - see the [LICENSE](LICENSE) file for details.
