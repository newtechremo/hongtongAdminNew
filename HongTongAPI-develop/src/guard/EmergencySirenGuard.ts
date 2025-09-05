import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';
import { FORBIDDEN_MESSAGE } from '@nestjs/core/guards';
import { RESOURCE_ENUM } from '../settings/QuotaManager';
import { EmergencySirensService } from '../handler/emergency-sirens/emergency-sirens.service';
import { RemoLogger } from '../logger/RemoLogger';

@Injectable()
export class EmergencySirenGuard implements CanActivate {
  private readonly WHITE_LIST = [
    RESOURCE_ENUM['/emergency-sirens'],
    'back-office',
  ];
  private readonly PC_ADMIN_WHITE_LIST = [
    '/tong-place-permission-profiles/search/workers',
    '/tong-place-permission-profiles/get-user-permission-profile',
    '/tong-place-attendances/search-partner-company',
    '/tong-place-attendances/search-contractor',
    '/attendance-counts/resource-attendance-count-infos',
    '/documents/organizations',
    '/documents/all-risk-assessment-documents',
    '/documents/tbm-documents/organizations',
    '/safety-educations/list',
    '/employee-feedback/tong-places',
    '/approval-lines',
    RESOURCE_ENUM['/emergency-sirens'],
    'back-office',
  ];
  constructor(
    private readonly emergencySirensService: EmergencySirensService,
    private readonly logger: RemoLogger,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    try {
      const relatedTongPlaceUUID = this.getIncludeTongPlaceUUID(request);
      if (!relatedTongPlaceUUID) return true;
      const isPCAdminRequest = request.headers['remo-client-type'];
      if (isPCAdminRequest) {
        /**
         * @TODO 2024-12-12 위급사이렌 발동시 웹페이지는 따로 허용 API 체크 하지 않고 모두 허용하도록 기획과 협의됨.
         */
        return true;
      }
      const isWhiteListAPI = this.WHITE_LIST.some((path) =>
        request.url.includes(path),
      );
      this.logger.log(
        `isPCAdminRequest: ${isPCAdminRequest} isWhiteListAPI: ${isWhiteListAPI}`,
      );
      if (isWhiteListAPI) return true;
      const existActivatingSiren =
        await this.emergencySirensService.findOneEmergencySirenDocumentForEmergencySirenGuard(
          relatedTongPlaceUUID,
        );
      if (existActivatingSiren) {
        const userUUID = request.decodedToken.user.uuid;
        const isEscapeTarget =
          await this.emergencySirensService.findOneEmergencySirenTarget(
            userUUID,
            existActivatingSiren._id,
          );
        throw new ForbiddenException({
          message: `${FORBIDDEN_MESSAGE} ${relatedTongPlaceUUID} is Emergency siren activated TongPlace`,
          emergencySiren: existActivatingSiren,
          escapeTarget: isEscapeTarget ? isEscapeTarget : null,
        });
      }
      return true;
    } catch (e) {
      throw e;
    }
  }
  private getIncludeTongPlaceUUID(request: Request) {
    return (
      request.body?.tongPlaceUUID ||
      request.params?.tongPlaceUUID ||
      request.query?.tongPlaceUUID ||
      undefined
    );
  }
}
