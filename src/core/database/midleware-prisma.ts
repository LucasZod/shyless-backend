import { MiddlewarePrismaParams } from "./dtos/prisma.dto";

const models = ['User', 'Plan', 'Conversation'] as const;

export const middlewarePrisma = ({ params, next }: MiddlewarePrismaParams) => {
    if (!params.model || !models.includes(params.model)) return next(params)
    const isActionDelete = ['delete'].includes(params.action)
    const isActionDeleteMany = ['deleteMany'].includes(params.action)
    const isActionFind = ['findUnique', 'findFirst', 'findMany'].includes(params.action)
    const isActionFindOrThrow = ['findUniqueOrThrow', 'findFirstOrThrow'].includes(params.action)

    if (isActionDelete) {
        params.action = 'update'
        params.args = {
            ...params.args,
            data: {
                deletedAt: new Date(),
            },
        }
        return next(params)
    }

    if (isActionDeleteMany) {
        params.action = 'updateMany'
        params.args = {
            ...params.args,
            data: {
                ...(params.args.data ?? {}),
                deletedAt: new Date(),
            },
        }
        return next(params)
    }

    if (isActionFind) {
        params.args = params.args ?? {}
        params.args.where = params.args.where ?? {}

        if (params.args.where.deletedAt === undefined) {
            params.args.where.deletedAt = null
        }

        if (params.action === 'findUnique') {
            params.action = 'findFirst'
        }
    }

    if (isActionFindOrThrow) {
        params.args = params.args ?? {}
        params.args.where = params.args.where ?? {}

        if (params.args.where.deletedAt === undefined) {
            params.args.where.deletedAt = null
        }

        params.action = 'findFirstOrThrow'
    }

    return next(params)
}