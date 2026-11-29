import jwt from 'jsonwebtoken'

// بيشتغل مرة عند كل محاولة اتصال، قبل event الـ connection
export default function socketAuth(socket , next) {
  const token = socket.handshake.auth?.token
  if (typeof token !== "string") return next(new Error("unauthorized"))

  try {
    const payload = jwt.verify(token , process.env.JWT_SECRET_KEY)   // بيرمي error لو التوقيع غلط أو انتهت المدة
    socket.data.userId = payload.id
    socket.data.username = payload.username      // الاسم بيجي من التوكن، مش من العميل
    next()
  } catch {
    next(new Error("unauthorized"))
  }
}