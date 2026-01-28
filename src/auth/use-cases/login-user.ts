import { PrismaService } from 'src/core/database/prisma.service'
import { LoginUserDto } from '../dtos/login-user.dto'
import { CustomException } from 'src/core/exception/exception'
import bcrypt from 'bcrypt'
import { sanitizeUser } from 'src/helpers/sanitize-user'
import jsonwebtoken from 'jsonwebtoken'

export const loginUser = async (
  data: LoginUserDto,
  prisma: PrismaService,
) => {
  const { email, password } = data
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new CustomException('Invalid credentials', 401)

  const isPasswordValid = await bcrypt.compare(password, user.password ?? '')
  if (!isPasswordValid) throw new CustomException('Invalid credentials', 401)
  const payload = { id: user.id, email: user.email }

  try {
    const accessToken = await jsonwebtoken.sign(payload, process.env.JWT_SECRET || 'default_secret')
    return {
      accessToken,
      user: sanitizeUser(user),
    }
  } catch (error: any) {
    throw new CustomException('Failed to generate access token', 500)
  }
}
