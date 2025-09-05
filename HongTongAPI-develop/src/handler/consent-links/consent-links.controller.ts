import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ConsentLinksService } from './consent-links.service';
import { CreateConsentLinkDto } from './dto/create-consent-link.dto';
import { UpdateConsentLinkDto } from './dto/update-consent-link.dto';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/consent-links'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/consent-links'],
})
export class ConsentLinksController {
  constructor(private readonly consentLinksService: ConsentLinksService) {}

  @Post()
  create(@Body() createConsentLinkDto: CreateConsentLinkDto) {
    return this.consentLinksService.create(createConsentLinkDto);
  }

  @Get()
  findAll() {
    return this.consentLinksService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.consentLinksService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateConsentLinkDto: UpdateConsentLinkDto,
  ) {
    return this.consentLinksService.update(+id, updateConsentLinkDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.consentLinksService.remove(+id);
  }
}
