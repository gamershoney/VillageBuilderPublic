import express from 'express'

import { Server } from 'socket.io';
import { createServer } from 'node:http';
import gameflow from './gameflow.js'
import path from 'node:path';
import { fileURLToPath } from 'url';
import { instrument } from '@socket.io/admin-ui';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express()
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://admin.socket.io"],
    credentials: false
  }
})

instrument(io, {
  auth: false,
  mode: "development",
});


const port = 6969
app.use(express.static(path.join(__dirname, 'staticfiles', 'login', 'LoginScreen')));
app.use('/admin-ui', express.static(path.join(__dirname, 'admin-ui')));

app.use((req, res, next) =>{
    console.log("LoggedIn")
    
    next()
});

io.on('connection', (socket, io) => {
  console.log('a user connected');
    socket.emit('connection!')
    console.log('username: ',socket.handshake.headers.username)
    socket.on('startgame',()=>{gameflow.startGame(socket)})
    socket.on('joingame',(roomToJoin)=>{gameflow.gameRoom.findAndJoinRoom(socket,roomToJoin)})
    socket.on('lobbyReady',(roomReady)=>{socket.to(`${roomReady}`).emit('gameStart') })
    socket.on('gameAction',(pid,action)=>{gameflow.player.doPlayerAction(pid,action)})
  socket.on('disconnect',()=>{console.log('user disconnected')})
});

app.get('/', (req,res)=>{
    app.use(express.static('./staticfiles/login/loginscreen'))
    res.sendFile(path.join(__dirname,'staticfiles','login','LoginScreen','login.html'))
})

app.get('/create-room',(req,res)=>{
    const hostname = req.get('username') 
    console.log(hostname)
    res.status(200).send('ok')
})

app.get('/getLobby',(req,res)=>{
res.sendFile(path.join(__dirname,'staticfiles','login','LoginScreen','lobby.html'))
})

app.get('/retrieve-game-files',(req,res)=>{
  app.use(express.static('./staticfiles/login/gameroom'))
  res.sendFile(path.join(__dirname,'staticfiles','login','gameroom','game.html'))  
})
//routes




app.get('/', (req, res) => res.send('OK from root'));

server.listen(port, () => {
  console.log(`Village town listening at http://192.168.1.160:${port}`)
})
