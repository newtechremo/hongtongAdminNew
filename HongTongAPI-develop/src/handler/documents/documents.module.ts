import { Logger, Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { documentsProviders } from '../../group-providers/documents.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { DocumentsContractorsController } from './documents-contractors.controller';
import { DocumentsPartnerCompaniesController } from './documents-partner-companies.controller';
import { DocumentsTongPlacesController } from './documents-tong-places.controller';

@Module({
  controllers: [
    DocumentsController,
    DocumentsContractorsController,
    DocumentsPartnerCompaniesController,
    DocumentsTongPlacesController,
  ],
  providers: documentsProviders,
  imports: [RemoLoggerModule.register(new Logger(DocumentsModule.name))],
})
export class DocumentsModule {}
