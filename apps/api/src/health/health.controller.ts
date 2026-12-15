import { Controller, Get } from "@nestjs/common";
import { APP_NAME } from "@parivaar/shared-config";

export interface HealthResponse {
  status: "ok";
  app: string;
  uptimeSeconds: number;
}

@Controller("health")
export class HealthController {
  @Get()
  check(): HealthResponse {
    return {
      status: "ok",
      app: APP_NAME,
      uptimeSeconds: Math.round(process.uptime()),
    };
  }
}
