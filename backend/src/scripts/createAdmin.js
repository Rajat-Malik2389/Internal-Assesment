
import 'dotenv/config'

import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD

    if (!name || !email || !password) {
      throw new Error(
        'ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required'
      )
    }

    if (password.length < 8 || password.length > 72) {
      throw new Error('Admin password must contain 8–72 characters')
    }

    await connectDB()

    let admin = await User.findOne({ email })

    if (admin) {
      admin.name = name
      admin.password = password
      admin.role = 'admin'

      await admin.save()

      console.log('Existing account promoted to admin.')
    } else {
      admin = await User.create({
        name,
        email,
        password,
        role: 'admin',
      })

      console.log('New admin account created.')
    }

    console.log('Admin email:', admin.email)
    console.log('Admin role:', admin.role)

  } catch (error) {
    console.error('Admin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect()
    }
  }
}

createAdmin()
