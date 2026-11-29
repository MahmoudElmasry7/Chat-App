# Chat App

A real-time chat application with user accounts and chat rooms, built with Node.js, Express, Socket.io and MongoDB.


![Chat screenshot](docs/chat.png)


## Features

- **Real-time messaging** with Socket.io: messages reach everyone in the room instantly
- **Chat rooms:** messages stay inside the room they were sent to
- **Authentication:** register and log in with a username and password; passwords are hashed with bcrypt
- **JWT-secured sockets:** the socket connection is verified with a token, and the sender's name always comes from the token, so it cannot be faked
- **Message history:** messages are stored in MongoDB and the last 50 are loaded when you join a room
- **Online users list** for each room, updated as people join and leave
- **Input validation** on both the API and the socket events
- **XSS protection:** user content is rendered as plain text, never as HTML
- Responsive Arabic (RTL) interface

## Tech Stack

| Layer | Technology |
|---|---|
| Server | Node.js, Express 5 |
| Real-time | Socket.io |
| Database | MongoDB with Mongoose |
| Auth | JWT (`jsonwebtoken`) and `bcryptjs` |
| Frontend | HTML, CSS and vanilla JavaScript |

## Getting Started

### Prerequisites

- Node.js 20 or later
- A MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works)

### Installation

```bash
git clone https://github.com/MahmoudElmasry7/Chat-App.git
cd Chat-App
npm install
```

### Environment variables

Copy `.env.example` to `.env` and fill in your values:

```
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/Chat-app
JWT_SECRET_KEY=a-long-random-secret
```

`PORT` is optional and defaults to `3000`.

### Run

```bash
npm run dev     # development, restarts on changes
npm start       # production
```

Then open `http://localhost:3000`.

## How It Works

1. The user registers or logs in through the REST API and receives a JWT.
2. The token is stored in the browser and sent when the Socket.io connection is opened.
3. A Socket.io middleware verifies the token before the connection is accepted.
4. The user picks a room, and the server adds the socket to that room and sends the recent history.
5. Messages are validated, broadcast only to the room, and saved to MongoDB.

## REST API

| Method | Endpoint | Body | Success response |
|---|---|---|---|
| POST | `/api/auth/register` | `{ "username", "password" }` | `201` with `{ token, user }` |
| POST | `/api/auth/login` | `{ "username", "password" }` | `200` with `{ token, user }` |

Rules: username 3-30 characters, password 6-72 characters.
Errors: `400` invalid input, `401` wrong credentials, `409` username already taken.

## Socket.io Events

The connection must include the token: `io({ auth: { token } })`. Invalid or expired tokens are rejected with a `connect_error` (`unauthorized`).

| Event | Direction | Payload |
|---|---|---|
| `joinRoom` | client to server | `{ room }` |
| `chatMessage` | client to server | message text (max 500 characters) |
| `message` | server to client | `{ username, text, time }` |
| `history` | server to client | array of `{ username, text, time }` (last 50) |
| `roomUsers` | server to client | array of usernames in the room |

## Project Structure

```
server.js              # app setup, Socket.io events, database connection
controllers/           # auth controller (register, login)
routes/                # auth routes
models/                # User and Message schemas
middlewares/           # socket authentication, async error wrapper
utils/                 # AppError class, status constants
public/                # frontend pages, scripts and styles
```

## Future Improvements

- Rate limiting for messages and login attempts
- Automated tests
- Private messages and typing indicators
- Splitting the socket handlers into separate modules

## Author

**Mahmoud Elmasry** - [GitHub](https://github.com/MahmoudElmasry7)