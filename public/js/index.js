const form = document.getElementById("joinForm")
const errorEl = document.getElementById("formError")
const submitBtn = document.getElementById("submitBtn")
const toggleBtn = document.getElementById("toggleMode")
const hint = document.getElementById("modeHint")

let mode = "login"      // "login" أو "register"

// لو عنده توكن، يروح يختار الغرفة (لو التوكن منتهي، صفحة الشات هتمسحه وترجعه هنا)
if (localStorage.getItem("token")) window.location.href = "rooms.html"

toggleBtn.addEventListener("click" , ()=>{
    mode = mode === "login" ? "register" : "login"
    const isLogin = mode === "login"
    submitBtn.textContent = isLogin ? "تسجيل الدخول" : "إنشاء حساب"
    toggleBtn.textContent = isLogin ? "ليس لديك حساب؟ أنشئ حساباً" : "لديك حساب؟ سجّل الدخول"
    hint.textContent = isLogin ? "سجّل دخولك لتبدأ الحديث." : "أنشئ حساباً جديداً."
    errorEl.textContent = ""
})

form.addEventListener("submit" , async (e)=>{
    e.preventDefault()
    errorEl.textContent = ""
    submitBtn.disabled = true

    const username = document.getElementById("username").value
    const password = document.getElementById("password").value

    try {
        const res = await fetch(`/api/auth/${mode}` , {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username , password })
        })
        const body = await res.json()

        if (!res.ok) {
            if (res.status === 401) errorEl.textContent = "اسم المستخدم أو كلمة المرور غير صحيحة"
            else if (res.status === 409) errorEl.textContent = "اسم المستخدم مستخدم بالفعل"
            else errorEl.textContent = body.message || "حدث خطأ، حاول مرة أخرى"
            return
        }

        localStorage.setItem("token" , body.data.token)
        localStorage.setItem("username" , body.data.user.username)
        window.location.href = "rooms.html"
    } catch {
        errorEl.textContent = "تعذر الاتصال بالسيرفر"
    } finally {
        submitBtn.disabled = false
    }
})