import {
  Logger,
  MiddlewareConsumer,
  Module,
  RequestMethod,
} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { LoggerMiddleware } from '../middleware/LoggerMiddleware';
import { StatusMiddleware } from '../middleware/StatusMiddleware';
import { StatusService } from './status/status.service';
import { AppDefaultController } from './app.default.controller';
import { RedisModule } from '../redis/redis.module';
import { redisProviders } from '../redis/redis.provider';
import { AuthTemporaryAuthorizationCodeModule } from './auth-temporary-authorization-code/auth-temporary-authorization-code.module';
import { ContractorAttendanceCountsModule } from './contractor-attendance-counts/contractor-attendance-counts.module';
import { ContractorAttendancesModule } from './contractor-attendances/contractor-attendances.module';
import { ContractorAttendanceInfosModule } from './contractor-attendance-infos/contractor-attendance-infos.module';
import { ContractorPermissionProfilesModule } from './contractor-permission-profiles/contractor-permission-profiles.module';
import { ContractorPermissionsModule } from './contractor-permissions/contractor-permissions.module';
import { ContractorsModule } from './contractors/contractors.module';
import { JobTitleModule } from './job-titles/job-titles.module';
import { PartnerCompaniesModule } from './partner-companies/partner-companies.module';
import { PartnerCompanyAttendanceCountsModule } from './partner-company-attendance-counts/partner-company-attendance-counts.module';
import { PartnerCompanyAttendancesModule } from './partner-company-attendances/partner-company-attendances.module';
import { PartnerCompanyAttendanceInfosModule } from './partner-company-attendance-infos/partner-company-attendance-infos.module';
import { PartnerCompanyPermissionProfilesModule } from './partner-company-permission-profiles/partner-company-permission-profiles.module';
import { PartnerCompanyPermissionsModule } from './partner-company-permissions/partner-company-permissions.module';
import { PaymentsModule } from './payments/payments.module';
import { ProfilesModule } from './profiles/profiles.module';
import { SubscribePlansModule } from './subscribe-plans/subscribe-plans.module';
import { TeamAttendanceCountsModule } from './team-attendance-counts/team-attendance-counts.module';
import { TeamAttendancesModule } from './team-attendances/team-attendances.module';
import { TeamPermissionProfilesModule } from './team-permission-profiles/team-permission-profiles.module';
import { TeamPermissionsModule } from './team-permissions/team-permissions.module';
import { TeamsModule } from './teams/teams.module';
import { TongPlaceAttendanceCountsModule } from './tong-place-attendance-counts/tong-place-attendance-counts.module';
import { TongPlaceAttendancesModule } from './tong-place-attendances/tong-place-attendances.module';
import { TongPlaceAttendanceInfosModule } from './tong-place-attendance-infos/tong-place-attendance-infos.module';
import { TongPlacePermissionProfilesModule } from './tong-place-permission-profiles/tong-place-permission-profiles.module';
import { TongPlacePermissionsModule } from './tong-place-permissions/tong-place-permissions.module';
import { TongPlacesModule } from './tong-places/tong-places.module';
import { UsersModule } from './users/users.module';
import { ConsortiumsModule } from './consortiums/consortiums.module';
import { QuotaTemplatesModule } from './quota-templates/quota-templates.module';
import { TongPlaceJobTitlesModule } from './tong-place-job-titles/tong-place-job-titles.module';
import { ContractorJobTitlesModule } from './contractor-job-titles/contractor-job-titles.module';
import { AtomicQuotaModule } from './atomic-quota/atomic-quota.module';
import { SubscribePlanAtomicQuotaModule } from './subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.module';
import { ServiceQuotaModule } from './service-quota/service-quota.module';
import { OrganizationQuotaModule } from './organization-quota/organization-quota.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';
import { ScheduleQueueModule } from './scehdule-queue/schedule-queue.module';
import { PartnerCompanyJoinToTongPlaceModule } from './partner-company-join-to-tong-place/partner-company-join-to-tong-place.module';
import { ContractorTeamsModule } from './contractor-teams/contractor-teams.module';
import { TongPlaceTeamsModule } from './tong-place-teams/tong-place-teams.module';
import { PartnerCompanyTeamsModule } from './partner-company-teams/partner-company-teams.module';
import { ApprovalItemsModule } from './approval-items/approval-items.module';
import { ApprovalLinesModule } from './approval-lines/approval-lines.module';
import * as process from 'process';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { DocumentsModule } from './documents/documents.module';
import { FilesModule } from './files/files.module';
import { DatabaseModule } from '../database/database.module';
import { AttendanceAccidentsModule } from './attendance-accidents/attendance-accidents.module';
import { AttendanceCountsModule } from './attendance-counts/attendance-counts.module';
import { SafetyEducationsModule } from './safety-educations/safety-educations.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { FileShareTongPlacePermissionProfilesModule } from './file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.module';
import { FileShareContractorPermissionProfilesModule } from './file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.module';
import { FileSharePartnerCompanyPermissionProfilesModule } from './file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.module';
import { AgreementsModule } from './agreements/agreements.module';
import { EmployeeFeedbackModule } from './employee-feedback/employee-feedback.module';
import { EmergencySirensModule } from './emergency-sirens/emergency-sirens.module';
import { ConsentLinksModule } from './consent-links/consent-links.module';
import { CreateTongPlacesTransactionModule } from './create-tong-places-transaction/create-tong-places-transaction.module';
import { StatusModule } from './status/status.module';
import { NationalHolidaysModule } from './national-holidays/national-holidays.module';
import { AdminsModule } from './admins/admins.module';
import { RemoThrottlerModule } from './throttlers/remo-throttler.module';
import { MessageGateWayModule } from './message-gate-way/message-gate-way.module';
import { AwsModule } from '../aws/aws.module';
import { ReferralCodesModule } from './referral-codes/referral-codes.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from './http.module';
import { GlobalConfigModule } from './config.module';
import { AdminProfilesModule } from './admin-profiles/admin-profiles.module';
import { TongPlaceApproveModule } from './tong-place-approve/tong-place-approve.module';

