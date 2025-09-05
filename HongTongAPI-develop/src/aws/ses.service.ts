import { Inject, Injectable } from '@nestjs/common';
import { SES } from '../constants/ProvideConstants';
import {
  SendRawEmailCommand,
  SendRawEmailCommandOutput,
  SESClient,
} from '@aws-sdk/client-ses';
import {
  GenerateMailTemplateReferralCodeDto,
  GenerateMailTemplateWelcomeDto,
  GenerateSalesManagerCheckEmailOwnerShipDto,
  GenerateSalesManagerResetTemporaryPasswordDto,
} from './dto/generate-mail-template-welcome.dto';
import { SendRawEmailCommandInput } from '@aws-sdk/client-ses/dist-types/commands/SendRawEmailCommand';
import {
  generateEmailTemplateForCheckEmailOwnerShipToSalesManager,
  generateEmailTemplateForSendTemporaryPasswordToSalesManager,
  generateEmailTemplateNotifyReferralCodeToSalesManager,
  generateEmailTemplateWelcomeMessageToSalesManager,
} from './email-templates/send-sales-manager-welcome';
import * as MailComposer from 'nodemailer/lib/mail-composer';
import { ConfigService } from '@nestjs/config';
import { parsePhoneNumber } from 'libphonenumber-js';

@Injectable()
export class SESService {
  constructor(
    @Inject(SES)
    private sesClient: SESClient,
  ) {}

  async sendWelcomeSalesPartnerEmail(
    params: GenerateMailTemplateWelcomeDto,
    configService: ConfigService,
  ) {
    const tongPeopleNoReplyEmail = configService.get(
      'TONG_PEOPLE_NO_REPLY_EMAIL',
    );
    const htmlContent =
      generateEmailTemplateWelcomeMessageToSalesManager(params);
    const mailComposer = new MailComposer({
      from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`, // 발신자 주소 (SES에 인증된 도메인)
      to: params.salesPartnerEmail, // 수신자
      subject: '현장통 2.0 세일즈파트너 등록을 환영합니다',
      html: htmlContent,
      text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
    });
    const message = await mailComposer.compile().build();

    const commandInput: SendRawEmailCommandInput = {
      RawMessage: { Data: message },
    };
    try {
      return await this.sendEmail(new SendRawEmailCommand(commandInput));
    } catch (e) {
      throw e;
    }
  }
  async sendReferralCodeSalesPartnerEmail(
    params: GenerateMailTemplateReferralCodeDto,
    configService: ConfigService,
  ) {
    const tongPeopleNoReplyEmail = configService.get(
      'TONG_PEOPLE_NO_REPLY_EMAIL',
    );
    const htmlContent =
      generateEmailTemplateNotifyReferralCodeToSalesManager(params);
    const mailComposer = new MailComposer({
      from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`, // 발신자 주소 (SES에 인증된 도메인)
      to: params.salesPartnerEmail, // 수신자
      subject: '현장통 2.0 세일즈파트너 추천코드가 등록 되었습니다.',
      html: htmlContent,
      text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
    });
    const message = await mailComposer.compile().build();

    const commandInput: SendRawEmailCommandInput = {
      RawMessage: { Data: message },
    };
    try {
      return await this.sendEmail(new SendRawEmailCommand(commandInput));
    } catch (e) {
      throw e;
    }
  }
  async sendResetTemporaryPasswordEmailToSalesManager(
    params: GenerateSalesManagerResetTemporaryPasswordDto,
    configService: ConfigService,
  ) {
    const salesManagerHost = configService.get('SALES_MANAGER_HOST');
    const tongContactEmail = configService.get('TONG_PEOPLE_CONTACT_EMAIL');
    const tongContactPhone = configService.get('TONG_PEOPLE_CONTACT_PHONE');
    const tongContactPhoneNumberInstance = parsePhoneNumber(
      tongContactPhone,
      'KR',
    );
    const tongPeopleNoReplyEmail = configService.get(
      'TONG_PEOPLE_NO_REPLY_EMAIL',
    );
    const htmlContent =
      generateEmailTemplateForSendTemporaryPasswordToSalesManager(
        params,
        `https://${salesManagerHost}`,
        tongContactPhoneNumberInstance.formatInternational(),
        tongContactEmail,
      );
    const mailComposer = new MailComposer({
      from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`, // 발신자 주소 (SES에 인증된 도메인)
      to: params.salesPartnerEmail, // 수신자
      subject: '현장통 2.0 세일즈파트너 임시 비밀번호 발급',
      html: htmlContent,
      text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
    });
    const message = await mailComposer.compile().build();

    const commandInput: SendRawEmailCommandInput = {
      RawMessage: { Data: message },
    };
    try {
      return await this.sendEmail(new SendRawEmailCommand(commandInput));
    } catch (e) {
      throw e;
    }
  }
  async sendEmailOwnerShipCheckEmailToSalesManagerForResetPassword(
    params: GenerateSalesManagerCheckEmailOwnerShipDto,
    configService: ConfigService,
  ) {
    const apiHost = configService.get('HOST');
    const tongContactEmail = configService.get('TONG_PEOPLE_CONTACT_EMAIL');
    const tongContactPhone = configService.get('TONG_PEOPLE_CONTACT_PHONE');
    const tongContactPhoneNumberInstance = parsePhoneNumber(
      tongContactPhone,
      'KR',
    );
    const tongPeopleNoReplyEmail = configService.get(
      'TONG_PEOPLE_NO_REPLY_EMAIL',
    );
    const htmlContent =
      generateEmailTemplateForCheckEmailOwnerShipToSalesManager(
        params,
        `https://${apiHost}/v1/users/back-office/sales-managers/reset-password/email`,
        apiHost,
        tongContactPhoneNumberInstance.formatInternational(),
        tongContactEmail,
      );
    const mailComposer = new MailComposer({
      from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`, // 발신자 주소 (SES에 인증된 도메인)
      to: params.salesPartnerEmail, // 수신자
      subject: '현장통 2.0 세일즈파트너 email 소유권 인증 메일',
      html: htmlContent,
      text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
    });
    const message = await mailComposer.compile().build();

    const commandInput: SendRawEmailCommandInput = {
      RawMessage: { Data: message },
    };
    try {
      return await this.sendEmail(new SendRawEmailCommand(commandInput));
    } catch (e) {
      throw e;
    }
  }

  private async sendEmail(
    sendCommand: SendRawEmailCommand,
  ): Promise<SendRawEmailCommandOutput> {
    const response = await this.sesClient.send(sendCommand);
    return response;
  }
}
