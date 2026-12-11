import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, prismaClientOptions } from '@subtracker/db';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super(prismaClientOptions());
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
