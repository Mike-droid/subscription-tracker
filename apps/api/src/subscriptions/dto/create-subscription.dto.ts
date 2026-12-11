import { CYCLE_UNITS, type CycleUnit } from '@subtracker/billing-core';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { IsPlainDate } from './is-plain-date.decorator.js';

export class CreateSubscriptionDto {
  @IsString()
  @Length(1, 100)
  name!: string;

  /** Price per cycle in minor units (cents). */
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  amountCents!: number;

  @Matches(/^[A-Z]{3}$/, { message: 'currency must be an ISO 4217 code such as USD' })
  currency!: string;

  @IsIn(CYCLE_UNITS)
  cycleUnit!: CycleUnit;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  cycleInterval?: number;

  @IsPlainDate()
  startDate!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  remindDaysBefore?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
