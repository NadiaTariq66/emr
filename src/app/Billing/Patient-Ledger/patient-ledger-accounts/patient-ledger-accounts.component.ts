import { Component, OnInit, Input, ViewChild, TemplateRef } from '@angular/core';
import { PatientService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { environment, pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { Demographics } from 'src/app/shared/models/demographics';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';

@Component({
  selector: 'app-patient-ledger-accounts',
  templateUrl: './patient-ledger-accounts.component.html',
  styleUrls: ['./patient-ledger-accounts.component.css']
})
export class PatientLedgerAccountsComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  billing_charge_status = 'all';
  insurance_plan_id:string = '';
  paymentCollapsible : Array<any> = [false];
  listSettingFlag : boolean = false;
  WriteOffReasonCodes = ["1","2","3"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1","2","3"];
  OtherTrasnfersGroupCodes = ["CO","OA","PI","OTH"];
  current_practice_id = localStorage.getItem('current_practice_id');
  pagination:any = {
    page:1,
    limit:100000,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }

  eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '',
    is_denied : '',
  };
  
  ledgerAccountsList = [];
  btnQuickLinksStatus = true;
  aging_data = {
    patient : {
      'paid_amount' : 0,
      'to_be_billed' : 0,
      '30' : 0,
      '60' : 0,
      '90' : 0,
      '90+': 0,
      total: 0
    },
    primary : {
      'paid_amount' : 0,
      'to_be_billed' : 0,
      '30' : 0,
      '60' : 0,
      '90' : 0,
      '90+': 0,
      total: 0
    },
    secondary : {
      'paid_amount' : 0,
      'to_be_billed' : 0,
      '30' : 0,
      '60' : 0,
      '90' : 0,
      '90+': 0,
      total: 0
    },
    other : {
      'paid_amount' : 0,
      'to_be_billed' : 0,
      '30' : 0,
      '60' : 0,
      '90' : 0,
      '90+': 0,
      total: 0
    }
  }
  notes : string = '';
  GenerateClaimForStatus = ['6','14','15','16','17','24'];
  currInsurance = null;
  current_patient_for_eligibility = {pid : '', name : '',MRN : '', default_location : '',rendering_id : '', rendering_name : ''};
  PopUpTitle = "HCFA 1500";
  current_appointment_type_id = '';
  patientPaymentsList: any[];
  constructor(
    private billingService: BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private patientService : PatientService,
    private toastr : ToastrService,
    private router : Router,
    private shareAPI : ShareAPIService,
  ) { }

  ngOnInit() {
    console.log('Curr Patient:',this.currentPatient);
    if(this.currentPatient && this.currentPatient['pid'] && (this.currentPatient['name']|| this.currentPatient['fname'])){
      let name =this.currentPatient['full_name']? this.currentPatient['full_name']:(this.currentPatient['name']?this.currentPatient['name'] : (this.currentPatient['fname'] && this.currentPatient['lname'])?
      this.currentPatient['fname'] +' '+ this.currentPatient['lname'] : null );
      this.patientForm.get('pid').setValue(this.currentPatient['pid']);
      this.patientForm.get('name').setValue(name);
      this.getDemographicsData(this.currentPatient['pid']);
    }
    this.calculateLedgerAccountsAging();
    // this.searchLedgerAccounts();
  } 
  @Input('currentPatient') currentPatient = {pid : '', name : ''};
  searchLedgerAccounts(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        pid : this.patient_id,
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(this.billing_charge_status == 'new'){
      paramObj.params['billing_charge_status'] = '6';
    }else if(this.billing_charge_status == 'billed'){
      paramObj.params['billing_charge_status'] = '1,2,3,4,25';
    }else if(this.billing_charge_status == 'submitted'){
      paramObj.params['billing_charge_status'] = '10,11,12,19,20,21,27,28';
    }else if(this.billing_charge_status == 'paid'){
      paramObj.params['billing_charge_status'] = '';
      paramObj.params['insurance_paid'] = '1';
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
     
      if(response.code==0){
        this.shareData.showHideLoader('hide');
        if(response['meta'] && response['meta']['total']){
          this.pagination.collectionSize = response['meta']['total'];
        }else{
          this.pagination.collectionSize = 0;
        }
        if(response.data){
          this.ledgerAccountsList = response.data;
          console.log('Aging:',this.aging_data);
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  calculateLedgerAccountsAging(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        pid : this.patient_id,
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    this.ledgerAccountsList = [];
    this.shareData.showHideLoader('show');
    this.billingService.getPatientLedgerAccounts(paramObj).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        this.shareData.showHideLoader('hide');
        if(response['meta'] && response['meta']['total']){
          this.pagination.collectionSize = response['meta']['total'];
        }else{
          this.pagination.collectionSize = 0;
        }
        if(response.data){
          this.ledgerAccountsList = response.data;
          this.initPatientLedgerAgingData()
          for(let i=0;i<this.ledgerAccountsList.length;i++){
            if(this.ledgerAccountsList[i]['responsible_party'] == 'PA'){
              this.aging_data.patient['30'] += parseFloat(this.ledgerAccountsList[i]['patient_current']);  
              this.aging_data.patient['60'] += parseFloat(this.ledgerAccountsList[i]['patient_30']);  
              this.aging_data.patient['90'] += parseFloat(this.ledgerAccountsList[i]['patient_60']);  
              this.aging_data.patient['90+'] += parseFloat(this.ledgerAccountsList[i]['patient_90']);
              if(this.ledgerAccountsList[i]['paid_amount']){
                this.aging_data.patient['paid_amount'] += parseFloat(this.ledgerAccountsList[i]['paid_amount']); 
              } 
              
              var is_to_be_billed=false;
              if(!this.ledgerAccountsList[i]['statement_date'] && this.ledgerAccountsList[i]['patient_balance']){
                this.aging_data.patient['to_be_billed'] += parseFloat(this.ledgerAccountsList[i]['patient_balance']); 
                is_to_be_billed = true;
              }
              

              this.aging_data.patient.total =
              this.aging_data.patient.total +  
              parseFloat(this.ledgerAccountsList[i]['patient_current']) + 
              parseFloat(this.ledgerAccountsList[i]['patient_30']) + 
              parseFloat(this.ledgerAccountsList[i]['patient_60']) + 
              parseFloat(this.ledgerAccountsList[i]['patient_90']); 

              if(is_to_be_billed){
                this.aging_data.patient.total = this.aging_data.patient.total +  parseFloat(this.ledgerAccountsList[i]['patient_balance']);
              }

              // this.aging_data.patient['90+'] += parseFloat(this.ledgerAccountsList[i]['patient_30']);  
            }else if(this.ledgerAccountsList[i]['responsible_party'] == 'P'){
              this.aging_data.primary['30'] += parseFloat(this.ledgerAccountsList[i]['plan_current']);  
              this.aging_data.primary['60'] += parseFloat(this.ledgerAccountsList[i]['plan_30']);  
              this.aging_data.primary['90'] += parseFloat(this.ledgerAccountsList[i]['plan_60']);
              this.aging_data.primary['90+'] += parseFloat(this.ledgerAccountsList[i]['plan_90']);
              if(this.ledgerAccountsList[i]['paid_amount']){
                this.aging_data.primary['paid_amount'] += parseFloat(this.ledgerAccountsList[i]['paid_amount']);
              }
              
              this.aging_data.primary.total =
              this.aging_data.primary.total +  
              parseFloat(this.ledgerAccountsList[i]['plan_current']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_30']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_60']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_90']);

            }else if(this.ledgerAccountsList[i]['responsible_party'] == 'S'){
              this.aging_data.secondary['30'] += parseFloat(this.ledgerAccountsList[i]['plan_current']);  
              this.aging_data.secondary['60'] += parseFloat(this.ledgerAccountsList[i]['plan_30']);  
              this.aging_data.secondary['90'] += parseFloat(this.ledgerAccountsList[i]['plan_60']);  
              this.aging_data.secondary['90+'] += parseFloat(this.ledgerAccountsList[i]['plan_90']);
              if(this.ledgerAccountsList[i]['paid_amount']){
                this.aging_data.secondary['paid_amount'] += parseFloat(this.ledgerAccountsList[i]['paid_amount']);
              } 
              
              this.aging_data.secondary.total = 
              this.aging_data.secondary.total + 
              parseFloat(this.ledgerAccountsList[i]['plan_current']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_30']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_60']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_90']);
              
            }else{
              this.aging_data.other['30'] += parseFloat(this.ledgerAccountsList[i]['plan_current']);  
              this.aging_data.other['60'] += parseFloat(this.ledgerAccountsList[i]['plan_30']);  
              this.aging_data.other['90'] += parseFloat(this.ledgerAccountsList[i]['plan_60']); 
              this.aging_data.other['90+'] += parseFloat(this.ledgerAccountsList[i]['plan_90']);
              if(this.ledgerAccountsList[i]['paid_amount']){
                this.aging_data.other['paid_amount'] += parseFloat(this.ledgerAccountsList[i]['paid_amount']);
              }

              this.aging_data.other.total = 
              this.aging_data.other.total + 
              parseFloat(this.ledgerAccountsList[i]['plan_current']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_30']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_60']) + 
              parseFloat(this.ledgerAccountsList[i]['plan_90']);
            }
          }
          console.log('Aging:',this.aging_data);
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  
  
  loadLedgerAccountsListing(pageNo){
    this.searchLedgerAccounts(pageNo);
  }
  
  openPrintPopup(popupRef){
    
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }
  demographicsObj : Demographics = {} as any;
  getDemographicsData(pid){
    let paramObj = {
      params : {
        pid : pid
      }
    }
    /* Included in Edit Mode To populate
     the demographics form */
    this.shareData.showHideLoader('show');
    this.patientService.getDemographicsData(paramObj).pipe(map(res=>{
      var obj = res['response']['data']['demographics']['patient'];
      return res;
    })).subscribe(res=>{
      var response = res['response'];
      
      if(response.code == 0){
        this.shareData.showHideLoader('hide');
        if(response.data){
          this.demographicsObj = response.data.demographics.patient;
          this.demographicsObj.CareProvider = response.data.demographics.CareProvider;
          this.fillPatientObject(this.demographicsObj);
          console.log("response demographics--- ",this.demographicsObj);
          if(this.demographicsObj.marital_status=="0"){
            this.demographicsObj.marital_status = "";
          }
          if(this.demographicsObj.gender_identity=="0"){
            this.demographicsObj.gender_identity = "";
          }
          if(this.demographicsObj.sexual_orientation=="0"){
            this.demographicsObj.sexual_orientation = "";
          }
          if(this.demographicsObj.race==""){
            this.demographicsObj.race = null;
          }
          if(this.demographicsObj.ethnicity==""){
            this.demographicsObj.ethnicity = null;
          }
          if(this.demographicsObj.language==""){
            this.demographicsObj.language = null;
          }
          this.demographicsObj.CareProvider.rendering_care_name = this.demographicsObj.CareProvider.rendering_care_name==''?null : this.demographicsObj.CareProvider.rendering_care_name;
        
          this.notes = this.demographicsObj['notes'];
          this.notes = this.notes.replace(new RegExp('&amp;', 'g'),'&');
        }
      }else if(response.code==1){
        this.toastr.info(response.msg);
      }
      else if(response.code==-1){
        this.toastr.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);
    });
  }
  saveNotes(){
    this.demographicsObj['notes'] = this.notes;
    this.shareData.showHideLoader('show');
    this.patientService.saveDemograhics(this.demographicsObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    if(response.code==0){
      this.toastr.success('Patient comments updated successfully');
    }else if(response.code==-1){
      this.toastr.error(response.msg);
    }else if(response.code==1){
      this.toastr.info(response.msg);
    }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);
    });
  }

  /****************************************
          PATIENT SEARCH CONTROL
   ****************************************/
    popupSettings:any = {view:'popup'};
    updatedPatient = null;
    patientForm = this.fb.group({
      name : [{value : null,disabled: true},[]],
      pid : ['',[]]
    })
    patientValueChanges = false;
    patientObj = {
      street : '',

    }
    selectedPatient(obj){
      console.log('Selected Patient:',obj);
      if(obj){
        this.getInsuranceLookupList(obj['pid']);
      }else{
        this.patientInsuranceList = [];
      }
    }
    patientInsuranceList : Array<any> = [];
    getInsuranceLookupList(pid){
      var paramObj = {params : {
        keyword : '',
        is_active : 'true',
        pid : pid,
      }}
      this.patientInsuranceList = [];
      this.patientService.getInsuranceLookup(paramObj).subscribe(res=>{
        var response = res['response'];

        if(response.code==0){
          this.patientInsuranceList = response.data;
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
  
        }else if(response.code==1){
          this.toasterService.info(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
  
      });
    }

    patientAdded(event){
      console.log('Patient Added:;:',event);
      this.popupSettings.modal.close('patient_added');
      if(event){
        this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname}
      }
    
    }
    openPatientPopup(popupRef){
      this.popupSettings.patient = this.patientForm.get('pid').value;
      this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.popupSettings.modal.result.then(popupRes=>{
      });
    }
    initPatientLedgerAgingData(){
      this.aging_data = {
        patient : {
          'paid_amount' : 0,
          'to_be_billed' : 0,
          '30' : 0,
          '60' : 0,
          '90' : 0,
          '90+': 0,
          total: 0
        },
        primary : {
          'paid_amount' : 0,
          'to_be_billed' : 0,
          '30' : 0,
          '60' : 0,
          '90' : 0,
          '90+': 0,
          total: 0
        },
        secondary : {
          'paid_amount' : 0,
          'to_be_billed' : 0,
          '30' : 0,
          '60' : 0,
          '90' : 0,
          '90+': 0,
          total: 0
        },
        other : {
          'paid_amount' : 0,
          'to_be_billed' : 0,
          '30' : 0,
          '60' : 0,
          '90' : 0,
          '90+': 0,
          total: 0
        }
      }
    }
  /***************************************/
  changeChargeStatusTab(claim_status){
    this.billing_charge_status = claim_status;
    if(claim_status!='denied' && claim_status!='paid'){
      this.searchLedgerAccounts();
    }
    else if(claim_status=='paid'){
      this.getPaymentList();
    }
    else{
      this.ledgerAccountsList=[];
    }
        
  }
  getPaymentList(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        is_payments_info_required : '1'
      }
    }
    if(this.patient_id)
       paramObj.params['pid'] = this.patient_id;
   
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.patientPaymentsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.patientPaymentsList = response.data;
          this.setPaymentHeaders();
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  setPaymentHeaders()
  {
    this.patientPaymentsList.forEach(charge => {

      charge["PaymentHeaders"] = [];
      charge["BillingChargePayments"].forEach(element => {
        
       

        var paidRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.InsurancePayment || p.ledger_account_name == PaymentLedgers.PatientPayment);
        var copayRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.Copay);
        var copayVoidRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.CopayVoid);
        var copayRefundRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.CopayRefund);
        var paidRefundRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund || p.ledger_account_name == PaymentLedgers.PatientPaymentRefund);
        var slidingDiscountRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount);

       if(paidRows.length>0)
       {
         var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.InsurancePayment 
                                                                         || p.ledger_account_name == PaymentLedgers.PatientPayment
                                                                          ? p.paid_amount_debit : 0)
                                                                   .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

         var transfers = 0.00;
         paidRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
            });
          } 
          if(item.co_insurance){
            transfers += parseFloat(item.co_insurance);
          }
          if(item.copay){
            transfers += parseFloat(item.copay);
          }
          if(item.deductables){
            transfers += parseFloat(item.deductables);
          }
         });

         var writeOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code
              && item.ledger_account_name != PaymentLedgers.Copay
              && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
              && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
            {
              writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var prWriteOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code && item.ledger_account_name == PaymentLedgers.PR45)
            {
              prWriteOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
         var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);

         charge["PaymentHeaders"].push({
               id : element.id,
               payment_date : element.payment_date,
               payment_by : payment_by_name,
               paid : paid ? paid.toFixed(2) : '0.00',
               transfers : transfers ? transfers.toFixed(2) : '0.00',
               writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
               prWriteOffs : prWriteOffs ? prWriteOffs.toFixed(2) : '0.00',
               user_name : element.created_by_name,
               billing_charge_id: element.billing_charge_id,
               payment_id : element.id,
               IsAdvance : IsAdvance ? true : false,
               IsCopay:false,
               is_refund: false,
               is_sliding_discount : false,
               created: element.created
         });
       }
      
       if(paidRefundRows.length>0){

          var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund 
                      || p.ledger_account_name == PaymentLedgers.PatientPaymentRefund
                      ? -(p.paid_amount_credit) : 0)
                .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

            var transfers = 0.00;
            paidRefundRows.filter((item,i) => {

                if(item.other_transfers)
                {
                  var other_transfers = JSON.parse(item.other_transfers);
                  other_transfers.forEach(elm => {
                      transfers += parseFloat(elm.amount);
                  });
                } 

                if(item.co_insurance){
                  transfers += parseFloat(item.co_insurance);
                }

                if(item.copay){
                  transfers += parseFloat(item.copay);
                }
                
                if(item.deductables){
                  transfers += parseFloat(item.deductables);
                }
            });

            var writeOffs = 0.00;
            element.BillingChargePaymentsDetails.filter(item => {
                if(item.group_code && item.reason_code
                    && item.ledger_account_name != PaymentLedgers.Copay
                    && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
                    && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
                {
                  writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
                }
            });

            var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
            var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);
            charge["PaymentHeaders"].push({
                    id : element.id,
                    payment_date : element.payment_date,
                    payment_by : payment_by_name,
                    paid : paid ? paid.toFixed(2) : '0.00',
                    transfers : transfers ? transfers.toFixed(2) : '0.00',
                    writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
                    prWriteOffs : '0.00',
                    user_name : element.created_by_name,
                    billing_charge_id: element.billing_charge_id,
                    payment_id : element.id,
                    IsAdvance : IsAdvance ? true : false,
                    IsCopay:false,
                    is_refund: true,
                    is_sliding_discount:false,
                    created: element.created
                });

       }

       if(copayRows.length>0)
       {
         var copay = copayRows.map(p=> p.ledger_account_name == PaymentLedgers.Copay ? p.paid_amount_debit : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay",
           paid : copay ? parseFloat(copay).toFixed(2) : '0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           is_refund: false,
           is_sliding_discount:false,
           created: element.created
         });
       }
       if(copayVoidRows && copayVoidRows.length>0)
       {
         var copay = copayVoidRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayVoid ? p.paid_amount_credit : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay Void",
           paid : copay ? ('-' + parseFloat(copay).toFixed(2)) : '-0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           payment_type_label : 'Credit',
           is_refund: false,
           is_sliding_discount:false,
           created: element.created
         });
       }
       if(copayRefundRows && copayRefundRows.length>0)
       {
         var copay = copayRefundRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayRefund ? p.paid_amount_credit : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay Refund",
           paid : copay ? ('-' + parseFloat(copay).toFixed(2)) : '-0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           payment_type_label : 'Credit',
           is_refund: false,
           is_sliding_discount:false,
           created: element.created
         });
       }

       if(slidingDiscountRows && slidingDiscountRows.length>0)
       {

         var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount
                                                                          ? p.paid_amount_debit : 0)
                                                                   .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

         var transfers = 0.00;
         slidingDiscountRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
            });
          } 
          if(item.co_insurance){
            transfers += parseFloat(item.co_insurance);
          }
          if(item.copay){
            transfers += parseFloat(item.copay);
          }
          if(item.deductables){
            transfers += parseFloat(item.deductables);
          }
         });

         var writeOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code
              && item.ledger_account_name != PaymentLedgers.Copay
              && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
              && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
            {
              writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
         var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);

         charge["PaymentHeaders"].push({
               id : element.id,
               payment_date : element.payment_date,
               payment_by : payment_by_name,
               paid : paid ? paid.toFixed(2) : '0.00',
               transfers : transfers ? transfers.toFixed(2) : '0.00',
               writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
               prWriteOffs : '0.00',
               user_name : element.created_by_name,
               billing_charge_id: element.billing_charge_id,
               payment_id : element.id,
               IsAdvance : IsAdvance ? true : false,
               IsCopay:false,
               is_refund: false,
               payment_type_label : 'SC Discount',
               is_sliding_discount : true,
               created: element.created
         });
       }

      });
   });
  }
  getAmount(debit,credit){
    debit = Number(debit)>0 ? debit : 0;
    credit = Number(credit)>0 ? credit : 0;
    return parseFloat(debit) - parseFloat(credit);
  }
  charge_id = 0;
  openCharge(charge_id,popupRef){

    this.charge_id = charge_id;
    if(this.charge_id && this.charge_id>0){
     this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
     this.popupSettings.modal = this.popupSettings.modalAdd;
    }
    else
      this.toasterService.error("Charge not found.")
    
 }
 updateCharge(event) {
   this.searchLedgerAccounts();
 }
 reLoadSearch(event){
    if(event['IsReload'])
      this.searchLedgerAccounts();
  }
  deleteCharge(id , popupRef){

    var paramObj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.billingService.removeCharge(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          this.toasterService.success(response.msg);
          this.searchLedgerAccounts(this.pagination.currentPage);
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
      });
      }
    });
    
  }
  
  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  is_preview = 1;
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
  @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
  hcfa_response(res,is_preview){

    if(!res.is_error){
     this.hcfa_errors_list = res.hcfa_errors_list;
     this.hcfa_pdf_url = res.pdf_url;
     this.is_preview = is_preview;
     if(this.hcfa_errors_list.length > 0 && !res.pdf_url){
       this.modalService.open(this.hcfaStatusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
     }
     else if(res.pdf_url){
       this.modalService.open(this.hcfaPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window' });
     }

    if(is_preview == 0)
      this.searchLedgerAccounts(this.pagination.currentPage);
    }
 }
 generateHCFA(charge,is_preview = 1){
  var obj = {
    billing_provider_id:charge.billing_provider_id,
    location_id:charge.location_id,
    billing_charge_id:charge.id
  }
  this.PopUpTitle = charge.appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
  this.current_appointment_type_id = charge.appointment_type_id;
  this.shareAPI.getHCFA([obj],null,is_preview,charge.appointment_type_id).then(res=>{
    this.hcfa_response(res,is_preview);
  }).catch(err=>{
    this.toasterService.error(err.message);
  });

}
  openPatientPayment(chargeId,popupRef){
    if(chargeId && chargeId>0){
     this.charge_id = chargeId;
     this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
     this.popupSettings.modal = this.popupSettings.modalAdd;
    }
    else
      this.toasterService.error("Charge not found.")
      
  }
  showEligibilityHistory(popupRef,currInsurance){
     this.currInsurance = currInsurance;
     this.insurance_plan_id = currInsurance.plan_id;
     this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
     
  }
  fillPatientObject(demographicsObj) {
      this.current_patient_for_eligibility.pid = demographicsObj.pid;
      this.current_patient_for_eligibility.name =demographicsObj['full_name']?demographicsObj['full_name']: demographicsObj['fname'] +' '+ demographicsObj['lname'];
      this.current_patient_for_eligibility.MRN = demographicsObj.mrn;
      this.current_patient_for_eligibility.default_location = demographicsObj.default_location;
      this.current_patient_for_eligibility.rendering_id = demographicsObj.CareProvider.rendering_care;
      this.current_patient_for_eligibility.rendering_name = demographicsObj.CareProvider.rendering_care_name;
  }
  viewEOBDetail(popupRef, era_claim_id) {
    if(era_claim_id && era_claim_id.length>0){
      this.eobParameters.era_claim_ids = era_claim_id.join(",");
    
      if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
        this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
      else
        this.toasterService.info("No EOB attached with this Claim");
    }else{
      this.toasterService.info("No EOB attached with this Claim");
    }
        
  }
  get IS_DESTINY_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='1242')){
      return true;
    }else{
      return false;
    }
  }
}
