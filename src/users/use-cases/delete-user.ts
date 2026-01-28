import { PrismaService } from 'src/core/database/prisma.service';
import { CustomException } from 'src/core/exception/exception';

export const deleteUser = async (id: string, prisma: PrismaService) => {
    const existingUser = await prisma.user.findUnique({ where: { id } })
    if (!existingUser) throw new CustomException('User not found', 404)
    await prisma.user.delete({ where: { id } })
    return { message: 'User deleted successfully' }
};