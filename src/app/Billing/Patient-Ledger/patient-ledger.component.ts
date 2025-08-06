import { Component, OnInit, Input } from '@angular/core';
import { BillingService } from '../billing.service';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-patient-ledger',
  templateUrl: './patient-ledger.component.html',
  styleUrls: ['./patient-ledger.component.css']
})
export class PatientLedgerComponent implements OnInit {

  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }
  
  constructor(
    private billingService: BillingService,
    private toasterService : ToastrService,
    private shareData: ShareDataService,
    private settingService : SettingService,
    private modalService : NgbModal,
    ){}

  @Input('patient_id') patient_id = "";
  @Input('currentPatient') currentPatient = null;
  current_tab = 'ledger-accounts';
  Payments = [];
  DeductiblePayments = [];
  btnQuickLinksStatus = true;
  Title = "Accounts";
  currentPractice = '';
  collapsible : Array<any> = [false];
  popupSettings:any = {};
  financeChargesList = [];
  current_practice_id;
  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.Title = 'Accounts';
    this.current_tab = 'ledger-accounts';
  }

  getPatientCopayments(currPage=1){

    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
         pid : this.patient_id,
         page : this.pagination.page,
         start : '0',
         limit : this.pagination.limit,
         paid:1
      }
    };

    this.Payments = [];
    this.shareData.showHideLoader('show');
    this.billingService.getPatientLedger(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          this.pagination.collectionSize = response['meta']['total'];
          this.Payments = response.data;
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }

  getPatientAdvancePayments(currPage=1){
  
    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
         pid : this.patient_id,
         page : this.pagination.page,
         limit : this.pagination.limit,
         'use_latest': true
      }
    };

    this.Payments = [];
    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        
        if(response.data && response.data.length>0){
          this.pagination.collectionSize = response['meta']['total'];
          this.Payments = response.data;
          this.Payments.forEach(element => {
            element['amount'] = element['amount'] ? element['amount']  : element['amount_paid_debit']; 
          });
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }

  getPatientDeductiblePayments(currPage=1){

    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
         pid : this.patient_id,
         page : this.pagination.page,
         start : '0',
         limit : this.pagination.limit,
      }
    };

    this.DeductiblePayments = [];
    this.shareData.showHideLoader('show');
    this.settingService.getPatientDeductibleLedger(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data && response.data.length>0){
          this.pagination.collectionSize = response['meta']['total'];
          Object.assign(this.DeductiblePayments,  response.data);

          var last_plan_id = "";
          var plus=0;
          response.data.forEach((element,index) => {
             if(!last_plan_id)
                 last_plan_id = element.plan_id;

            if(last_plan_id != element.plan_id || index+1 == this.pagination.limit)
            {
              if(this.pushBalance(last_plan_id,index,plus))
                 plus++;

              if(index == response.data.length-1 && !(index+1 == this.pagination.limit))
              {
                  if(this.pushBalance(element.plan_id,index+1,plus))
                     plus++;
              }

            }

            last_plan_id = element.plan_id;
          });
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  getPatientFinanceCharges(currPage=1){
    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
         pid : this.patient_id,
         page : this.pagination.page,
         start : '0',
         limit : this.pagination.limit,
      }
    };

    this.financeChargesList = [];
    this.shareData.showHideLoader('show');
    this.billingService.getFinancialChargeList(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      this.pagination.collectionSize = response['meta']['total'];
      if(response.code == 0){
        this.financeChargesList = response['data'];
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    })
  }

  pushBalance(last_plan_id,index,plus){
    var is_added =false;
    var plan_rows = this.DeductiblePayments.filter(p=>p.plan_id == last_plan_id);
    if(plan_rows && plan_rows.length>0){
      var paid_amount_sum  = plan_rows.reduce((sum, current) => sum + parseFloat(current.paid_amount), 0);
      var balance = parseFloat(plan_rows[0].insurance_deductible) - parseFloat(paid_amount_sum);
      if(index+1 == this.pagination.limit)
          this.DeductiblePayments.splice(index+1, 0, { balance : balance,plan_id:last_plan_id  });
      else
          this.DeductiblePayments.splice(index+plus, 0, { balance : balance,plan_id:last_plan_id });
      
      is_added = true;
    }

    return is_added;
}
  openTab(screen)
  {
    this.current_tab = screen;
    if(screen == 'copay')
    {
      this.getPatientCopayments();
    }
    else if(screen == 'advance')
    {
      this.getPatientAdvancePayments();
    }
    else if(screen == 'deductible')
    {
      this.getPatientDeductiblePayments();
    }else if(screen == 'finance_charges')
    {
      this.getPatientFinanceCharges();
    }

    this.setTitle();
  }

  onPageChange(pageNo){

    if(this.current_tab == 'copay')
    {
      this.getPatientCopayments(pageNo);
    }
    else if(this.current_tab == 'advance')
    {
      this.getPatientAdvancePayments(pageNo);
    }
    else if(this.current_tab == 'deductible')
    {
      this.getPatientDeductiblePayments(pageNo);
    }else if(this.current_tab == 'finance_charges'){
      this.getPatientFinanceCharges(pageNo);
    }
    this.setTitle();
  }

  setTitle(){
    if(this.current_tab == 'copay')
    {
      this.Title = "Copayments";
    }
    else if(this.current_tab == 'advance')
    {
      this.Title = this.current_practice_id=='165'?'Patient Payments':'Advance Payments';
    }
    else if(this.current_tab == 'deductible')
    {
      this.Title = "Deductibles";
    }else if(this.current_tab == 'ledger-accounts'){
      this.Title = 'Accounts';
    } else if(this.current_tab == 'finance_charges'){
      this.Title = "Finance Charges";
    }
  }

  openPrintPopup(popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }

  openViewComments(popupRef,comments) {
    this.popupSettings.Title = 'Comments';
    this.popupSettings.EDIString = comments;
    this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
  }
  /***********************************************************************
                      LINK FINANACE CHARGES
   ***********************************************************************/
  financeChargeProcedures = [];
  selectedFinancialCharge = null;
  fcCollapsible : Array<any> = [false];
  modelRef;
  linkFinanceCharge(fc,popupRef,currPage = 1){
    this.selectedFinancialCharge = fc;
    this.financePagination.page = currPage;
    this.financePagination.currentPage = currPage;
    let paramObj = {
      params : {
        pid : fc.pid,
        priority : 'PA',
        min_patient_balance : fc.amount?fc.amount : 0.01,
        response : 'detailed',
        page : this.financePagination.page,
        start : '0',
        limit : this.financePagination.limit,
      }
    }
    
   
    this.shareData.showHideLoader('show');
    this.financeChargeProcedures = [];
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
      let response = res['response'];
      this.financePagination.collectionSize = response['meta']['count'];
      if(response.code == 0){
        this.financeChargeProcedures = response['data'];
        this.fcCollapsible = [false];
        this.selectedLinkedCPT = null;
        if(popupRef){
          this.modelRef = this.modalService.open(popupRef,{size:'lg'});
        }
      }else{
        this.toasterService.error(response.msg);
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
   /*******************************************
        Sorting Implementation
   ******************************************/
        path: string[] = [];
        order : Array<any> =[]; //Asc on first click
        sortTable(prop: string,currOrder) {
          this.order = [];
          if(currOrder){
            this.order[prop] = currOrder;
      
          }else{
            this.order[prop] = -1;
          }
          this.path = prop.split('.')
          this.order[prop] = this.order[prop] * (-1); // change order
          return false; // do not reload
        }
    /*******************************************/
    selectedLinkedCPT = null;
    onChangeLinkCpt(cptCode,evt){
      console.log(cptCode);
      if(evt && evt.target.checked){
        this.selectedLinkedCPT = cptCode;
      }else{
        this.selectedLinkedCPT = null;
      }
    }
    financePagination:any = {
      page:1,
      limit:pagination_setting.limit,
      maxSize:pagination_setting.maxSize,
      rotate : pagination_setting.rotate,
      ellipses : pagination_setting.ellipses,
      boundaryLinks : pagination_setting.boundaryLinks,
      currentPage:1,
      collectionSize:0
    }
    onFinancePageChange(pageNo){
      this.financePagination.currentPage = pageNo;
      this.financePagination.page = pageNo;
      this.linkFinanceCharge(this.selectedFinancialCharge,null,pageNo)
    }
    updateFinanceCharge(){
      if(this.selectedLinkedCPT && this.selectedFinancialCharge){
        let paramObj = {params : {short_name: 'Finance charges'}};
        this.settingService.getLedgerAccountListing(paramObj).subscribe(res=>{
          let response = res['response'];
          if(response.code == 0 && response.data && response.data.length>0){
            let paramObj = {
              id:"",
              pid: this.selectedFinancialCharge['pid'],
              appointment_id:"",
              encounter_id:"",
              billing_charge_id: this.selectedLinkedCPT['billing_charge_id'],
              payment_date: this.shareData.getToday('Y-M-D'),
              created:this.shareData.getToday('Y-M-D'),
              payment_type_id : "7" ,
              method : "Allocate from Advance",
              practice_id: this.selectedFinancialCharge['practice_id'],
             "cross_over":false,
             "payment_by":"-1",
             "next_responsibility_id":-1,
             "claim_control_number":"",
             "interest_amount":"",
             "billing_claim_id":null,
             "era_claim_id":null,
             "comments":"",
             "bank":"",
             "check_number":"",
             "batch_number":"",
             "payment_batch_id":"",
             "check_amount":"",
             "batch_paid_amount":"",
             "check_date":"",
             "card_number":"",
             "card_type_id":"",
             "card_type":null,
             "card_expiry_date":"",
             "is_active":true,
             "responsible_party":"PA",
             "payment_by_plan_id":"-1",
             "charge_responsible_party":"PA",
             "next_responsibility":"patient",
             "next_responsible_type":"PA",
             'is_sc_payment_created_removed' : true,
             "payment_detail":[
                {
                   "id":null,
                    billing_charge_procedure_id: this.selectedLinkedCPT['id'],
                    patient_advance_payment_id: this.selectedFinancialCharge.patient_advance_payment_id,
                    paid_amount_debit:this.selectedFinancialCharge['amount'],
                    created:this.shareData.getToday('Y-M-D'),
                    ledger_account_id:response.data[0]['id'],
                    ledger_account_name:"Finance Charges",
                   "copay_and_advance_id":"",
                   "appointment_id":"",
                   "charge_id":"",
                   "patient_payment_id":"",
                   "next_responsibility_id":-1,
                   "allowed":"",
                   "co_insurance":"",
                   "copay":"",
                   "deductables":"",
                   "comments":"",
                   "payment_type":"patient_payment",
                   "paid_amount_credit":"",
                   "other_transfers":"",
                   "remit_code_id":"",
                   "is_active":true,
                   "group_code":"",
                   "reason_code":"",
                   "patient_balance":"",
                   "plan_balance":"",
                   "next_responsible_party":"PA",
                   "is_denied":false,
                   "other_wo_amount":"",
                   "other_pr_amount":"",
                   "transaction_type":"",
                   "is_other_wo_adjustment":false,
                   "is_reversal":false,
                   "is_era_posted":false
                }
             ]
          }
          this.shareData.showHideLoader('show');
          this.settingService.savePatientPayments(paramObj).subscribe(res => {
            var response = res['response'];
            this.shareData.showHideLoader('hide');
            if (response.code == 0) {
              if(response.data){
                let updatePaymentObj = {
                  id : this.selectedFinancialCharge['id'],
                  billing_charge_id: this.selectedLinkedCPT['billing_charge_id'],
                  billing_charge_procedure_id: this.selectedLinkedCPT['id'],
                  patient_payment_id : response.data
                }
                this.shareData.showHideLoader('show');
                this.billingService.updateFinanceCharge(updatePaymentObj).subscribe(res=>{
                  let response = res['response'];
                  this.shareData.showHideLoader('hide');
                  if(response.code == 0){
                    if(this.modelRef){
                      this.toasterService.success("Finance Charge update successfully.");
                      this.getPatientFinanceCharges(this.pagination.page);
                      this.modelRef.close();
                    }
                  }else{
                    this.toasterService.error(response.msg);
                  }
                },err=>{
                  this.shareData.showHideLoader('hide');
                  this.toasterService.error(err.message);
                });
              }
            }else{
              this.toasterService.error(response.msg);
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });
          }else{
            this.toasterService.error("Ledger account id is required.");
          }

        },err=>{
          this.toasterService.error(err.message);
        });
      }else{
        this.toasterService.error("Please select atleast one procedure code.");
      }
      
      
    }
    /*********************************************************************/
}
