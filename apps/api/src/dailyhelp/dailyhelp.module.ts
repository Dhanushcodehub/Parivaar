import { Module } from "@nestjs/common";

import { DailyHelpController } from "./dailyhelp.controller";

@Module({ controllers: [DailyHelpController] })
export class DailyHelpModule {}
