import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { PlannerService } from './planner.service.js';
import {
  quota,
  weekly,
  type Weekly,
  type Quota,
  completion,
  type Completion,
  query,
  create,
  session,
  id,
  type Session,
} from './planner.schemas.js';
@Controller('activities')
export class PlannerController {
  constructor(private readonly service: PlannerService) {}
  @Get() list(@Query({ schema: query }) params: { month?: string }) {
    return this.service.month(params.month);
  }
  @Post('weekly')
  repeat(@Body({ schema: weekly }) body: Weekly) {
    return this.service.repeat(body);
  }
  @Put('targets/:goalId')
  setTarget(
    @Param('goalId', { schema: id }) goalId: string,
    @Body({ schema: quota }) body: Quota,
  ) {
    return this.service.setTarget(goalId, body);
  }
  @Post() add(@Body({ schema: create }) body: Session & { id: string }) {
    const { id, ...data } = body;
    return this.service.write(id, data, true);
  }
  @Put(':id') edit(
    @Param('id', { schema: id }) key: string,
    @Body({ schema: session }) data: Session,
  ) {
    return this.service.write(key, data, false);
  }
  @Patch(':id/completion')
  complete(
    @Param('id', { schema: id }) key: string,
    @Body({ schema: completion }) data: Completion,
  ) {
    return this.service.complete(key, data);
  }
  @Delete(':id') remove(@Param('id', { schema: id }) key: string) {
    return this.service.write(key, null, false);
  }
}
