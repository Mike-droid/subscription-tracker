import { Injectable, NotFoundException } from '@nestjs/common';
import { todayIn } from '@subtracker/billing-core';
import { fromIsoDate } from '@subtracker/db';
import { PrismaService } from '../prisma/prisma.service.js';
import { CurrentUserService } from '../users/current-user.service.js';
import type { CreateSubscriptionDto } from './dto/create-subscription.dto.js';
import type { UpdateSubscriptionDto } from './dto/update-subscription.dto.js';
import {
  summarize,
  toSubscriptionView,
  type SubscriptionSummary,
  type SubscriptionView,
} from './subscription.view.js';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly currentUser: CurrentUserService,
  ) {}

  /** Every query is scoped to the calling user; "today" is their calendar day. */
  private async caller() {
    const user = await this.currentUser.get();
    return { userId: user.id, today: todayIn(user.timeZone) };
  }

  async list(): Promise<SubscriptionView[]> {
    const { userId, today } = await this.caller();
    const rows = await this.prisma.subscription.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    return rows.map((row) => toSubscriptionView(row, today));
  }

  async summary(horizonDays: number): Promise<SubscriptionSummary> {
    const { today } = await this.caller();
    return summarize(await this.list(), today, horizonDays);
  }

  async create(dto: CreateSubscriptionDto): Promise<SubscriptionView> {
    const { userId, today } = await this.caller();
    const row = await this.prisma.subscription.create({
      data: { ...dto, startDate: fromIsoDate(dto.startDate), userId },
    });
    return toSubscriptionView(row, today);
  }

  async update(id: string, dto: UpdateSubscriptionDto): Promise<SubscriptionView> {
    const { userId, today } = await this.caller();
    const { count } = await this.prisma.subscription.updateMany({
      where: { id, userId },
      data: { ...dto, startDate: dto.startDate ? fromIsoDate(dto.startDate) : undefined },
    });
    if (count === 0) throw new NotFoundException();
    const row = await this.prisma.subscription.findUniqueOrThrow({ where: { id } });
    return toSubscriptionView(row, today);
  }

  async remove(id: string): Promise<void> {
    const { userId } = await this.caller();
    const { count } = await this.prisma.subscription.deleteMany({ where: { id, userId } });
    if (count === 0) throw new NotFoundException();
  }
}
