import { instanceToPlain } from 'class-transformer';
import {
  GenerateMailTemplateReferralCodeDto,
  GenerateMailTemplateWelcomeDto,
  GenerateSalesManagerCheckEmailOwnerShipDto,
  GenerateSalesManagerResetTemporaryPasswordDto,
} from '../dto/generate-mail-template-welcome.dto';

export const generateEmailTemplateWelcomeMessageToSalesManager = (
  params: GenerateMailTemplateWelcomeDto,
) => {
  const plainParams = instanceToPlain(params);
  const {
    salesPartnerCompanyName,
    phone,
    password,
    accessSiteURL,
    contactEmailAddress,
    contactPhone,
  } = plainParams;
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
</head>
<body>
<!-- 이메일 상단 헤더, 로고/슬로건 등-->
<div style="background-color: #E61F17; padding: 16px; text-align: center; color: #ffffff;">
    <h1 style="margin: 0; font-size: 24px;">
        현장통2.0 - 단 하나로,<br>
        건설현장 안전보건 관리체계 구축 가능!
    </h1>
</div>

<!-- 본문 내용 시작 -->
<div style="padding: 24px; font-family: Arial, sans-serif; line-height: 1.6; color: #333333;">

    <!-- 인사말 -->
    <h2 style="color: #E61F17; margin-top: 0;">안녕하세요, ${salesPartnerCompanyName}님!</h2>

    <!-- 주요 메시지 (한글) -->
    <p>
        현장통 2.0 세일즈파트너로 등록해주셔서 진심으로 감사드립니다. <br>
        아래는 고객사님을 위한 주요 정보를 안내드립니다:
    </p>

    <ul>
        <li><strong>파트너사 명:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>파트너 ID (휴대폰번호):</strong> ${phone}</li>
        <li><strong>임시 비밀번호:</strong> ${password}</li>
        <li><strong>접속 사이트 주소:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        회원가입은 완료되었지만 아직 비밀번호가 설정되지 않았습니다.<br>
        위 접속 사이트에 접속하신 후, 처음 로그인 시 <strong>비밀번호를 꼭 설정</strong>해 주시기 바랍니다.
    </p>

    <p>
        또한, 파트너 전용 사이트를 통하여 건설현장 안전보건 관리체계에 필요한 서비스 및 정보를
        편리하게 활용하실 수 있습니다. <strong>추천코드</strong>와 <strong>사이트 주소</strong>는 중요하니
        꼭 기억해 주세요.
    </p>

    <p>
        궁금하신 사항이 있거나 추가 문의가 필요하시면 언제든지 아래 고객센터로 연락 부탁드립니다.<br>
        - 이메일: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - 전화: ${contactPhone}
    </p>

    <hr style="border: none; border-top: 1px solid #E61F17; margin: 24px 0;">

    <!-- 주요 메시지 (영어) -->
    <h2 style="color: #E61F17; margin-top: 0;">Hello, ${salesPartnerCompanyName}!</h2>

    <p>
        Thank you for registering as a 현장통 2.0 Sales Partner.<br>
        Here are the key details for your reference:
    </p>

    <ul>
        <li><strong>Partner Company Name:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>Partner ID (Phone Number):</strong> ${phone}</li>
        <li><strong>Temporary password:</strong> ${password}</li>
        <li><strong>Access Website:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        Please note that while your registration is complete, you still need to set your password.<br>
        When you first log in to the above website, please create a <strong>new password</strong> for security purposes.
    </p>

    <p>
        You can conveniently access essential services and information related to construction site
        safety and health management through our partner-exclusive portal.<br>
        Please make sure to keep your <strong>Referral Code</strong> and <strong>Access Website URL</strong> in mind.
    </p>

    <p>
        If you have any questions or need further assistance, feel free to contact us anytime.<br>
        - Email: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - Phone: ${contactPhone}
    </p>

</div>

<!-- 푸터 (선택사항) -->
<div style="background-color: #F2F2F2; padding: 16px; text-align: center; font-size: 12px; color: #666666;">
    © 2023 현장통2.0. All rights reserved.
</div>
</body>
</html>
`;
};
export const generateEmailTemplateNotifyReferralCodeToSalesManager = (
  params: GenerateMailTemplateReferralCodeDto,
) => {
  const plainParams = instanceToPlain(params);
  const {
    salesPartnerCompanyName,
    phone,
    referralCode,
    accessSiteURL,
    contactEmailAddress,
    contactPhone,
  } = plainParams;
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
</head>
<body>
<!-- 이메일 상단 헤더, 로고/슬로건 등-->
<div style="background-color: #E61F17; padding: 16px; text-align: center; color: #ffffff;">
    <h1 style="margin: 0; font-size: 24px;">
        현장통2.0 - 단 하나로,<br>
        건설현장 안전보건 관리체계 구축 가능!
    </h1>
</div>

<!-- 본문 내용 시작 -->
<div style="padding: 24px; font-family: Arial, sans-serif; line-height: 1.6; color: #333333;">

    <!-- 인사말 -->
    <h2 style="color: #E61F17; margin-top: 0;">안녕하세요, ${salesPartnerCompanyName}님!</h2>

    <!-- 주요 메시지 (한글) -->
    <p>
        현장통 2.0 세일즈파트너로 등록해주셔서 진심으로 감사드립니다. <br>
        아래는 고객사님을 위한 주요 정보를 안내드립니다:
    </p>

    <ul>
        <li><strong>파트너사 명:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>파트너 ID (휴대폰번호):</strong> ${phone}</li>
        <li><strong>고유 추천코드:</strong> ${referralCode}</li>
        <li><strong>접속 사이트 주소:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        회원가입은 완료되었지만 아직 비밀번호가 설정되지 않았습니다.<br>
        위 접속 사이트에 접속하신 후, 처음 로그인 시 <strong>비밀번호를 꼭 설정</strong>해 주시기 바랍니다.
    </p>

    <p>
        또한, 파트너 전용 사이트를 통하여 건설현장 안전보건 관리체계에 필요한 서비스 및 정보를
        편리하게 활용하실 수 있습니다. <strong>추천코드</strong>와 <strong>사이트 주소</strong>는 중요하니
        꼭 기억해 주세요.
    </p>

    <p>
        궁금하신 사항이 있거나 추가 문의가 필요하시면 언제든지 아래 고객센터로 연락 부탁드립니다.<br>
        - 이메일: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - 전화: ${contactPhone}
    </p>

    <hr style="border: none; border-top: 1px solid #E61F17; margin: 24px 0;">

    <!-- 주요 메시지 (영어) -->
    <h2 style="color: #E61F17; margin-top: 0;">Hello, ${salesPartnerCompanyName}!</h2>

    <p>
        Thank you for registering as a 현장통 2.0 Sales Partner.<br>
        Here are the key details for your reference:
    </p>

    <ul>
        <li><strong>Partner Company Name:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>Partner ID (Phone Number):</strong> ${phone}</li>
        <li><strong>Unique Referral Code:</strong> ${referralCode}</li>
        <li><strong>Access Website:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        Please note that while your registration is complete, you still need to set your password.<br>
        When you first log in to the above website, please create a <strong>new password</strong> for security purposes.
    </p>

    <p>
        You can conveniently access essential services and information related to construction site
        safety and health management through our partner-exclusive portal.<br>
        Please make sure to keep your <strong>Referral Code</strong> and <strong>Access Website URL</strong> in mind.
    </p>

    <p>
        If you have any questions or need further assistance, feel free to contact us anytime.<br>
        - Email: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - Phone: ${contactPhone}
    </p>

</div>

<!-- 푸터 (선택사항) -->
<div style="background-color: #F2F2F2; padding: 16px; text-align: center; font-size: 12px; color: #666666;">
    © 2023 현장통2.0. All rights reserved.
</div>
</body>
</html>
`;
};
export const generateEmailTemplateForCheckEmailOwnerShipToSalesManager = (
  params: GenerateSalesManagerCheckEmailOwnerShipDto,
  accessSiteURL: string,
  accessSiteHost: string,
  contactPhone: string,
  contactEmailAddress: string,
) => {
  const plainParams = instanceToPlain(params);
  const { salesPartnerEmail, temporaryToken } = plainParams;
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
</head>
<body>
<!-- 이메일 상단 헤더, 로고/슬로건 등-->
<div style="background-color: #E61F17; padding: 16px; text-align: center; color: #ffffff;">
    <h1 style="margin: 0; font-size: 24px;">
        현장통2.0 - 단 하나로,<br>
        건설현장 안전보건 관리체계 구축 가능!
    </h1>
</div>

<!-- 본문 내용 시작 -->
<div style="padding: 24px; font-family: Arial, sans-serif; line-height: 1.6; color: #333333;">

    <!-- 인사말 -->
    <h2 style="color: #E61F17; margin-top: 0;">안녕하세요, ${salesPartnerEmail}님!</h2>

    <!-- 주요 메시지 (한글) -->
    <p>
        현장통 2.0 세일즈파트너로 등록해주셔서 진심으로 감사드립니다. <br>
        아래는 비밀번호 변경 전 인증을 위한 접속 URL 입니다. 클릭해서 Email 에 대한 소유권 인증을 해주시기 바랍니다.:
    </p>

    <ul>
        <li><strong>소유권 인증 주소:</strong> <a href="${accessSiteURL}?temporaryToken=${temporaryToken}" target="_blank">${accessSiteHost}</a></li>
    </ul>

    <p>
        <strong>위 주소를 클릭하면 다시 메일로 임시비밀번호가 담긴 메일이 전송됩니다. 클릭해주세요!</strong><br>
    </p>

    <p>
        또한, 파트너 전용 사이트를 통하여 건설현장 안전보건 관리체계에 필요한 서비스 및 정보를
        편리하게 활용하실 수 있습니다. <strong>추천코드</strong>와 <strong>사이트 주소</strong>는 중요하니
        꼭 기억해 주세요.
    </p>

    <p>
        궁금하신 사항이 있거나 추가 문의가 필요하시면 언제든지 아래 고객센터로 연락 부탁드립니다.<br>
        - 이메일: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - 전화: ${contactPhone}
    </p>

    <hr style="border: none; border-top: 1px solid #E61F17; margin: 24px 0;">

    <!-- 주요 메시지 (영어) -->
    <h2 style="color: #E61F17; margin-top: 0;">Hello, ${salesPartnerEmail}!</h2>

    <p>
        Thank you for registering as a 현장통 2.0 Sales Partner.<br>
        Here is the URL to verify your identity before changing your password. Please click the link to confirm ownership of your email address.
    </p>

    <ul>
        <li><strong>ownership verification URL:</strong> <a href="${accessSiteURL}?temporaryToken=${temporaryToken}" target="_blank">${accessSiteHost}</a></li>
    </ul>

    <p>
       <strong>Clicking the link will send an email with a temporary password again. Please click the link!</strong><br>
    </p>

    <p>
        You can conveniently access essential services and information related to construction site
        safety and health management through our partner-exclusive portal.<br>
        Please make sure to keep your <strong>Referral Code</strong> and <strong>Access Website URL</strong> in mind.
    </p>

    <p>
        If you have any questions or need further assistance, feel free to contact us anytime.<br>
        - Email: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - Phone: ${contactPhone}
    </p>

</div>

<!-- 푸터 (선택사항) -->
<div style="background-color: #F2F2F2; padding: 16px; text-align: center; font-size: 12px; color: #666666;">
    © 2023 현장통2.0. All rights reserved.
</div>
</body>
</html>
`;
};
export const generateEmailTemplateForSendTemporaryPasswordToSalesManager = (
  params: GenerateSalesManagerResetTemporaryPasswordDto,
  accessSiteURL: string,
  contactPhone: string,
  contactEmailAddress: string,
) => {
  const plainParams = instanceToPlain(params);
  const { salesPartnerEmail, salesPartnerCompanyName, password } = plainParams;
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
</head>
<body>
<!-- 이메일 상단 헤더, 로고/슬로건 등-->
<div style="background-color: #E61F17; padding: 16px; text-align: center; color: #ffffff;">
    <h1 style="margin: 0; font-size: 24px;">
        현장통2.0 - 단 하나로,<br>
        건설현장 안전보건 관리체계 구축 가능!
    </h1>
</div>

<!-- 본문 내용 시작 -->
<div style="padding: 24px; font-family: Arial, sans-serif; line-height: 1.6; color: #333333;">

    <!-- 인사말 -->
    <h2 style="color: #E61F17; margin-top: 0;">안녕하세요, ${salesPartnerCompanyName}님!</h2>

    <!-- 주요 메시지 (한글) -->
    <p>
        현장통 2.0 세일즈파트너로 등록해주셔서 진심으로 감사드립니다. <br>
        아래는 고객사님을 위한 주요 정보를 안내드립니다:
    </p>

    <ul>
        <li><strong>파트너사 명:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>임시 비밀번호:</strong> ${password}</li>
        <li><strong>접속 사이트 주소:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        위 접속 사이트에 접속하신 후, 처음 로그인 시 <strong>비밀번호를 꼭 재설정</strong>해 주시기 바랍니다.
    </p>

    <p>
        궁금하신 사항이 있거나 추가 문의가 필요하시면 언제든지 아래 고객센터로 연락 부탁드립니다.<br>
        - 이메일: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - 전화: ${contactPhone}
    </p>

    <hr style="border: none; border-top: 1px solid #E61F17; margin: 24px 0;">

    <!-- 주요 메시지 (영어) -->
    <h2 style="color: #E61F17; margin-top: 0;">Hello, ${salesPartnerCompanyName}!</h2>

    <p>
        Thank you for registering as a 현장통 2.0 Sales Partner.<br>
        Here are the key details for your reference:
    </p>

    <ul>
        <li><strong>Partner Company Name:</strong> ${salesPartnerCompanyName}</li>
        <li><strong>Temporary password:</strong> ${password}</li>
        <li><strong>Access Website:</strong> <a href="${accessSiteURL}" target="_blank">${accessSiteURL}</a></li>
    </ul>

    <p>
        When you log in to the above website, please create a <strong>new password</strong> for security purposes.
    </p>

    <p>
        If you have any questions or need further assistance, feel free to contact us anytime.<br>
        - Email: <a href="mailto:${contactEmailAddress}">${contactEmailAddress}</a><br>
        - Phone: ${contactPhone}
    </p>

</div>

<!-- 푸터 (선택사항) -->
<div style="background-color: #F2F2F2; padding: 16px; text-align: center; font-size: 12px; color: #666666;">
    © 2023 현장통2.0. All rights reserved.
</div>
</body>
</html>
`;
};
