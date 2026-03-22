import { PrismaClient } from '@prisma/client'
import { resolve } from 'path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 确保数据库路径是绝对路径
const databaseUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db'
if (databaseUrl.startsWith('file:')) {
  const dbPath = databaseUrl.replace('file:', '')
  if (!dbPath.startsWith('/')) {
    // 相对路径，转换为绝对路径
    const absolutePath = resolve(process.cwd(), dbPath)
    process.env.DATABASE_URL = `file:${absolutePath}`
  }
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
