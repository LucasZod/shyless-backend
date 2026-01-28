export const METADATA_KEY = {
    OPEN: 'isPublic',
    RATE_LIMIT_TYPE_KEY: 'rateLimitType'
} as const

export type MetadataType = typeof METADATA_KEY[keyof typeof METADATA_KEY];