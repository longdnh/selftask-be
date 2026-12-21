import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { PlannerService } from './planner.service.js';
import { query, create, session, id, type Session } from './planner.schemas.js';
@Controller('activities')
export class PlannerController {
  constructor(private readonly service: PlannerService) {}
  @Get() list(@Query({ schema: query }) params: { month?: string }) {
    return this.service.month(params.month);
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
  @Delete(':id') remove(@Param('id', { schema: id }) key: string) {
    return this.service.write(key, null, false);
  }
}
