import { Injectable, CanActivate, ExecutionContext, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { METADATA_KEY, MetadataType } from './core/decorators/fields-decorator';
import * as jwt from 'jsonwebtoken';
import { CustomException } from './core/exception/exception';
import { User } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const isPublicRoute: boolean = getReflectorMetadata(this.reflector, context, METADATA_KEY.OPEN);
        if (isPublicRoute) return true
        const request = context.switchToHttp().getRequest();
        const token = getAuthorizationToken(request);
        if (!token) throw new CustomException('Authorization token missing', HttpStatus.UNAUTHORIZED);
        const decodedToken = getDecodedToken<User>(token);
        request.user = decodedToken;
        return true
    }
}

const getReflectorMetadata = (reflector: Reflector, context: ExecutionContext, key: MetadataType) => {
    return reflector.get(key, context.getHandler()) || reflector.get(key, context.getClass());
}

const getAuthorizationToken = (request: any): string | null => {
    const authHeader = request.headers['authorization'] || request.headers['Authorization'];
    if (!authHeader) return null;
    const token = authHeader.replace('Bearer ', '');
    return token || null;
}

function getDecodedToken<T>(token: string): T | null {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
        return decoded as T;
    } catch (error: any) {
        const errorMessage: string = error?.message ?? 'Token verification failed';
        throw new CustomException(errorMessage, HttpStatus.UNAUTHORIZED);
    }
}