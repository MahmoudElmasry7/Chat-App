const token = localStorage.getItem("token")
const room = localStorage.getItem("room")

if (!token) window.location.href = "index.html"
else if (!room) window.location.href = "rooms.html"

// التوكن بيتبعت مع الاتصال نفسه، والسيرفر بيتحقق منه في io.use
const socket = io({ auth: { token } })

const chatForm = document.getElementById("messageForm")
const messagesDiv = document.getElementById("messages")

socket.on("connect" , ()=>{
    socket.emit("joinRoom" , { room })       // مفيش username: السيرفر عارفه من التوكن
})

// التوكن مرفوض أو منتهي: نمسحه ونرجع لتسجيل الدخول
socket.on("connect_error" , (err)=>{
    if (err.message === "unauthorized") {
        localStorage.removeItem("token")
        localStorage.removeItem("username")
        window.location.href = "index.html"
    }
})

socket.on("message" , message=>{
    showMsg(message)
    messagesDiv.scrollTop = messagesDiv.scrollHeight
})

// اتغير: نفضي القايمة الأول، علشان الـ history ما يتكررش لو حصل reconnect
socket.on("history" , messages=>{
    document.getElementById("messageList").replaceChildren()
    messages.forEach(showMsg)
    messagesDiv.scrollTop = messagesDiv.scrollHeight
})

socket.on("roomUsers" , users=>{
    const list = document.getElementById("userListItems")
    list.replaceChildren()
    users.forEach(name=>{
        const li = document.createElement("li")
        li.textContent = name
        list.appendChild(li)
    })
})

function showMsg(message){
    const messageList = document.getElementById("messageList")
    const time = new Date(message.time).toLocaleTimeString("ar-EG" , { hour: "2-digit" , minute: "2-digit" })

    const div = document.createElement("div")
    div.className = "message"

    const header = document.createElement("p")
    header.className = "username"
    header.textContent = message.username + " "

    const timestamp = document.createElement("span")
    timestamp.className = "timestamp"
    timestamp.textContent = time
    header.appendChild(timestamp)

    const text = document.createElement("p")
    text.className = "message-text"
    text.textContent = message.text

    div.append(header , text)
    messageList.appendChild(div)
}

chatForm.addEventListener("submit" , (event)=>{
    event.preventDefault()
    const userMsg = event.target.elements.messageInput.value
    socket.emit("chatMessage" , userMsg)
    event.target.elements.messageInput.value=""
    event.target.elements.messageInput.focus()
})