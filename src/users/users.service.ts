import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CacheService } from 'src/core/cache/cache.service';
import { CreateUserDto, UpdateUserDto } from './dtos/user-dto';
import { createUser } from './use-cases/create-user';
import { updateUser } from './use-cases/update-user';
import { sanitizeUser } from 'src/helpers/sanitize-user';

@Injectable()
export class UsersService {
    constructor(
        private prisma: PrismaService,
        @Inject(CacheService) private cache: CacheService
    ) { }

    async create(data: CreateUserDto) {
        const user = await createUser(data, this.prisma);

        await this.cache.del('users:all');
        return user;
    }

    async update(id: string, data: UpdateUserDto) {
        const user = await updateUser(id, data, this.prisma);

        await this.cache.del(`user:${id}`);
        await this.cache.del('users:all');
        return user;
    }

    async finOne(id: string) {
        return this.cache.getOrSet(
            `user:${id}`,
            async () => {
                const user = await this.prisma.user.findUnique({ where: { id } });
                if (!user) return null;
                return sanitizeUser(user);
            },
            { ttl: 3600 }
        );
    }

    async findAll() {
        return this.cache.getOrSet(
            'users:all',
            async () => {
                return await this.prisma.user.findMany().then(users => users.map(sanitizeUser));
            },
            { ttl: 1800 }
        );
    }
}
