/* eslint-disable @typescript-eslint/no-unused-vars */
import { User } from "@prisma/client";

export const sanitizeUser = (user: User) => {
    const { password, planId, ...sanitizedUser } = user;
    return sanitizedUser;
}