import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:4000,http://127.0.0.1:4000,https://smartcity.idominiqe.com,https://smart-city-led.com'),
  DB_DRIVER: z
    .enum(['memory', 'postgres', 'mysql', 'sqlite', 'supabase', 'd1'])
    .default('memory'),
  DATABASE_URL: z.string().optional().default(''),
  DB_HOST: z.string().optional().default(''),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DB_USER: z.string().optional().default(''),
  DB_PASSWORD: z.string().optional().default(''),
  DB_NAME: z.string().optional().default(''),
  DB_API_KEY: z.string().optional().default(''),
  DB_SSL: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .default('false')
    .transform((v) => v === 'true' || v === '1'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default('dev-only-access-secret-smart-city-led-32chars'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('dev-only-refresh-secret-smart-city-led-32chars'),
  JWT_ACCESS_TTL_SEC: z.coerce.number().int().min(60).default(900),
  JWT_REFRESH_TTL_SEC: z.coerce.number().int().min(300).default(604800),
  HEARTBEAT_TIMEOUT_SEC: z.coerce.number().int().min(5).default(45),
  SERVE_PORTAL_STATIC: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .default('true')
    .transform((v) => v === 'true' || v === '1')
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function loadEnv(overrides?: Record<string, string | undefined>): AppEnv {
  const raw = overrides ? { ...process.env, ...overrides } : process.env;
  return EnvSchema.parse(raw);
}

export const env: AppEnv = loadEnv();
