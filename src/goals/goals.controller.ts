import { Body, Controller, Get, Post } from '@nestjs/common';
import { createGoalSchema, type CreateGoal } from './goals.schemas.js';
import { GoalsService } from './goals.service.js';

@Controller()
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Get('categories')
  categories() {
    return this.goals.categories();
  }

  @Get('goals')
  list() {
    return this.goals.list();
  }

  @Post('goals')
  create(@Body({ schema: createGoalSchema }) input: CreateGoal) {
    return this.goals.create(input);
  }
}
