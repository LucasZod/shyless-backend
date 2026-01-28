import { Body, Controller, Post } from '@nestjs/common';
import { Open } from 'src/core/decorators/route.decorator';
import type { LoginUserDto } from './dtos/login-user.dto';
import { AuthService } from './auth.service';
import { PrismaService } from 'src/core/database/prisma.service';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService, private readonly prisma: PrismaService) { }

    @Open()
    @Post('login')
    login(@Body() data: LoginUserDto) {
        return this.authService.loginUser(data, this.prisma);
    }
}
