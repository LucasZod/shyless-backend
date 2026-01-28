declare namespace NodeJS {
  interface ProcessEnv {
    PORT?: string;
    NODE_ENV?: 'development' | 'production' | 'test';

    DATABASE_URL: string;

    JWT_SECRET: string;

    REDIS_HOST?: string;
    REDIS_PORT?: string;

    OPENAI_API_KEY: string;

    FIREBASE_URL: string;
  }
}
