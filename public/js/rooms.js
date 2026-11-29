const token = localStorage.getItem("token")
const username = localStorage.getItem("username")

if (!token) window.location.href = "index.html"

document.getElementById("welcome").textContent = username

document.getElementById("joinForm").addEventListener("submit" , (e)=>{
    e.preventDefault()
    localStorage.setItem("room" , document.getElementById("room").value)
    window.location.href = "chat.html"
})

document.getElementById("logoutBtn").addEventListener("click" , ()=>{
    localStorage.removeItem("token")
    localStorage.removeItem("username")
    localStorage.removeItem("room")
    window.location.href = "index.html"
})