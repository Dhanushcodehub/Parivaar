import { Controller, Get } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";

@Controller("apartments")
export class ApartmentsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(): Promise<{ apartments: { id: string; name: string; city: string }[] }> {
    const apartments = await this.prisma.apartment.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, city: true },
    });

    return { apartments };
  }
}
