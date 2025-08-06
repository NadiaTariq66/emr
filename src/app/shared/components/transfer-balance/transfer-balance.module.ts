import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransferBalanceComponent } from './transfer-balance.component';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from "@ng-select/ng-select";
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; 
import { NgxMaskModule } from 'ngx-mask';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectModule,
    HttpClientModule,
    FormsModule,
    NgxMaskModule.forRoot()
  ],
  declarations: [TransferBalanceComponent],
  exports:[
    TransferBalanceComponent
  ]
})
export class TransferBalanceModule { }
