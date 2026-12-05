import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, GatewayUser, GatewayUserGuard } from '../common/current-user';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(GatewayUserGuard)
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  /** POST /api/reports (needs a gateway route, see the PR description). */
  @Post()
  create(@CurrentUser() user: GatewayUser, @Body() dto: CreateReportDto) {
    return this.reports.create(user.id, dto);
  }
}
