
import { Module } from '@nestjs/common';
import { QuickBooksAdapter } from './quickbooks.adapter';
import { XeroAdapter } from './xero.adapter';
import { ZohoAdapter } from './zoho.adapter';
import { SapAdapter } from './sap.adapter';

@Module({
  providers:[QuickBooksAdapter,XeroAdapter,ZohoAdapter,SapAdapter],
  exports:[QuickBooksAdapter,XeroAdapter,ZohoAdapter,SapAdapter]
})
export class AdaptersModule {}
