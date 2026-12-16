import { Module } from "@nestjs/common";

import { AdminModule } from "./admin/admin.module";
import { AmenitiesModule } from "./amenities/amenities.module";
import { ApartmentsModule } from "./apartments/apartments.module";
import { AuthModule } from "./auth/auth.module";
import { BillingModule } from "./billing/billing.module";
import { CommonModule } from "./common/common.module";
import { CommunityModule } from "./community/community.module";
import { ComplaintsModule } from "./complaints/complaints.module";
import { DailyHelpModule } from "./dailyhelp/dailyhelp.module";
import { EssentialsModule } from "./essentials/essentials.module";
import { HealthModule } from "./health/health.module";
import { MeModule } from "./me/me.module";
import { ParcelsModule } from "./parcels/parcels.module";
import { PrismaModule } from "./prisma/prisma.module";
import { SuperAdminModule } from "./superadmin/superadmin.module";
import { WorkersModule } from "./workers/workers.module";

@Module({
  imports: [
    PrismaModule,
    CommonModule,
    HealthModule,
    AuthModule,
    ApartmentsModule,
    MeModule,
    ComplaintsModule,
    BillingModule,
    CommunityModule,
    WorkersModule,
    AmenitiesModule,
    DailyHelpModule,
    ParcelsModule,
    EssentialsModule,
    AdminModule,
    SuperAdminModule,
  ],
})
export class AppModule {}
