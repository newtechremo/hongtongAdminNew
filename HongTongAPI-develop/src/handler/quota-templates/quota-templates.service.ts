import { Injectable } from '@nestjs/common';
import { CreateQuotaTemplateDto } from './dto/create-quota-template.dto';
import { UpdateQuotaTemplateDto } from './dto/update-quota-template.dto';

@Injectable()
export class QuotaTemplatesService {
  create(createQuotaTemplateDto: CreateQuotaTemplateDto) {
    return 'This action adds a new quotaTemplate';
  }

  findAll() {
    return `This action returns all quotaTemplates`;
  }

  findOne(id: number) {
    return `This action returns a #${id} quotaTemplate`;
  }

  update(id: number, updateQuotaTemplateDto: UpdateQuotaTemplateDto) {
    return `This action updates a #${id} quotaTemplate`;
  }

  remove(id: number) {
    return `This action removes a #${id} quotaTemplate`;
  }
}
