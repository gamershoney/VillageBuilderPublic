# VillageTown Backend

This is the backend for the VillageTown game, built with Node.js and Express. It manages game rooms, player actions, and real-time communication using Socket.IO.

## Features

- **Game Room Management:** Create, join, and list game rooms.
- **Player Tracking:** Track active players, their stats, and actions.
- **Game Logic:** Handles resource gathering, building, citizen management, and daily game events.
- **Socket.IO Integration:** Real-time multiplayer support.
- **Admin UI:** Accessible via `/admin-ui` for monitoring and management.
- **Static File Serving:** Serves login and game screens for the frontend.

## Project Structure

```
VillageTownbackend/
│
├── admin.js
├── Dockerfile
├── gameflow.js
├── gamelogic.mjs
├── gameNotifications.mjs
├── index.js
├── nodemon.json
├── package.json
├── playertracker.js
├── rooms.js
├── routes.js
├── admin-ui/
│   └── ... (UI files)
├── staticfiles/
│   └── login/
│       ├── frontlogic.mjs
│       ├── gameroom/
│       ├── images/
│       └── LoginScreen/
│           └── ... (login UI files)
```

## Getting Started

1. **Install dependencies:**
   ```
   npm install
   ```

2. **Run the server:**
   ```
   node index.js
   ```
   Or use nodemon for development:
   ```
   npx nodemon index.js
   ```

3. **Access the game:**
   - Game login: [http://localhost:6969/](http://localhost:6969/)
   - Admin UI: [http://localhost:6969/admin-ui](http://localhost:6969/admin-ui)

## API Endpoints

- `/` - Login screen
- `/create-room` - Create a new game room
- `/getLobby` - Get the lobby screen
- `/retrieve-game-files` - Get the game room screen

## Socket.IO Events

- `startgame` - Start a new game
- `joingame` - Join a game room
- `lobbyReady` - Notify lobby is ready
- `gameAction` - Perform a player action

## License

MIT
