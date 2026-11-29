import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express from 'express'
import path from 'path'
import { fileURLToPath } from 'node:url'
import http from 'http'
import {Server} from 'socket.io'
import 'dotenv/config'
import mongoose from 'mongoose'
import Message from './models/message_schema.js'
import authRoutes from './routes/auth_routes.js'
import httpStatus from './utils/https_status.js'
import socketAuth from './middlewares/socket_auth.js'

const app = express()
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const server = http.createServer(app)
const io = new Server(server)
const port = process.env.PORT || 3000
const BOT_NAME = "النظام"
const ROOMS = ["مجتمع المبرمجين" , "دردشة الأصدقاء" , "جروب العيلة" , "جروب الشغل"]

function formatMessage(username, text) {
  return { username, text, time: Date.now() }
}

app.use(express.json())
app.use(express.static(path.join(__dirname , "public")))
app.use('/api/auth' , authRoutes)

app.use((req , res)=>{
    res.status(404).json({
        status: httpStatus.ERROR,
        message: "this resource is not found"
    })
})

app.use((error , req , res , next)=>{
    if (error.code === 11000) {
        return res.status(409).json({
            status: httpStatus.FAIL,
            message: "username already taken",
            code: 409,
            data: null
        })
    }
    const code = error.statuscode || 500
    res.status(code).json({
        status: error.statustext || httpStatus.ERROR,
        message: error.statuscode ? error.message : "server error",
        code,
        data: null
    })
})



async function sendRoomUsers(room) {
  const sockets = await io.in(room).fetchSockets()
  const users = [...new Set(sockets.map(s => s.data.username))]
  io.to(room).emit("roomUsers" , users)
}

io.use(socketAuth)

io.on("connection" , (socket)=>{

  socket.on("joinRoom" , async ({ room } = {})=>{

    // الغرفة لازم تكون من القايمة المسموحة
    if (typeof room !== "string" || !ROOMS.includes(room)) return

    if (socket.data.room) return
    const { username } = socket.data      // جاي من التوكن
    socket.join(room)
    socket.data.room = room

  try {
      const history = await Message.find({ room })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()

      socket.emit("history" , history.reverse().map(m => ({
        username: m.username,
        text: m.text,
        time: m.createdAt.getTime()
      })))
    } 
 catch (err) {
      console.error("Failed to load history:" , err.message)
    }

    socket.emit("message" , formatMessage(BOT_NAME , "اهلا وسهلا بيك في الدردشه"))
    socket.to(room).emit("message" , formatMessage(BOT_NAME , `${username} انضم للدردشه`))
    await sendRoomUsers(room)
  })

  socket.on("chatMessage" , async(msg)=>{
    const { room , username} = socket.data           
    if (!room) return                 
    if (typeof msg !== "string") return
    const text = msg.trim()
    if (!text || text.length > 500) return
      
    io.to(room).emit("message" ,formatMessage(username , text))       
   
     try {
      await Message.create({ room , username , text })
         } 
     catch (err) {
      console.error("Failed to save message:" , err.message)
    }
  
  })

  socket.on("disconnect" , async()=>{
    const { room , username } = socket.data
    if (!room) return
    io.to(room).emit("message" , formatMessage(BOT_NAME , `${username} غادر الدردشه`))  
    await sendRoomUsers(room)
  })

})

mongoose.connect(process.env.MONGO_URL)

const db = mongoose.connection

db.on('error' , (err)=>{
    console.log("connection error:" , err.message)
})

db.once('open' , ()=>{
    console.log("connection to db!")
})

server.listen(port , ()=>{
    console.log(`server listen on port ${port}!`)
})
