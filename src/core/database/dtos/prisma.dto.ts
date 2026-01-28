import { Prisma } from "@prisma/client";

export interface MiddlewarePrismaParams {
    params: Prisma.MiddlewareParams;
    next: (params: Prisma.MiddlewareParams) => Promise<any>;
}