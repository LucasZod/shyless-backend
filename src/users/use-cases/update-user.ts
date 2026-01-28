import { PrismaService } from 'src/core/database/prisma.service'
import { UpdateUserDto } from '../dtos/user-dto'
import { CustomException } from 'src/core/exception/exception'
import bcrypt from 'bcrypt'
import { sanitizeUser } from 'src/helpers/sanitize-user'

export const updateUser = async (
    id: string,
    data: UpdateUserDto,
    prisma: PrismaService,
) => {
    const existingUser = await prisma.user.findUnique({ where: { id } })
    if (!existingUser) throw new CustomException('User not found', 404)
    const updateData: Partial<typeof existingUser> = {}

    if (data?.name) updateData.name = data.name
    const updatedPassword = await getUpdatedPassword(data)
    if (updatedPassword) updateData.password = updatedPassword

    const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData,
    })

    return sanitizeUser(updatedUser)
}

async function getUpdatedPassword(data: UpdateUserDto): Promise<string | null> {
    if (!data.password) return null
    if (!data.confirmPassword) throw new CustomException('Confirm password is required', 400)
    if (data.password !== data.confirmPassword) throw new CustomException('Passwords do not match', 400)
    const saltRounds = 10
    return await bcrypt.hash(data.password, saltRounds)
}

