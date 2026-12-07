import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AdminOnly } from '../auth/admin-only.decorator';
import { SendCommunicationDto } from './dto/send-communication.dto';
import { CommunicationService } from './communication.service';

@Controller()
export class CommunicationController {
  constructor(private readonly communication: CommunicationService) {}

  @Get('admin/comunicacao/status')
  @AdminOnly()
  getStatus() {
    return this.communication.getStatus();
  }

  @Post('admin/comunicacao/email')
  @AdminOnly()
  sendEmail(@Body() body: SendCommunicationDto) {
    return this.communication.sendEmailCampaign(body);
  }

  @Post('comunicacao/unsubscribe')
  unsubscribe(@Query('token') token: string) {
    return this.communication.unsubscribeEmail(token);
  }
}
