import { PrismaService } from "src/core/database/prisma.service"
import { CreateUserDto } from "../dtos/user-dto"
import { CustomException } from "src/core/exception/exception"
import bcrypt from 'bcrypt'
import { sanitizeUser } from "../../helpers/sanitize-user"

export const createUser = async (data: CreateUserDto, prisma: PrismaService) => {
    const { confirmPassword, ...userData } = data
    const emailExist = await prisma.user.findUnique({ where: { email: data.email } })

    if (emailExist) throw new CustomException('Email already in use', 400)
    if (data.password !== confirmPassword) throw new CustomException('Passwords do not match', 400)

    userData.password = await hashPassword(data.password)
    userData.name = data.name.toUpperCase()

    const plan = await prisma.plan.findFirst({ where: { name: 'Free' } })

    if (!plan) throw new CustomException('Default plan not found', 500)
    userData.planId = plan.id

    const user = await prisma.user.create({ data: userData })
    return sanitizeUser(user)
}

async function hashPassword(password: string): Promise<string> {
    const saltRounds = 10
    return await bcrypt.hash(password, saltRounds)
}