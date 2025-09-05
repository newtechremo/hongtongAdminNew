import { GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse } from '../responses/get-toss-billing-key-with-customer-or-auth-key-success.response';
import { GetTossBillingKeyWithCustomerKeyBodyDto } from '../dto/get-toss-billing-key-with-customer-key.dto';
import { GetTossBillingKeyWithAuthKeyBodyDto } from '../dto/get-toss-billing-key-with-auth-key.dto';
import {
  AcceptCardAutoBillingBodyDto,
  AcceptCardAutoBillingParamDto,
} from '../dto/accept-card-auto-billing.dto';
import { AcceptTossCardAutoBillingResponse } from '../responses/accept-toss-card-auto-billing.response';

export interface ITossClientGetBillingKeyWithCustomerKeyMethod {
  (
    bodyData: GetTossBillingKeyWithCustomerKeyBodyDto,
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>;
}
export interface ITossClientGetBillingKeyWithAuthKeyMethod {
  (
    bodyData: GetTossBillingKeyWithAuthKeyBodyDto,
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>;
}
export interface ITossClientAcceptCardAutoBillingMethod {
  (
    pathData: AcceptCardAutoBillingParamDto,
    bodyData: AcceptCardAutoBillingBodyDto,
  ): Promise<AcceptTossCardAutoBillingResponse>;
}
export interface ITossClientMethodInterface {
  getBillingKeyWithCustomerKey: ITossClientGetBillingKeyWithCustomerKeyMethod;
  getBillingKeyWithAuthKey: ITossClientGetBillingKeyWithAuthKeyMethod;
  acceptCardAutoBilling: ITossClientAcceptCardAutoBillingMethod;
}
