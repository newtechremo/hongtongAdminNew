import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { QuotaTemplatesService } from './quota-templates.service';
import { CreateQuotaTemplateDto } from './dto/create-quota-template.dto';
import { UpdateQuotaTemplateDto } from './dto/update-quota-template.dto';

@Controller('quota-templates')
export class QuotaTemplatesController {
  constructor(private readonly quotaTemplatesService: QuotaTemplatesService) {}

  @Post()
  create(@Body() createQuotaTemplateDto: CreateQuotaTemplateDto) {
    return this.quotaTemplatesService.create(createQuotaTemplateDto);
  }

  @Get()
  findAll() {
    return this.quotaTemplatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.quotaTemplatesService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateQuotaTemplateDto: UpdateQuotaTemplateDto,
  ) {
    return this.quotaTemplatesService.update(+id, updateQuotaTemplateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.quotaTemplatesService.remove(+id);
  }
}
