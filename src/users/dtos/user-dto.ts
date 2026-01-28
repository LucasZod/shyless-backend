export interface CreateUserDto {
    email: string;
    password: string;
    confirmPassword: string;
    name: string
    planId?: string;
}

export interface UpdateUserDto {
    name?: string;
    password?: string;
    confirmPassword?: string;
}