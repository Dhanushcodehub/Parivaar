import { Module } from "@nestjs/common";

import { ApartmentsModule } from "./apartments/apartments.module";
import { AuthModule } from "./auth/auth.module";
import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [PrismaModule, HealthModule, AuthModule, ApartmentsModule],
})
export class AppModule {}
