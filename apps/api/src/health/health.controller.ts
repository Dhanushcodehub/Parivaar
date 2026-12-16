import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { APP_NAME } from "@parivaar/shared-config";

import { PrismaService } from "../prisma/prisma.service";

export interface HealthResponse {
  status: "ok";
  app: string;
  uptimeSeconds: number;
  database: "ok";
  time: string;
}

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<HealthResponse> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({
        status: "error",
        app: APP_NAME,
        message: "Database is not reachable.",
      });
    }
    return {
      status: "ok",
      app: APP_NAME,
      uptimeSeconds: Math.round(process.uptime()),
      database: "ok",
      time: new Date().toISOString(),
    };
  }
}
