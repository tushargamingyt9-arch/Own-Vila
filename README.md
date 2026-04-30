# 📸 Instagram Clone

A full-featured Instagram clone built with **React Native (Expo)** and **Node.js/Express** backend.

## Features

### Core Features
- **Authentication** - Register, login, logout with JWT-based auth
- **Home Feed** - See posts from users you follow, with pull-to-refresh
- **Photo Posts** - Upload multiple images with captions and location tags
- **Like & Comment** - Like posts, add comments with nested replies
- **Follow System** - Follow/unfollow users, see followers/following
- **User Profiles** - Profile page with avatar, bio, post grid, follower counts
- **Explore/Search** - Discover posts and search for users
- **Stories** - Create and view 24-hour stories with progress indicators
- **Direct Messages** - Real-time messaging with Socket.IO
- **Notifications** - Get notified for likes, comments, follows, and mentions
- **Save Posts** - Bookmark posts for later viewing

### UI/UX
- Instagram-accurate color scheme and typography
- Bottom tab navigation (Home, Explore, Create, Activity, Profile)
- Smooth animations and transitions
- Pull-to-refresh and infinite scroll
- Image carousel for multi-image posts
- Story progress bars with auto-advance

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native + Expo (SDK 54) |
| Navigation | Expo Router (file-based) |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Real-time | Socket.IO |
| File Uploads | Multer |
| State Management | React Context API |
| Secure Storage | expo-secure-store |

## Project Structure

```
instagram-clone/
├── mobile/                   # React Native Expo app
│   ├── app/                  # Expo Router screens
│   │   ├── (auth)/           # Login & Register screens
│   │   ├── (tabs)/           # Main tab screens (Feed, Explore, Create, Activity, Profile)
│   │   ├── comments/         # Comments screen
│   │   ├── messages/         # DM screens
│   │   ├── post/             # Post detail screen
│   │   ├── profile/          # User profile screen
│   │   └── story/            # Story create & view screens
│   ├── src/
│   │   ├── components/       # Reusable components (Avatar, PostCard, StoryCircle)
│   │   ├── constants/        # Theme colors, sizes, API config
│   │   ├── contexts/         # Auth context provider
│   │   └── services/         # API service layer (axios)
│   └── assets/               # App icons and splash screen
│
├── backend/                  # Node.js Express API
│   ├── src/
│   │   ├── config/           # Database configuration
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/        # Auth & upload middleware
│   │   ├── models/           # Mongoose schemas (User, Post, Comment, Story, Message, Notification)
│   │   └── routes/           # Express routes
│   └── uploads/              # Uploaded media files
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Expo Go app on your phone (for testing)
- npm or yarn

### 1. Clone the repository
```bash
git clone <repo-url>
cd instagram-clone
```

### 2. Set up the backend
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start the server
npm run dev
```

The backend will start on `http://localhost:5000`.

### 3. Set up the mobile app
```bash
cd mobile

# Install dependencies
npm install

# Update API URL
# Edit src/constants/theme.js and set API_URL to your machine's IP address:
# export const API_URL = 'http://YOUR_IP:5000';

# Start Expo
npx expo start
```

Scan the QR code with Expo Go (Android) or Camera app (iOS) to open.

### 4. Configure API URL

In `mobile/src/constants/theme.js`, update the `API_URL`:
- **Android Emulator**: `http://10.0.2.2:5000`
- **iOS Simulator**: `http://localhost:5000`
- **Physical Device**: `http://YOUR_COMPUTER_IP:5000`

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile/:username` | Get user profile |
| PUT | `/api/users/profile` | Update profile |
| POST | `/api/users/follow/:id` | Follow/unfollow user |
| GET | `/api/users/search?q=query` | Search users |
| GET | `/api/users/suggested` | Get suggested users |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/posts` | Create post |
| GET | `/api/posts/feed` | Get feed |
| GET | `/api/posts/explore` | Explore posts |
| GET | `/api/posts/:id` | Get post |
| POST | `/api/posts/:id/like` | Like/unlike post |
| POST | `/api/posts/:id/save` | Save/unsave post |
| DELETE | `/api/posts/:id` | Delete post |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/comments/:postId` | Add comment |
| GET | `/api/comments/:postId` | Get comments |
| DELETE | `/api/comments/:id` | Delete comment |
| POST | `/api/comments/:id/like` | Like comment |

### Stories
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/stories` | Create story |
| GET | `/api/stories/feed` | Get feed stories |
| POST | `/api/stories/:id/view` | View story |
| DELETE | `/api/stories/:id` | Delete story |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/conversations` | Get conversations |
| GET | `/api/messages/:conversationId` | Get messages |
| POST | `/api/messages/:conversationId` | Send message |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications |
| PUT | `/api/notifications/read` | Mark all as read |

## License

MIT
