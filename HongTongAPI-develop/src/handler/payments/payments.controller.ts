import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { generateUUID } from '../../utils/UUIDUtils';
import { TossCardDto, TossCardPromotionDto } from './dto/toss-card.dto';
import { TossPaymentDto } from './dto/toss-payment.dto';
import { TossBillingDto } from './dto/toss-billing.dto';
import { TossCashReceiptDto } from './dto/toss-cash-receipt.dto';
import { TossSettlementDto } from './dto/toss-settlement.dto';
import { TossTransactionDto } from './dto/toss-transaction.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import {
  RequestBillingKeyParamsDto,
  RequestBillingKeyQueryDto,
} from './dto/request-billing-key.dto';
import { RequestParam } from '../../decorators/RequestParam';
import { GetTossBillingKeyWithAuthKeyBodyDto } from '../../toss-client/dto/get-toss-billing-key-with-auth-key.dto';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/payments'])
@Controller({ version: '1', path: RESOURCE_ENUM['/payments'] })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('confirm')
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }
  @Post('test/orderId')
  createTestOrderId() {
    return { orderId: generateUUID() };
  }
  @Get('test/request-billing-auth/:responseStatus')
  async requestTestBillingKey(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: RequestBillingKeyQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: RequestBillingKeyParamsDto,
  ) {
    const { customerKey, authKey } = query;
    const { responseStatus } = params;
    console.log(customerKey);
    console.log(authKey);
    console.log(responseStatus);
    const dto = new GetTossBillingKeyWithAuthKeyBodyDto();
    dto.authKey = authKey;
    dto.customerKey = customerKey;
    /**
     * Validation
     */
    console.log(dto);
    const data = await this.paymentsService.requestBillingKey(dto);
    console.log(data);
    return { orderId: generateUUID(), data };
  }
  @Get('request-billing-auth/:responseStatus')
  async requestBillingKey(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: RequestBillingKeyQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: RequestBillingKeyParamsDto,
  ) {
    const { customerKey, authKey } = query;
    const { responseStatus } = params;
    console.log(customerKey);
    console.log(authKey);
    console.log(responseStatus);
    const dto = new GetTossBillingKeyWithAuthKeyBodyDto();
    dto.authKey = authKey;
    dto.customerKey = customerKey;
    /**
     * Validation
     */
    console.log(dto);
    const data = await this.paymentsService.requestBillingKey(dto);
    console.log(data);
    return { orderId: generateUUID(), data };
  }
  @Post('test/card-docs')
  createForCardDocsTest(@Body() createPaymentDto: TossCardDto) {
    return { orderId: generateUUID() };
  }
  @Post('test/payment-docs')
  createForPaymentDocsTest(@Body() createPaymentDto: TossPaymentDto) {
    return { orderId: generateUUID() };
  }
  @Post('test/promotion-card-docs')
  createForTossCardPromotionDocsTest(
    @Body() createPaymentDto: TossCardPromotionDto,
  ) {
    return { orderId: generateUUID() };
  }
  @Post('test/billing-docs')
  createForTossBillingDocsTest(@Body() createPaymentDto: TossBillingDto) {
    return { orderId: generateUUID() };
  }
  @Post('test/cash-receipt-docs')
  createForTossCashReceiptDocsTest(
    @Body() createPaymentDto: TossCashReceiptDto,
  ) {
    return { orderId: generateUUID() };
  }
  @Post('test/settlement-docs')
  createForTossSettlementDocsTest(@Body() createPaymentDto: TossSettlementDto) {
    return { orderId: generateUUID() };
  }
  @Post('test/transaction-docs')
  createForTossTransactionDocsTest(
    @Body() createPaymentDto: TossTransactionDto,
  ) {
    return { orderId: generateUUID() };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentsService.update(+id, updatePaymentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentsService.remove(+id);
  }
}
