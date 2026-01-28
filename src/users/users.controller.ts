import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { UsersService } from './users.service';
import { Open } from 'src/core/decorators/route.decorator';
import type { CreateUserDto, UpdateUserDto } from './dtos/user-dto';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) {
    }

    @Open()
    @Post()
    createUser(@Body() data: CreateUserDto) {
        return this.usersService.create(data)
    }

    @Put(":id")
    updateUser(@Body() data: UpdateUserDto, @Param('id') id: string) {
        return this.usersService.update(id, data);
    }

    @Get(":id")
    getUser(@Param('id') id: string) {
        return this.usersService.finOne(id);
    }

    @Get()
    getUsers() {
        return this.usersService.findAll();
    }
}
