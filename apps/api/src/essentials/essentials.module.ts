import { Module } from "@nestjs/common";

import { EssentialsController } from "./essentials.controller";

@Module({ controllers: [EssentialsController] })
export class EssentialsModule {}
