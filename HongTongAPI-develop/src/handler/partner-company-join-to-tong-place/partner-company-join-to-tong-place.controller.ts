import { Controller } from '@nestjs/common';
import { PartnerCompanyJoinToTongPlacesService } from './partner-company-join-to-tong-place.service';

@Controller('partner-company-join-to-tong-place')
export class PartnerCompanyJoinToTongPlaceController {
  constructor(
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
  ) {}
}
