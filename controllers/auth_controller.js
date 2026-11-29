import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/user_schema.js'
import asyncWrapper from '../middlewares/async_wrapper.js'
import appError from '../utils/app_error.js'
import httpStatus from '../utils/https_status.js'

const signToken = (user) =>
  jwt.sign({ id: user._id , username: user.username } , process.env.JWT_SECRET_KEY , { expiresIn: '10d' })

export const register = asyncWrapper(async (req , res , next)=>{
  const { username , password } = req.body ?? {}

  if (typeof username !== "string" || typeof password !== "string") {
    return next(appError.create("username and password are required" , 400 , httpStatus.FAIL))
  }
  const name = username.trim()
  if (name.length < 3 || name.length > 30) {
    return next(appError.create("username must be 3-30 characters" , 400 , httpStatus.FAIL))
  }
  if (password.length < 6 || password.length > 72) {
    return next(appError.create("password must be 6-72 characters" , 400 , httpStatus.FAIL))
  }

  const oldUser = await User.findOne({ username: name })
  if (oldUser) {
    return next(appError.create("User already exists!" , 409 , httpStatus.FAIL))
  }

  const hashedPassword = await bcrypt.hash(password , 10)
  const newUser = await User.create({ username: name , password: hashedPassword })

  const token = signToken(newUser)
  res.status(201).json({
    status: httpStatus.SUCCESS,
    data: { token , user: { id: newUser._id , username: newUser.username } }
  })
})

export const login = asyncWrapper(async (req , res , next)=>{
  const { username , password } = req.body ?? {}

  if (typeof username !== "string" || typeof password !== "string") {
    return next(appError.create("username and password are required" , 400 , httpStatus.FAIL))
  }

  const findUser = await User.findOne({ username: username.trim() })
  const isMatch = findUser && await bcrypt.compare(password , findUser.password)

  // نفس الكود ونفس الرسالة في الحالتين
  if (!isMatch) {
    return next(appError.create("Invalid username or password" , 401 , httpStatus.FAIL))
  }

  const token = signToken(findUser)
  res.status(200).json({
    status: httpStatus.SUCCESS,
    data: { token , user: { id: findUser._id , username: findUser.username } }
  })
})
