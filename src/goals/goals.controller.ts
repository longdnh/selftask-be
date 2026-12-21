import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import {
  addProgressSchema,
  createGoalSchema,
  goalIdSchema,
  updateGoalSchema,
  type AddProgress,
  type CreateGoal,
  type UpdateGoal,
} from './goals.schemas.js';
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

  @Get('goals/archived')
  archived() {
    return this.goals.list(true);
  }

  @Post('goals')
  create(@Body({ schema: createGoalSchema }) input: CreateGoal) {
    return this.goals.create(input);
  }

  @Patch('goals/:id')
  update(
    @Param('id', { schema: goalIdSchema }) id: string,
    @Body({ schema: updateGoalSchema }) input: UpdateGoal,
  ) {
    return this.goals.update(id, input);
  }

  @Get('goals/:id/progress')
  history(@Param('id', { schema: goalIdSchema }) id: string) {
    return this.goals.history(id);
  }

  @Post('goals/:id/progress')
  record(
    @Param('id', { schema: goalIdSchema }) id: string,
    @Body({ schema: addProgressSchema }) input: AddProgress,
  ) {
    return this.goals.record(id, input);
  }
}
