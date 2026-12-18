import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().refine((uri) => {
    try {
      const parsed = new URL(uri);
      return ["mongodb:", "mongodb+srv:"].includes(parsed.protocol)
        && parsed.hostname !== "cluster.mongodb.net"
        && parsed.username !== "username"
        && parsed.password !== "password";
    } catch {
      return false;
    }
  }, "Replace the example MongoDB host, username, and password in .env with your Atlas connection values"),
  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.string().url().default("http://localhost:3000"),
  RESEND_API_KEY: z.string().default(""),
  EMAIL_FROM: z.string().default("TEDxAwka <hello@example.com>"),
  STORAGE_BUCKET: z.string().default("tedxawka-media"),
  STORAGE_REGION: z.string().default("af-south-1"),
  STORAGE_ACCESS_KEY_ID: z.string().default(""),
  STORAGE_SECRET_ACCESS_KEY: z.string().default(""),
  STORAGE_ENDPOINT: z.string().url().or(z.literal("")).default(""),
  SEED_ADMIN_EMAIL: z.email().optional(),
  SEED_ADMIN_PASSWORD: z.string().min(12).optional(),
});

export const env = envSchema.parse(process.env);
