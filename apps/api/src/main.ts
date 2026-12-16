import "reflect-metadata";

import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

if (!process.env.DATABASE_URL) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not set. Add it to the environment.");
  }
  // Local default for `npm run db:dev`.
  process.env.DATABASE_URL = "postgresql://parivaar:parivaar@127.0.0.1:5432/parivaar";
}

function runProductionMigrations(): void {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.RUN_MIGRATIONS === "false") return;
  try {
    const cli = require.resolve("prisma/build/index.js");
    console.log("Applying database migrations...");
    execFileSync(process.execPath, [cli, "migrate", "deploy"], {
      stdio: "inherit",
      cwd: join(__dirname, ".."),
      env: process.env,
    });
  } catch (error) {
    console.error("Database migration failed:", error);
  }
}

async function bootstrap(): Promise<void> {
  runProductionMigrations();
  const app = await NestFactory.create(AppModule, { logger: ["error", "warn", "log"] });

  const prefix = (process.env.API_PREFIX ?? "/api/v1").replace(/^\/+/, "");
  app.setGlobalPrefix(prefix);
  app.enableShutdownHooks();

  const configuredOrigins = (process.env.WEB_ORIGIN ?? "http://127.0.0.1:3000")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const origins = [
    ...configuredOrigins,
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://192.168.1.5:3000",
    "http://192.168.1.5:3001",
    "http://192.168.1.5:8081",
  ];
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      // Native apps send no Origin header.
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  });

  // Basic security headers. Small and dependency free.
  app.use((_req: unknown, res: { setHeader(name: string, value: string): void }, next: () => void) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
    next();
  });

  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4000);
  await app.listen(port, "0.0.0.0");

  console.log(`Parivaar API listening on http://0.0.0.0:${port}/${prefix}`);
}

void bootstrap();
