import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

if (!process.env.DATABASE_URL) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not set. Add it to the environment.");
  }
  // Local default for `npm run db:dev`.
  process.env.DATABASE_URL = "postgresql://parivaar:parivaar@127.0.0.1:5432/parivaar";
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const prefix = (process.env.API_PREFIX ?? "/api/v1").replace(/^\/+/, "");
  app.setGlobalPrefix(prefix);
  app.enableShutdownHooks();

  const origin = process.env.WEB_ORIGIN ?? "http://127.0.0.1:3000";
  app.enableCors({
    origin: [origin, "http://127.0.0.1:3001", "http://192.168.1.5:3000", "http://192.168.1.5:3001", "http://192.168.1.5:8081"],
    credentials: true,
  });

  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4000);
  await app.listen(port, "0.0.0.0");

  console.log(`Parivaar API listening on http://0.0.0.0:${port}/${prefix}`);
}

void bootstrap();