@Module({
  imports: [
    GlobalConfigModule,
    GlobalHttpModule,
    RemoThrottlerModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'client'),
    }),
    DatabaseModule,
    MongodbModule.forRootAsync([join(__dirname, '**', '*.schema{.ts,.js}')], {
      autoIndex: true,
      autoCreate: true,
      authSource: 'admin',
      connectTimeoutMS: 1000 * 10,
      socketTimeoutMS: 1000 * 10,
      minPoolSize: 10,
      maxPoolSize: 20,
    }),
    MongoProvidersModule,
    RedisModule,
    AwsModule,
    ScheduleQueueModule.register(),
    RemoLoggerModule.register(new Logger(AppModule.name)),
    MessageGateWayModule,
    AuthTemporaryAuthorizationCodeModule,
    UsersModule,
    ProfilesModule,
    ContractorsModule,
    PartnerCompaniesModule,
    TeamsModule,
    TongPlacesModule,
    ContractorPermissionsModule,
    PartnerCompanyPermissionsModule,
    TeamPermissionsModule,
    TongPlacePermissionsModule,
    ContractorAttendancesModule,
    PartnerCompanyAttendancesModule,
    TeamAttendancesModule,
    TongPlaceAttendancesModule,
    ContractorPermissionProfilesModule,
    PartnerCompanyPermissionProfilesModule,
    TeamPermissionProfilesModule,
    TongPlacePermissionProfilesModule,
    ContractorAttendanceCountsModule,
    PartnerCompanyAttendanceCountsModule,
    TeamAttendanceCountsModule,
    TongPlaceAttendanceCountsModule,
    PaymentsModule,
    SubscribePlansModule,
    JobTitleModule,
    ContractorAttendanceInfosModule,
    PartnerCompanyAttendanceInfosModule,
    TongPlaceAttendanceInfosModule,
    ConsortiumsModule,
    QuotaTemplatesModule,
    TongPlaceJobTitlesModule,
    ContractorJobTitlesModule,
    AtomicQuotaModule,
    SubscribePlanAtomicQuotaModule,
    ServiceQuotaModule,
    OrganizationQuotaModule,
    PaymentMethodModule,
    PartnerCompanyJoinToTongPlaceModule,
    ContractorTeamsModule,
    TongPlaceTeamsModule,
    PartnerCompanyTeamsModule,
    ApprovalItemsModule,
    ApprovalLinesModule,
    DocumentsModule,
    FilesModule,
    AttendanceAccidentsModule,
    AttendanceCountsModule,
    SafetyEducationsModule,
    AnnouncementsModule,
    FileShareTongPlacePermissionProfilesModule,
    FileShareContractorPermissionProfilesModule,
    FileSharePartnerCompanyPermissionProfilesModule,
    AgreementsModule,
    EmployeeFeedbackModule,
    EmergencySirensModule,
    ConsentLinksModule,
    CreateTongPlacesTransactionModule,
    StatusModule,
    NationalHolidaysModule,
    AdminsModule,
    ReferralCodesModule,
    AdminProfilesModule,
    TongPlaceApproveModule,
    /**
     * @author KimJiWoon
     * @TODO 2024-08-28 GPT4-o-mini 사용할지 클로드 소넷 사용할지 AI 팀 미결정으로 작업 중단.
     * 결정 되면 작업 다시 하도록 한다.
     */
    // TranslateModule,
  ],
  controllers: [AppController, AppDefaultController],
  providers: [...redisProviders, StatusService, AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer): any {
    consumer
      .apply(LoggerMiddleware, StatusMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
