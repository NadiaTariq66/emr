import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { ShareDataService, SettingService } from 'src/app/shared';
import { ActivatedRoute, Router } from '@angular/router';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { ClaimAdjustments } from 'src/app/shared/models/PatientPayments/ClaimAdjustments';
import { PaymentDetails } from 'src/app/shared/models/PatientPayments/PaymentDetails';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import { Codes } from 'src/app/shared/models/PatientPayments/Codes';

@Component({
  selector: 'app-financial-summary',
  templateUrl: './financial-summary.component.html',
  styleUrls: ['./financial-summary.component.css']
})
export class FinancialSummaryComponent implements OnInit,OnDestroy {
  

  @Input('popupSettings') popupSettings:any = {
    view:'template'
  };
  cptCodesList =  [];
  paymentsList =  [];
  paymentMethodArray = [];
  ChargeProcedures : any = {};
  ChargePayments : any = {};
  modeParamSubscription;
  pid='';
  chargeId='';
  returnTo='';
  reason_code='';
  chargeOpenFrom='';
  record_id = '';
  paymentCollapsible : Array<any> = [true];
  WriteOffReasonCodes = ["1","2","3","45"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1","2","3"];
  OtherTrasnfersGroupCodes = ["CO","OA","PI","OTH"];
  btnQuickLinksStatus : boolean = true;

  constructor(   
    private shareData : ShareDataService,
    private route : ActivatedRoute,
    private billingService : BillingService,
    private router : Router,
    private toasterService : ToastrService,
    private settingService : SettingService,
    ) { }

   

  ngOnInit() {
    this.getPaymentMethodUtilities();

    if(this.popupSettings.view =='popup')
    {
      this.chargeId = this.popupSettings.chargeId;
      this.getCharge();
    }
    else
    {
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.chargeId = p.get('id');
        this.pid = p.get('pid');
        this.returnTo=p.get('returnTo');
        this.reason_code = p.get('reason_code');
        this.record_id = p.get('record_id');
        this.chargeOpenFrom=p.get('chargeOpenFrom');
        this.getCharge();
     });
    }
  }

  ngOnDestroy(): void {
    this.shareData.clearLocalData("payment-data-financial-summary");
    this.shareData.setData({ "financialSummary": null });
  }

  closeFinancialSummary(){

    var patient_payment_data = this.shareData.getLocalData("payment-data-financial-summary");
    if(patient_payment_data)
      this.shareData.setLocalData("current-patient-payment", { payment_id : patient_payment_data["payment_id"] });

    if(this.returnTo && this.pid)
       this.router.navigate(['/patient/'+ this.pid +'/billing/patient-payment'], { queryParams: { id: this.chargeId, returnTo: this.returnTo } });
    else {
      if(this.returnTo && this.reason_code)
      {
           this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeId, returnTo: this.returnTo,reason_code : this.reason_code, chargeOpenFrom: this.chargeOpenFrom  } });
      }else if(this.returnTo && this.record_id){
           this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeId, returnTo: this.returnTo,record_id : this.record_id,chargeOpenFrom: this.chargeOpenFrom  } });
      }
      else if(this.returnTo)
      {
           this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeId, returnTo: this.returnTo,chargeOpenFrom: this.chargeOpenFrom  } });
      }
      else
      {
        this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeId } });
      }
    }
  }
 

  getCharge(){
  
    // var data_ = this.shareData.getData();
    // if(data_ && data_["financialSummary"] )
    // {
    //   this.fillObject(data_["financialSummary"]);
    // }
    // else
    // {
      this.shareData.showHideLoader('show');
      var paramObj = {
        params : {
          id :  this.chargeId,
          is_payments_info_required : '1'
        }
      }
 
      this.billingService.getChargeListing(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.fillObject(response.data);

          }
          this.shareData.showHideLoader('hide');
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    // }
  }

  getPaymentDetails(payments){

    var paymentDetails = [];

    this.ChargeProcedures.forEach(element => {
      var paidRows = this.getCPTPaidRows(payments,element.id);
          paidRows.forEach(paidRow => {
           
            var pr45 = this.getCPTPaymentByCode(payments, element.id, Codes.CoInsurence_GC, Codes.WriteOff_RC, true);
             //CC-34555 add PR45 Row into other transfers Json to show and edit.
             if(pr45){
              var transfers = paidRow.other_transfers ? JSON.parse(paidRow.other_transfers) : [];
              if(transfers.filter(p=>p.group_code == Codes.CoInsurence_GC && p.reason_code == Codes.WriteOff_RC).length<=0){
                transfers.push(new ClaimAdjustments(pr45.id, pr45.group_code, pr45.reason_code, pr45.paid_amount_debit,false));
                paidRow.other_transfers = JSON.stringify(transfers);
              }
            }

            paymentDetails.push({
              cpt_code: element.cpt_code ? element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE : '',
              paid: paidRow.ledger_account_name != PaymentLedgers.PatientSlidingDiscount ? (paidRow.paid_amount_debit ? this.parse_float(paidRow.paid_amount_debit).toFixed(2) : 0.00 ) : 0.00,
              discount: paidRow.ledger_account_name == PaymentLedgers.PatientSlidingDiscount ? (paidRow.paid_amount_debit ? this.parse_float(paidRow.paid_amount_debit).toFixed(2) : 0.00 ) : 0.00,
              balance: paidRow.balance ? this.parse_float(paidRow.balance).toFixed(2) : 0.00,
              allowed: paidRow.allowed ? this.parse_float(paidRow.allowed).toFixed(2) : 0.00,
              // coinsurance: paidRow.co_insurance,
              // copay: paidRow.copay,
              // deductible: paidRow.deductables,
              transfers: this.getOtherTrasnfersObject(paidRow),
              writeOffs: this.getOtherWriteOffObject(paidRow,payments),
              comments: paidRow.comments,
              isCopay: paidRow.ledger_account_name == PaymentLedgers.Copay,
              isTotal:false,
              is_other_wo_adjustment:paidRow.is_other_wo_adjustment,
              is_denied:paidRow.is_denied,
              is_sliding_discount:paidRow.ledger_account_name == PaymentLedgers.PatientSlidingDiscount,
             });
          });
    });

    // Add Row of Total Amounts
      var total = {
        cpt_code: 'Total',
        paid: this.parse_float(paymentDetails.map(x=>x.paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        discount: this.parse_float(paymentDetails.map(x=>x.discount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        coinsurance: this.parse_float(paymentDetails.map(x=>x.coinsurance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        copay: this.parse_float(paymentDetails.map(x=>x.copay).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        deductible: this.parse_float(paymentDetails.map(x=>x.deductible).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        transfers: this.parse_float(paymentDetails.map(x=> this.sumOfOthers(x.transfers)).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        writeOffs: this.parse_float(paymentDetails.map(x=> this.sumOfOthers(x.writeOffs)).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        comments: '',
        balance:this.parse_float(paymentDetails.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        allowed: this.parse_float(paymentDetails.map(x=>x.allowed).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2),
        isTotal:true,
      };
      paymentDetails.push(total);
    return paymentDetails;
   
  }

  sumOfOthers(list)
  {
    return list.map(x=>x.amount).reduce((a, b) => this.parse_float(a) + this.parse_float(b), 0);
  }

  parse_float(a)
  {
    if(!isNaN(a))
       return parseFloat(a);
    else
       return 0;
  }

  getOtherTrasnfersObject(paidRow)
  {
    var transfer_rows = this.getOtherTrasnfers(paidRow);
    // var res="";
    // transfer_rows.forEach(element => {
    //   res += element.group_code + "-" + element.reason_code + " $ "+ element.amount + " \n";
    // });

    // return res;
    return transfer_rows;
  }

  getOtherWriteOffObject(paidRow,payments)
  {
    var writeoff = this.getCPTPaymentByCode(payments,paidRow.billing_charge_procedure_id,Codes.WriteOff_GC,Codes.WriteOff_RC,true);
    var writeOff_rows = this.getOtherWriteOffs(payments,paidRow.billing_charge_procedure_id);
    if(writeoff)
    {
      writeoff.paid_amount_debit = this.getAmount(writeoff.paid_amount_debit,writeoff.paid_amount_credit);
      var adjustment =new ClaimAdjustments('',Codes.WriteOff_GC,Codes.WriteOff_RC, writeoff.paid_amount_debit);
      adjustment['is_co45'] = true;
      writeOff_rows.push(adjustment);
    }
       

    // var res="";
    // writeOff_rows.forEach(element => {
    //   res += element.group_code + "-" + element.reason_code + " $"+ element.amount;
    // });

    // return res;
    return writeOff_rows;
  }

  private getOtherTrasnfers(paidRow)
  {
    var transfers :Array<ClaimAdjustments> = [];
    if(paidRow.co_insurance && (paidRow.is_denied ? this.parse_float(paidRow.co_insurance)>0 : true))
      transfers.push(new ClaimAdjustments('',Codes.CoInsurence_GC,Codes.CoInsurence_RC,paidRow.co_insurance));
    
    if(paidRow.copay && (paidRow.is_denied ? this.parse_float(paidRow.copay)>0 : true))
      transfers.push(new ClaimAdjustments('',Codes.Copay_GC,Codes.Copay_RC, paidRow.copay));

    if(paidRow.deductables && (paidRow.is_denied ? this.parse_float(paidRow.deductables)>0 : true))
      transfers.push(new ClaimAdjustments('',Codes.Deductible_GC,Codes.Deductible_RC, paidRow.deductables));


    if(paidRow.other_transfers)
    {
      var json = JSON.parse(paidRow.other_transfers);
      json.forEach(element => {
        var amount = element.amount;
        if(paidRow.is_denied && element.other_pr_amount)
           amount = element.other_pr_amount;

        var adjustment = new ClaimAdjustments('',element.group_code,element.reason_code,amount,element.IsNew, element.other_pr_amount, element.is_other_pr_adjustment);
        transfers.push(adjustment);
      });
    }

    transfers.forEach(element => {
      element.amount = this.parse_float(element.amount).toFixed(2)
    });
    return transfers;
  }

  private getOtherWriteOffs(payments,billing_charge_procedure_id)
  {
    var Items : Array<ClaimAdjustments> = [];
    payments.filter(element => {
        if(element.billing_charge_procedure_id == billing_charge_procedure_id
           && element.group_code && element.reason_code 
           && this.WriteOffGroupCodes.indexOf(element.group_code) == -1 
           && this.WriteOffReasonCodes.indexOf(element.reason_code) == -1 )
        {

          element.paid_amount_debit = this.getAmount(element.paid_amount_debit,element.paid_amount_credit);
          var amount = element.paid_amount_debit;
          if(element.is_denied && element.other_wo_amount)
           amount = element.other_wo_amount;

          var adjustment = new ClaimAdjustments(element.id,element.group_code,element.reason_code, this.parse_float(amount).toFixed(2) );
          adjustment.is_other_pr_adjustment = element.is_other_wo_adjustment
          Items.push(adjustment); 
        }
    });

    return Items;
  }
  

  fillObject(data){

    this.ChargeProcedures = data["BillingChargeProcedure"];
    this.ChargePayments  = data["BillingChargePayments"];

    this.ChargeProcedures.forEach(element => {

      this.cptCodesList.push({
        cpt_code: element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE,
        dos:element.dos_start,
        icd: element.diagnosis_pointer ? element.diagnosis_pointer.map(function(k){return k.icd10_code ? k.icd10_code : k.code ? k.code : ''}).join(", ") : '',
        charge_amount: parseFloat(element.charge_amount).toFixed(2),
        patient_balance: element.patient_balance ? parseFloat(element.patient_balance).toFixed(2) : '0.00',
        plan_balance: element.plan_balance ? parseFloat(element.plan_balance).toFixed(2) : '0.00',
        pseudo_code : element.pseudo_code?element.pseudo_code:''
      });

    });


    this.ChargePayments.forEach(element => {
    
      var payment_details = this.getPaymentDetails(element.BillingChargePaymentsDetails)
      this.paymentsList.push({
        id: element.id,
        payment_date: element.payment_date,
        payment_by: element.payment_by == '-1' ? 'Patient' : element.payment_by_name,
        method: this.getPaymentMethodTitle(element.payment_type_id),
        chequeno:element.check_number,
        interest_amount: element.interest_amount,
        user: element.created_by_name,
        transaction_date: element.created,
        cheque_date:element.check_date,
        card_number:element.card_number,
        card_expiry_date:element.card_expiry_date,
        is_card : this.getPaymentMethodTitle(element.payment_type_id).toLowerCase() == "credit card",
        payment_details:payment_details,
        isCopay: payment_details.filter(x=>x.isCopay==true).length > 0,
        comments: element.comments,
        cross_over: element.cross_over ? 'Yes' : 'No',
        claim_control_number: element.claim_control_number,
        is_era_posted: element.is_era_posted,
        sliding_scale_name : element.sliding_scale_name
      });
    });

    // to set Collapsibles value by default true.
    this.paymentsList.forEach(element => {
      this.paymentCollapsible.push(true);
    });
  }
  
  getPaymentMethodUtilities(){
    var paramObj = {params : {cache : true}};
    this.paymentMethodArray = [];
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        
        this.paymentMethodArray = Object.assign([],response.data);
        let i=0;
        let hideOptions = ['5'];
        while(i<this.paymentMethodArray.length){
          if(hideOptions.findIndex(ele=>ele == this.paymentMethodArray[i]['option_id'])>-1){
            this.paymentMethodArray.splice(i,1);
            i = 0;
          }else{
            i++;
          }
        }

      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getPaymentMethodTitle(selected_method)
  {
    var method = this.paymentMethodArray.find(x=>x.option_id == selected_method);
    method = method && method.title ? method.title :'';
    return method;
  }

  private getCPTPaymentByCode(payments,billing_charge_procedure_id,group_code,reason_code,IsRow=false)
  {
    var item = null;
    payments.forEach(p => {
        if(p.billing_charge_procedure_id == billing_charge_procedure_id &&
          p.group_code == group_code && p.reason_code == reason_code )
        {
          item = p;
          return;
        }
    });

    return IsRow ? item : item ? item.paid_amount_debit : "" ;
  }

  private getPayment(payment_id)
  {
    return this.ChargePayments.filter(p=> p.id == payment_id);
  }

  private getCPTPaidRows(payments,billing_charge_procedure_id) :Array<PaymentDetails>
  {
    var items = Array<PaymentDetails>();
    payments.forEach(p => {
      if(p.billing_charge_procedure_id == billing_charge_procedure_id &&
        (p.ledger_account_name == PaymentLedgers.InsurancePayment 
          || p.ledger_account_name == PaymentLedgers.PatientPayment 
          || p.ledger_account_name == PaymentLedgers.Copay 
          || p.ledger_account_name == PaymentLedgers.CopayVoid 
          || p.ledger_account_name == PaymentLedgers.CopayRefund
          || p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund 
          || p.ledger_account_name == PaymentLedgers.PatientPaymentRefund
          || p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount)
        )
      {

        p.paid_amount_debit = this.getAmount(p.paid_amount_debit,p.paid_amount_credit);
        items.push(p);
        return;
      }
    });
    return items;
  }
  
  getAmount(debit,credit){
    debit = Number(debit)>0 ? debit : 0;
    credit = Number(credit)>0 ? credit : 0;
    return parseFloat(debit) - parseFloat(credit);
  }

  
  // private getCodesOfOtherWriteOffs(payment_id,billing_charge_procedure_id)
  // {
  //   var codes = "";
  //   var list = this.getOtherWriteOffs(payment_id,billing_charge_procedure_id);
  //   list.forEach((element,index) => {
  //     codes +=  element.group_code+"-"+element.reason_code;
  //     if(index != (list.length-1))
  //       codes += " , ";
  //   });
  //   return codes;
  // }

  // private getCodesOfOtherTrasnfers(paidRow)
  // {
  //   var codes = "";
  //   var list = this.getOtherTrasnfers(paidRow);
  //   list.forEach((element,index) => {
  //     codes +=  element.group_code+"-"+element.reason_code;
  //     if(index != (list.length-1))
  //       codes += " , ";
  //   });
  //   return codes;
  // }
  
  
  
}
