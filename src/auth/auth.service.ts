import { Injectable } from '@nestjs/common';
import { loginUser } from './use-cases/login-user';
import { LoginUserDto } from './dtos/login-user.dto';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class AuthService {
    constructor() { }

    loginUser(data: LoginUserDto, prisma: PrismaService) {
        return loginUser(data, prisma);
    }
}
