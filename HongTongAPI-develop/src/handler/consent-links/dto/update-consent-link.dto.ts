import { PartialType } from '@nestjs/swagger';
import { CreateConsentLinkDto } from './create-consent-link.dto';

export class UpdateConsentLinkDto extends PartialType(CreateConsentLinkDto) {}
