import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-ledger-print',
  templateUrl: './ledger-print.component.html',
  styleUrls: ['./ledger-print.component.css']
})
export class LedgerPrintComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  @Input('ledger_type') ledger_type = "";
  @Input('ledger_status') billing_charge_status:any;
  @Input('payment_list') patientPaymentsList:any[];
  @ViewChild('btnPrint') btnPrint :ElementRef;
  paymentCollapsible : Array<any> = [false];

  DeductiblePayments = [];
  Payments = [];
  Title = "";
  ledgerAccountsList = [];;
  current_practice_id;
  constructor(
    private shareData: ShareDataService,
    private billingService: BillingService,
    private toasterService : ToastrService,
    private settingService : SettingService,
  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    if(this.ledger_type == 'advance')
       this.getPatientAdvancePayments();
    else if(this.ledger_type == 'copay')
       this.getPatientCopayments();
    else if(this.ledger_type == 'deductible')
      this.getPatientDeductiblePayments();
    else if(this.ledger_type == 'ledger-accounts' && this.billing_charge_status!='paid')
      this.getPatientLedgerAccounts();
      else if(this.ledger_type == 'ledger-accounts' && this.billing_charge_status=='paid')
      this.getPaymentlist();
    else if(this.ledger_type == 'finance_charges')
      this.getPatientFinanceCharges();

    this.setTitle();
  }

 getPaymentlist(){
   for(var i=0;i<this.patientPaymentsList.length;i++){
     this.paymentCollapsible[i]=true;
   }
  var $this = this;
  setTimeout(function(){
    $this.btnPrint.nativeElement.click();  
  },500);
 }
  setTitle(){
    if(this.ledger_type == 'copay')
    {
      this.Title = "Copayments";
    }
    else if(this.ledger_type == 'advance')
    {
      this.Title = this.current_practice_id=='165'?'Patient Payments':'Advance Payments';
    }
    else if(this.ledger_type == 'ledger-accounts')
    {
      this.Title = "Accounts";
    }
  }

  getPatientCopayments(){

    var paramObj = {
      params : {
         pid : this.patient_id,
         limit:100000
      }
    };

    this.shareData.showHideLoader('show');
    this.billingService.getPatientLedger(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          this.Payments = response.data;
          var $this = this;
          setTimeout(function(){
            $this.btnPrint.nativeElement.click();  
          },500);
          
        }
        else{
          this.Payments = [];
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }

  getPatientAdvancePayments(){
  
    var paramObj = {
      params : {
         pid : this.patient_id,
         limit:100000,
         'use_latest': true
      }
    };

    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          this.Payments = response.data;
          this.Payments.forEach(element => {
            element['amount'] = element['amount'] ? element['amount']  : element['amount_paid_debit']; 
          });
          var $this = this;
          setTimeout(function(){
            $this.btnPrint.nativeElement.click();  
          },500);
        }
        else{
          this.Payments = [];
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  
  getPatientDeductiblePayments(){

    var paramObj = {
      params : {
         pid : this.patient_id,
         limit : 100000,
      }
    };

    this.DeductiblePayments = [];
    this.shareData.showHideLoader('show');
    this.settingService.getPatientDeductibleLedger(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          Object.assign(this.DeductiblePayments,  response.data);

          var last_plan_id = "";
          var plus=0;
          response.data.forEach((element,index) => {
             if(!last_plan_id)
                 last_plan_id = element.plan_id;

            if(last_plan_id != element.plan_id)
            {
              if(this.pushBalance(last_plan_id,index,plus))
                 plus++;

              if(index == response.data.length-1)
              {
                  if(this.pushBalance(element.plan_id,index+1,plus))
                     plus++;
              }
            }

            last_plan_id = element.plan_id;
          });
        }

        var $this = this;
        setTimeout(function(){
          $this.btnPrint.nativeElement.click();  
        },500);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  getPatientLedgerAccounts(){

    var paramObj = {
      params : {
         pid : this.patient_id,
         limit:100000
      }
    }
    if(this.billing_charge_status == 'new'){
      paramObj.params['billing_charge_status'] = '6';
    }else if(this.billing_charge_status == 'billed'){
      paramObj.params['billing_charge_status'] = '1,2,3,4,25';
    }else if(this.billing_charge_status == 'submitted'){
      paramObj.params['billing_charge_status'] = '10,11,12,19,20,21,27,28';
    }else if(this.billing_charge_status == 'rejected'){
      paramObj.params['billing_charge_status'] = '7,8,9,26';
    }else if(this.billing_charge_status == 'denied'){
      paramObj.params['billing_charge_status'] = '17,30';
    }else if(this.billing_charge_status == 'all'){
      paramObj.params['billing_charge_status'] = '';
    }

    this.shareData.showHideLoader('show');
    this.billingService.getPatientLedgerAccounts(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          this.ledgerAccountsList = response.data;
          var $this = this;
          setTimeout(function(){
            $this.btnPrint.nativeElement.click();  
          },500);
          
        }
        else{
          this.ledgerAccountsList = [];
        }
      }
      else{
        this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  pushBalance(last_plan_id,index,plus){
    var is_added =false;
    var plan_rows = this.DeductiblePayments.filter(p=>p.plan_id == last_plan_id);
    if(plan_rows && plan_rows.length>0){
      var paid_amount_sum  = plan_rows.reduce((sum, current) => sum + parseFloat(current.paid_amount), 0);
      var balance = parseFloat(plan_rows[0].insurance_deductible) - parseFloat(paid_amount_sum);
      this.DeductiblePayments.splice(index+plus, 0, { balance : balance,plan_id:last_plan_id });
      
      is_added = true;
    }

    return is_added;
}
financeChargesList = [];
getPatientFinanceCharges(){
  var paramObj = {
    params : {
       pid : this.patient_id,
       limit:100000,
    }
  };

  this.financeChargesList = [];
  this.shareData.showHideLoader('show');
  this.billingService.getFinancialChargeList(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    let response = res['response'];
    if(response.code == 0){
      this.financeChargesList = response['data'];
      var $this = this;
      setTimeout(function(){
        $this.btnPrint.nativeElement.click();  
      },500);
    }else{
      this.toasterService.error(response.msg);
    }
  },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
  })
}

get IS_DESTINY_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='1242')){
      return true;
    }else{
      return false;
    }
  }


}
