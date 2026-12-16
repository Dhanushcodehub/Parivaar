import { Global, Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module";
import { AuthGuard, RolesGuard } from "./auth.guard";

@Global()
@Module({
  imports: [AuthModule],
  providers: [AuthGuard, RolesGuard],
  exports: [AuthGuard, RolesGuard, AuthModule],
})
export class CommonModule {}
