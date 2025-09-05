import { agreementTemplateKRProvider } from '../handler/agreements/agreement-template.provider';
import { AgreementsService } from '../handler/agreements/agreements.service';

export const agreementsProviders = [
  AgreementsService,
  ...agreementTemplateKRProvider,
];
