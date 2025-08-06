import { Component, OnInit, ViewChild, Input, Output, EventEmitter, ComponentFactoryResolver, ApplicationRef,Injector, EmbeddedViewRef } from '@angular/core';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbDateParserFormatter, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Router, ActivatedRoute } from '@angular/router';
import { Validators, FormBuilder, FormArray, ValidatorFn, FormGroup, FormControl, AbstractControl } from '@angular/forms';
import { ScrollToFirstInvalidDirective } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive';
import { delay } from 'rxjs/operators';
import { BillingService } from '../../billing.service';
import { ClaimAdjustments } from 'src/app/shared/models/PatientPayments/ClaimAdjustments';
import { ChargeProcedurePayment } from 'src/app/shared/models/PatientPayments/ChargeProcedurePayment';
import { PaymentDetails } from 'src/app/shared/models/PatientPayments/PaymentDetails';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Codes } from 'src/app/shared/models/PatientPayments/Codes';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import { AdvancePayments } from 'src/app/shared/models/PatientPayments/AdvancePayments';
import { WraperDate } from 'src/app/shared/pipes/date.pipe';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Subscription } from 'rxjs';
import { Practice } from 'src/app/shared/models/Practice';
import { EobDetailComponent } from '../../ERA/eob-detail/eob-detail.component';


@Component({
  selector: 'app-add-patient-payment',
  templateUrl: './add-patient-payment.component.html',
  styleUrls: ['./add-patient-payment.component.css'],
  providers: [WraperDate]
})

export class AddPatientPaymentComponent implements OnInit {

  //#region " Private Properties "
  loggedInUserID = localStorage.getItem('user_id');
  customPatterns = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  otherWOTransferAmtPattern = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  @Input('paymentsParameters') paymentsParameters = {
    parentComponent: 'self',
    chargeId: '',
    Collapsible:{},
    procedureList: [],
    claim: {},
    cheque: {},
    is_full_screen_popup:false,
  };
  @Output('paymentSaved') paymentSaved = new EventEmitter<any>();

  showInputLoader=false;
  today: number = Date.now();
  getCreditCardTypeList = [];
  paymentMethodArray = [];
  PatientInsuranceList = [];
  WriteOff = "W/O CO-45";
  WriteOffTip="WriteOff CO-45";
  CurrentCharge = {
    is_follow_up_notes : 0,
    appointment_type_id : '1',
    responsible_party:'',
    Patient:{
      FirstName:'',
      LastName:'',
      MRN:'',
      full_name:''
    },
    is_data_import : false
  };
  nextResponsibilityArray = [];
  BillingClaimsArray = [];
  hideshow = [false];
  formSubmitted = false;
  commentsformSubmitted = false;
  otherTransfersformSubmitted = false;
  paymentCommentTitle: string;
  @Input('chargeId') chargeId = '';
  @Input('paymentDefaults') paymentDefaults : any = null;
  isDental = false;
  patient_name = "";
  returnTo = '';
  reason_code = '';
  record_id = '';
  chargeOpenFrom = '';
  payment_id = '';
  billing_charge_procedure_id = '';
  IsEdit = false;
  commentsModalRef: NgbModalRef;
  otherTransfersModalRef: NgbModalRef;
  UnappliedAmountRef: NgbModalRef;
  IsWriteOff = false;
  ChargeProcedures: any = {};
  ChargePayments: any = {};
  alphaNumericPatterns = alphaNumericSpaceMask();
  popupSettings: any = {
    view: 'popup'
  }
  modalRef: NgbModalRef;
  modeParamSubscription;
  remaningBalanceSubscription = [];
  totalAmountSubscription;
  unAppliedAmuntSubscription = [];
  selectedPayment: string = '';
  Patient : any = {};
  patientSubscription;
  //claimInsuranceList = [];
  claimAdjustmentGroupCodes = [];
  claimAdjustmentReasonCodes = [];
  othAdjustmentReasonCodes = [];
  patientAdvancePayments = {
    id: "",
    Payments: []
  };
  paymentByPlan :any;
  itemCollapsible: Array<any> = [false];
  UnappliedPayments = [];
  IsAllocatedPartially = false;
  listSettingFlag = false;
  btnQuickLinksStatus = true;
  rx_max_length : Array <number> = [15];
  field_max_length : Array <number> = [15];
  is_data_import = false;
  lessThenValidator(paid_ctr: any, allocated_ctr: any): ValidatorFn {
    return (control: AbstractControl): { [key: string]: boolean } | null => {
      return { inValid: true };
    };
  }
  setRangeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: boolean } | null => {
      return { inValidRange: true };
    };
  }
  @ViewChild('InfoPopup') InfoPopup;
  @ViewChild('refundPaymentPopup') refundPaymentPopup;
  @Input('view') view = 'template';
  IsAnyNegativeAmount=false;
  @Input('postPaymentPopup') postPaymentPopup;
  @Input('showSaveAndCloseBtn') showSaveAndCloseBtn:boolean = true;
  
  paymentForm = this.fb.group({
    id: ['', []],
    pid: ['', []],
    appointment_id: ['', []],
    encounter_id: ['', []],
    billing_charge_id: ['', []],
    cross_over: [false, []],
    payment_date: [this.getToday(), [Validators.required]],
    created: [this.getToday(), [Validators.required]],
    payment_by: ['', [Validators.required]],
    payment_by_name: ['', []],
    created_by_name: ['', []],
    next_responsibility_id: [null, []],
    claim_control_number: ['', [Validators.maxLength(50)]],
    interest_amount: ['', []],
    billing_claim_id: [null, []],
    era_claim_id: [null, []],
    payment_type_id: [null, [Validators.required]],
    method: ['', []],
    comments: ['', []],
    bank: ['', []],
    check_number: ['', []],
    batch_number: [{value:'', disabled:true}, []],
    payment_batch_id: ['', []],
    check_unpaid_amount: [0.00, []],
    check_amount: ['', []],
    batch_paid_amount: ['', []],
    check_date: [null, []],
    card_number: ['', []],
    card_type_id: [null, []],
    card_type: ['', []],
    card_expiry_date: [null, []],
    is_active: [true, []],
    unapplied_amount: [0.00, []],
    allocated_amount: [0.00, []],
    responsible_party: ['', []],
    check_deposit_date: [{value:'', disabled:true}, []],
    check_deposit_method: [{value:'', disabled:true}, []],
    ProcedurePayment: this.fb.array([
      this.fb.group({
        id: ['', []],
        billing_charge_procedure_id: ['', []],
        patient_advance_payment_id: ['', []],
        copay_and_advance_id:['', []],
        appointment_id: ['', []],
        charge_id: ['', []],
        patient_payment_id: [null, []],
        next_responsibility_id: [null, []],
        cpt_code: ['', []],
        dos_start: ['', []],
        charge_amount: [null, []],
        allowed: ['', []],

        paid: ['', []],
        co_insurance: ['', []],
        copay: ['', []],
        deductables: ['', []],
        write_off_co45_amount: ['', []],
        balance: [null, []],
        remaining_balance: ['', []],
        comments: ['', []],
        payment_type: ['', []],
        ledger_account_id: [null, []],
        ledger_account_name: [null, []],
        paid_amount_debit: [null, []],
        paid_amount_credit: [null, []],
        other_transfersArray_sum: [null, []],
        other_writeOffsArray_sum: [null, []],
        other_transfers: ['', []],
        other_transfersArray: [Array<ClaimAdjustments>(), []],
        other_writeOffsArray: [Array<ClaimAdjustments>(), []],
        Payments: [Array<PaymentDetails>(), []],
        write_off_co45_id: ['', []],
        remit_code_id: ['', []],
        is_active: [true, []],
        group_code: ['', []],
        reason_code: ['', []],
        created: ['', []],
        payment_by_name: ['', []],
        payment_by: ['', []],
        created_by_name: ['', []],
        Is_edit: ['', []],
        patient_balance: ['', []],
        plan_balance: ['', []],
        otherTransfers_codes: ['', []],
        otherWriteOff_codes: ['', []],
        ids_to_remove: ['', []],
        next_responsible_party: ['', []],
        is_denied: [false, []],
        other_wo_amount: ['', []],
        other_pr_amount: ['', []],
        is_show_denial: [false, []],
        transaction_type: ['', []],
        is_other_wo_adjustment: [false, []],
        is_other_pr_adjustment: [false, []],
        is_refund: [false, []],
        is_sliding_discount: [false, []],
        is_reversal: [false, []],
        is_show_reversal: [false, []],
        is_era_posted: [false, []],
        expected_fee: ['', []],
      })
    ]),
  });
  otherTransfersForm = this.fb.group({
    id: ['', []],
    ClaimAdjustments: this.fb.array([
      this.fb.group({
        id: ['', []],
        group_code: [null, [Validators.required]],
        reason_code: [null, [Validators.required]],
        amount: [null, [Validators.required]],
        IsNew: [true, []]
      })
    ]),
    is_other_adjustment :false
  });
  paymentCommentsForm = this.fb.group({
    id: ['', []],
    comments: [null, []]
  });
  patientAdvancePaymentsForm = this.fb.group({
    id: ['', []],
    total_amount: ['', []],
    Payments: this.fb.array([
      this.fb.group({
        id: ['', []],
        payment_date: [null, []],
        advances: [null, []],
        allocated: [null, []],
        unapplied: [null, []],
        unapplied_text: [null, []],
        allocated_amount: [null, []],
        dos: [null, []],
        appointment_date: [null, []],
        patient_name: [null, []],
        is_copay: [false, []],
        appointment_id: [null, []],
        charge_id: ['', []],
        encounter_date: [null, []],
      })
    ]),
  });
  private get AdvancePaymentsArr(): FormArray {
    return this.patientAdvancePaymentsForm.get('Payments') as FormArray;
  };
  // Values to exclude for Other WriteOff and Other Transfers.
  WriteOffReasonCodes = ["1", "2", "3"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1", "2", "3"];
  OtherTrasnfersGroupCodes = ["CO", "OA", "PI","OTH"];
  Totals = {
      charge:"0.00",
      balance:"0.00",
      allowed:"0.00",
      paid:"0.00",
      coins:"0.00",
      copay:"0.00",
      deductible:"0.00",
      other_pr:"0.00",
      writeoff:"0.00",
      other_writeoff:"0.00",
      remaning_balance:"0.00",
  }

  @ViewChild(ScrollToFirstInvalidDirective) scrollToInvalid: ScrollToFirstInvalidDirective;
  IsError = false;
  IsViewOnly = false;
  current_practice = "";
  cptCodes = [];
  closeAfterSave : boolean = false;
  next_responsibilitySubscription : Subscription;
  crossOverSubscription : Subscription;
  providerListing=[];
  chargeStatusFormSubmitted = false;
  updateBillingChargeStatusesForm = this.fb.group({
    biling_charges : ['',[]],
    assigned_user_id  : [null,[Validators.required]],
    billing_claim_status : [null,[]],
    reason : ['',[Validators.required]],
  });

  claimStatusList = [{
    title: "Hold Claim",
    option_id: "5"
  }];
  //#endregion " Private Properties "

  //#region " Constructor and Component Hooks "

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private settingService: SettingService,
    private toasterService: ToastrService,
    private modalService: NgbModal,
    private fb: FormBuilder,
    private shareData: ShareDataService,
    private dateParser: NgbDateParserFormatter,
    private billingService: BillingService,
    private datePipe: WraperDate,
    private componentFactoryResolver: ComponentFactoryResolver,
    private appRef: ApplicationRef,
    private injector: Injector,
    private patientService : PatientService,

  ) { }

  ngOnInit() {
    this.subscribeCurrentPractice();
    this.onInit();
    this.subscribenextResponsibility();
    this.subscribeCrossOver();
    this.subscribeHoldClaimSubscribtion();
  }

  onInit(is_reload = false)
  {
    if(this.router.url.indexOf('/patient/')>-1)  
    {
      this.getCurrentPatient();
    }

    if ((this.paymentsParameters.is_full_screen_popup || this.paymentsParameters.parentComponent == 'eob') && this.paymentsParameters.chargeId) {
      this.chargeId = this.paymentsParameters.chargeId;
      this.searchChargeWithPayments(is_reload);
    }else if(this.view=='popup' && this.chargeId){
      this.getEdit();
      this.searchChargeWithPayments(is_reload);
    }
    else {
      this.getEdit();
      this.modeParamSubscription = this.route.queryParamMap.pipe(delay(100)).subscribe(p => {
        this.chargeId = p.get('id');
        this.returnTo = p.get('returnTo');
        this.reason_code = p.get('reason_code');
        this.record_id = p.get('record_id');
        this.chargeOpenFrom = p.get('chargeOpenFrom');
        this.searchChargeWithPayments(is_reload);
      });
    }


    this.current_practice = localStorage.getItem('current_practice_id');

    if(this.current_practice!='320') //CC-28906
    {
        // ICN is  required for Default Case
        this.form.claim_control_number.setValidators([Validators.required]);
        this.form.claim_control_number.setErrors({required:true});
        this.form.claim_control_number.updateValueAndValidity({emitEvent:false});
    }
    

    this.getPaymentMethodUtilities();
    this.getCreditCardTypeUtilities();
    //this.getInsuranceTypeUtilities();
  }

  getCurrentPatient(){
    
    this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
      this.Patient = res;
    },err=>{ });

  }

  DestroyWrapper(is_destory = false) {
    if (is_destory && this.modeParamSubscription) {
      this.modeParamSubscription.unsubscribe();
    }
    if (is_destory && this.patientSubscription) {
      this.patientSubscription.unsubscribe();
    }
    if (this.remaningBalanceSubscription.length > 0) {
      this.remaningBalanceSubscription.forEach(element => {
        element.unsubscribe();
      });
    }
    this.destoryComponentRef();
    this.unsubscribeUnAppliedAmunt();
    this.unsubscribeTotalAmount();
    this.setAdd();
    if (is_destory && this.crossOverSubscription) {
      this.crossOverSubscription.unsubscribe();
    }
    if (is_destory && this.next_responsibilitySubscription) {
      this.next_responsibilitySubscription.unsubscribe();
    }
    if(is_destory && this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
  }
  ngOnDestroy() {

    this.DestroyWrapper(true);
  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  savePayments(closeAfterSave) {
    this.closeAfterSave = closeAfterSave;
    if(!this.IsViewOnly){

      this.formSubmitted = true;
      if (this.paymentForm.valid) {
        var PaymentObj = Object.assign({}, this.paymentForm.getRawValue());
        let inavlidIDStatus = this.beforeSave(PaymentObj);
        if(inavlidIDStatus==-1){
          return;
        }
        console.log(PaymentObj);
        this.RefundPaymentCheck(PaymentObj);
      }
      else
      {
        this.ShowAlertOnOverPayment(closeAfterSave);
  
        // From EOB show alert of required values, most expected are only these two.
        if (this.paymentsParameters.parentComponent == 'eob') {
          if(this.form.payment_type_id.value == "2" || this.form.payment_type_id.value == "3")
          {
            if(!this.form.check_date.value)
               this.toasterService.error("Check Date is required.");
            if(!this.form.check_number.value)
               this.toasterService.error("Check Number is required.");
          }
          if(!this.form.claim_control_number.value)
          {
            this.toasterService.error("Claim Control Number/ICN is required.");
          }
          if(!this.form.payment_by.value)
          {
            this.toasterService.error("Payment By is required.");
          }
        }
      }
    }
    
  }

  // check if user is posting a refund with no previous payment for that plan show confirmation alert
  RefundPaymentCheck(PaymentObj){

    this.cptCodes = [];
    PaymentObj.payment_detail.forEach(element => {
      
      // user is going to refund the payment.
      if(element.transaction_type == "refund"){

        var procedure = this.ChargeProcedures.filter(p=>p.id == element.billing_charge_procedure_id)[0];
        var payments = this.ChargePayments.filter(p=>p.payment_by == PaymentObj.payment_by);

        if(procedure){
          if(payments.length>0){

            var is_payment=false;
            payments.forEach(payment => {
              var cpt_payment =  payment.BillingChargePaymentsDetails.filter(p=>p.billing_charge_procedure_id == element.billing_charge_procedure_id);
              if(cpt_payment.length>0)
                {
                  is_payment=true;
                }
            });

            if(!is_payment){
              if(this.cptCodes.indexOf(procedure.cpt_code['CPT_CODE'])<0){
                this.cptCodes.push(procedure.cpt_code['CPT_CODE']);
              }
            }
          }
          else{
            if(this.cptCodes.indexOf(procedure.cpt_code['CPT_CODE'])<0){
              this.cptCodes.push(procedure.cpt_code['CPT_CODE']);
            }
          }
        }
      }
    });
    
    if(this.cptCodes.length>0){

      this.modalService.open(this.refundPaymentPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          this.continueSavePayments(PaymentObj);
        }
      });
    }
    else{
      this.continueSavePayments(PaymentObj);
    }
  }

  continueSavePayments(PaymentObj){
    console.log("Final Payment:",PaymentObj);
    this.shareData.showHideLoader('show');
    this.settingService.savePatientPayments(PaymentObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.shareData.setUpdatedPatientPID(this.form.pid.value);
        this.shareData.showHideLoader('hide');
        this.toasterService.success(response.msg);
        this.patientAdvancePayments.Payments = [];
        //var data = response.data[0];
        this.formSubmitted = false;
        this.setAdd();

        if (this.paymentsParameters.parentComponent == 'eob') {

          this.paymentSaved.emit({
            isSaved:true,
            Collapsible : this.paymentsParameters.Collapsible,
            claim:this.paymentsParameters.claim
          });
      }
      else
         this.searchChargeWithPayments(true);
      
      this.closePatientPayment(this.closeAfterSave);
      } else {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }


  // Only in case of Edit and Payment Method is CHECK or ACH
  ShowAlertOnOverPayment(closeAfterSave)
  {
    // For Edit payments show alert if user is posting paid amount greater then unapplied amount
    if(this.IsEdit && (this.selectedPayment == '2' || this.selectedPayment == '3'))
    {
      // any allocated error?
      var is_error = false;
      this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
        if(element.hasError('inValid'))
           is_error = true;
      });

      if(is_error){
        // Show Alert
        this.modalService.open(this.InfoPopup, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false }).result.then(res => {
          if (res == 'yes') {
            this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
              element.clearValidators();
              element.updateValueAndValidity();
            });
            this.savePayments(closeAfterSave);
          }
        });

      }
    }
  }

  searchChargeWithPayments(is_reload = false) {

    this.shareData.showHideLoader('show');
    var paramObj = {
      params: {
        id: this.chargeId,
        is_payments_info_required: '1'
      }
    }
    this.billingService.getChargeListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data && response.data['length']!=0) {
          let status = this.checkForValidBillingChargeIDOnLoad(response.data);
          if(status==-1){
            this.router.navigate(['billing/patient-payments']);
            return;
          }
          this.CurrentCharge = response.data;
          if(response.data.assigned_user_id){
            this.updateBillingChargeStatusesForm.get('assigned_user_id').setValue(response.data.assigned_user_id);
          }
          this.patient_name = this.CurrentCharge.Patient.MRN+' - ' +
          this.CurrentCharge.Patient.full_name;
          this.isDental =  this.CurrentCharge.appointment_type_id == '2' ? true : false ;
          this.is_data_import = this.CurrentCharge.is_data_import;
          this.PatientInsurancePlans(response.data);
          this.BillingClaims(response.data);
          this.fillChargeProcedures(response.data, is_reload);
          if(this.BillingClaimsArray.length>0 && !this.IsEdit && this.BillingClaimsArray[0]['id']){
            this.setBillingClaim(this.BillingClaimsArray[0]['id']);
          }
        }
        else if (response.msg)
          this.toasterService.error(response.msg);
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  removePatientPaymentAlert(i, ids, index, popupRef) {

    var paramObj = { billing_charge_id: this.chargeId, id: ids };
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false }).result.then(res => {
      if (res == 'delete') {
        this.removePayment(i, index, paramObj);
      }
    });

  }

  removePayment(i, index, paramObj) {
    this.shareData.showHideLoader('show');
    this.settingService.removePatientPaymentDetail(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        this.toasterService.success(response.msg);
        this.PaymentProcedureControlsArr.at(i).get("Payments").value.splice(index, 1);
        this.getPaymentByBalance();
      } else if (response.code == -1) {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  //#endregion " Private Methods "

  //#region " Helper Methods "

  setAdd() {
    this.shareData.clearLocalData("current-patient-payment");
    this.payment_id = "";
    this.IsEdit = false;
  }
  getEdit() {
    var patient_payment_data = this.shareData.getLocalData("current-patient-payment");
    if (patient_payment_data) {
      this.payment_id = patient_payment_data["payment_id"];
      this.IsEdit = true;
    }
  }
  setEdit(payment_id) {
    this.shareData.setLocalData("current-patient-payment", { payment_id: payment_id });
    this.IsEdit = true;
  }

  allowedChanged(index){

    var allowed = this.PaymentProcedureControlsArr.at(index).get("allowed").value;
    if(!this.PaymentProcedureControlsArr.at(index).get("Is_edit").value)
    {
          allowed = parseFloat(allowed);
          let balance = parseFloat(this.PaymentProcedureControlsArr.at(index).get("balance").value);
          let writeoff = balance - allowed
          if (allowed <= 0)
            writeoff = 0;
  
          let co45 = isNaN(writeoff) ? "" : (writeoff).toFixed(2);
          if (parseFloat(co45) > 0)
            this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValue(co45, { emitEvent: false });
          else
            this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValue('', { emitEvent: false });
    }

  }
  setRemainingBalanceSubscription() {

    this.PaymentProcedureControlsArr.controls.forEach((element, i) => {
      this.remaningBalanceSubscription.push(
        this.PaymentProcedureControlsArr.at(i).valueChanges.subscribe(charge => {
          console.log("-----------------------------------------")
          var allowed = charge.allowed ? charge.allowed : 0.0;
          var paid = charge.paid ? charge.paid : 0.0;
          var co_insurance = charge.co_insurance ? charge.co_insurance : 0.0;
          var copay = charge.copay ? charge.copay : 0.0;
          var deductables = charge.deductables ? charge.deductables : 0.0;
          var WriteOff = charge.write_off_co45_amount ? charge.write_off_co45_amount : 0.0;
          var WriteOff_Sum = charge.other_writeOffsArray_sum ? charge.other_writeOffsArray_sum : 0.0;
          var OtherTrasnfers_Sum = charge.other_transfersArray_sum ? charge.other_transfersArray_sum : 0.0;
          
          // If payment is is denied then Other WriteOff_Sum and OtherTrasnfers_Sum will not impact remaning balance
          // If there is Adjust balance checked it will impact remaning balance
          if(charge.is_denied)
          {
              if(!charge.is_other_wo_adjustment)
                  WriteOff_Sum = 0;

              if(!charge.is_other_pr_adjustment)
                  OtherTrasnfers_Sum = 0;
              
              if(allowed==0 && paid == 0 && co_insurance == 0 && copay == 0 && deductables == 0 && charge.write_off_co45_amount == charge.charge_amount){
                //We are setting value to zero so that in denial case write_off_co45_amount when equal to charge it won't impact the remaining bal
                WriteOff = 0; 
              }
          }
          
          var remaining_balance = (parseFloat(charge.balance)) -
            (parseFloat(paid) + parseFloat(WriteOff) + parseFloat(WriteOff_Sum)
              + parseFloat(co_insurance) + parseFloat(copay) + parseFloat(deductables)
              + parseFloat(OtherTrasnfers_Sum)
            );
          remaining_balance = isNaN(remaining_balance) ? 0.00 : remaining_balance;
          remaining_balance = remaining_balance.toFixed(2) == '-0.00' ? 0 : remaining_balance;
          this.PaymentProcedureControlsArr.at(i).get("remaining_balance").setValue(remaining_balance.toFixed(2), { emitEvent: false });
          // Fields Validation
          this.ValidateRow(i);
          //Set Totals
          this.setTotals();
          // set Denial Validation
          charge.is_show_denial = charge.is_denied;
          if(!charge.Is_edit && this.paymentsParameters.parentComponent !='eob')
            this.setIsDenial(this.PaymentProcedureControlsArr.at(i));
          else{
            this.showDenialToggleForWO(this.PaymentProcedureControlsArr.at(i));
            this.setBillingClaimValidation();
          }

            charge.is_show_reversal = paid<0 || co_insurance<0 || copay<0 || deductables<0 || WriteOff<0 || WriteOff_Sum<0 || OtherTrasnfers_Sum<0;
            this.PaymentProcedureControlsArr.at(i).get("is_show_reversal").setValue(charge.is_show_reversal, { emitEvent: false });
            if(allowed==0 && paid == 0 && co_insurance == 0 && copay == 0 && deductables == 0 && charge.write_off_co45_amount == charge.charge_amount){
              charge.is_show_denial = true;
              this.PaymentProcedureControlsArr.at(i).get("is_show_denial").setValue(true, { emitEvent: false });
            }
        }));
    });
  }
  
  setTotals(){

    this.resetTotals();
    this.PaymentProcedureControlsArr.controls.forEach((item, index) => {
      
     var payments = this.PaymentProcedureControlsArr.at(index).get("Payments").value;
     payments.forEach(element => {
       // Include Only Payments that are from Selected Payment By. 
       if(element.Is_edit==false && this.form.payment_by.value == element.payment_by ){
          // this.Totals.charge = (this.parse_float(this.Totals.charge) + this.parse_float(element.charge_amount).toFixed(2));
          // this.Totals.balance = (this.parse_float(this.Totals.balance) + this.parse_float(element.balance).toFixed(2));
          this.Totals.allowed = (this.parse_float(this.Totals.allowed) + this.parse_float(element.allowed)).toFixed(2);
          this.Totals.paid = (this.parse_float(this.Totals.paid) + this.parse_float(element.paid)).toFixed(2);
          this.Totals.coins = (this.parse_float(this.Totals.coins) + this.parse_float(element.co_insurance)).toFixed(2);
          this.Totals.copay = (this.parse_float(this.Totals.copay) + this.parse_float(element.copay)).toFixed(2);
          this.Totals.deductible = (this.parse_float(this.Totals.deductible) + this.parse_float(element.deductables)).toFixed(2);
          this.Totals.other_pr = (this.parse_float(this.Totals.other_pr) + this.parse_float(element.other_transfersArray_sum)).toFixed(2);
          this.Totals.writeoff = (this.parse_float(this.Totals.writeoff) + this.parse_float(element.write_off_co45_amount)).toFixed(2);
          this.Totals.other_writeoff = (this.parse_float(this.Totals.other_writeoff) + this.parse_float(element.other_writeOffsArray_sum)).toFixed(2);
          //this.Totals.remaning_balance = (this.parse_float(this.Totals.remaning_balance) + this.parse_float(element.remaining_balance).toFixed(2));
       }
     });

    this.Totals.charge = (this.parse_float(this.Totals.charge) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("charge_amount").value)).toFixed(2);
    this.Totals.balance = (this.parse_float(this.Totals.balance) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("balance").value)).toFixed(2);
    this.Totals.allowed = (this.parse_float(this.Totals.allowed) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("allowed").value)).toFixed(2);
    this.Totals.paid = (this.parse_float(this.Totals.paid) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("paid").value)).toFixed(2);
    this.Totals.coins = (this.parse_float(this.Totals.coins) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("co_insurance").value)).toFixed(2);
    this.Totals.copay = (this.parse_float(this.Totals.copay) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("copay").value)).toFixed(2);
    this.Totals.deductible = (this.parse_float(this.Totals.deductible) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("deductables").value)).toFixed(2);
    this.Totals.other_pr = (this.parse_float(this.Totals.other_pr) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").value)).toFixed(2);
    this.Totals.writeoff = (this.parse_float(this.Totals.writeoff) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").value)).toFixed(2);
    this.Totals.other_writeoff = (this.parse_float(this.Totals.other_writeoff) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").value)).toFixed(2);
    this.Totals.remaning_balance = (this.parse_float(this.Totals.remaning_balance) + this.parse_float(this.PaymentProcedureControlsArr.at(index).get("remaining_balance").value)).toFixed(2);

    });

     // Total Row Remaning Balance
  //    var WriteOff_Sum = this.Totals.other_writeoff ? parseFloat(this.Totals.other_writeoff) : 0.0;
  //    var remaining_balance = (parseFloat(this.Totals.balance)) -
  //    (parseFloat(this.Totals.paid) + parseFloat(this.Totals.writeoff) + WriteOff_Sum
  //      + parseFloat(this.Totals.coins) + parseFloat(this.Totals.copay) + parseFloat(this.Totals.deductible)
  //      + (parseFloat(this.Totals.other_pr))
  //    );
  //  remaining_balance = isNaN(remaining_balance) ? 0.00 : remaining_balance;
  //  this.Totals.remaning_balance = remaining_balance.toFixed(2) == '-0.00' ? 0 : remaining_balance;

  }

  resetTotals(){

    this.Totals = {
      charge:"0.00",
      balance:"0.00",
      allowed:"0.00",
      paid:"0.00",
      coins:"0.00",
      copay:"0.00",
      deductible:"0.00",
      other_pr:"0.00",
      writeoff:"0.00",
      other_writeoff:"0.00",
      remaning_balance:"0.00",
    }

  }

  parse_float(value){

    return parseFloat(value)+"" == "NaN" ? 0.00 : parseFloat(value);

  }

  ValidateRow(i) {

    var is_empty_or_zero = true;
    var is_any_transfer_amount_exist = false;
    this.PaymentProcedureControlsArr.controls.forEach((item, index) => {

      if (this.PaymentProcedureControlsArr.at(index).get("co_insurance").value != 0
        || this.PaymentProcedureControlsArr.at(index).get("copay").value != 0
        || this.PaymentProcedureControlsArr.at(index).get("deductables").value != 0
        || this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").value != 0
      ) {
        is_any_transfer_amount_exist = true;
        is_empty_or_zero = false;
      }

      if (this.PaymentProcedureControlsArr.at(index).get("paid").value != 0
        || this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").value != 0
        || this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").value != 0
      ) {
        is_empty_or_zero = false;
      }
    });

    if (is_empty_or_zero) {

      this.PaymentProcedureControlsArr.controls.forEach((item, index) => {

        this.PaymentProcedureControlsArr.at(index).get("paid").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("paid").setErrors({ required: true });
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").setErrors({ required: true }, { emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("copay").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("copay").setErrors({ required: true }, { emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("deductables").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("deductables").setErrors({ required: true }, { emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setErrors({ required: true }, { emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").setErrors({ required: true }, { emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").setValidators([Validators.required]);
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").setErrors({ required: true }, { emitEvent: false });

      });
    }
    else // empty
    {
      this.PaymentProcedureControlsArr.controls.forEach((item, index) => {
        this.PaymentProcedureControlsArr.at(index).get("paid").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("paid").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("copay").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("copay").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("deductables").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("deductables").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").updateValueAndValidity({ emitEvent: false });
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").updateValueAndValidity({ emitEvent: false });
      });
    }

    var isEdit = this.PaymentProcedureControlsArr.at(i).get("Is_edit").value;
    // If there is any Transfer amount then Next Responsibility should be Required
    //The below rule is causing ripples for example it is only checking one row at a time
    //But the requirement is we need to check all payment row if any transfer amount exist then 
    //next responsibility should be required.
    
    // if (this.PaymentProcedureControlsArr.at(i).get("co_insurance").value != 0
    //   || this.PaymentProcedureControlsArr.at(i).get("copay").value != 0
    //   || this.PaymentProcedureControlsArr.at(i).get("deductables").value != 0
    //   || this.PaymentProcedureControlsArr.at(i).get("other_transfersArray_sum").value != 0
    // ) {
    //   this.setValidatorForNextResponsibility(true, isEdit ? false : true);
    // }
    // else {
    //   this.setValidatorForNextResponsibility(false, isEdit ? false : true);
    // }

    if(is_any_transfer_amount_exist){
      this.setValidatorForNextResponsibility(true, isEdit ? false : true);
    }
    else{
      this.setValidatorForNextResponsibility(false, isEdit ? false : true);
    }

    // If remaning balance is 0 and Payment By Insurance already have some transfer amount
    // then make next responsibility field required.
    if (this.PaymentProcedureControlsArr.at(i).get("remaining_balance").value <= 0) {
      var is_any_transfer = false;
      this.PaymentProcedureControlsArr.at(i).get("Payments").value.forEach(element => {
        if (element.payment_by == this.form.payment_by.value && this.isAnyTransferAmount(element)) {
          is_any_transfer = true;
          return false;
        }

      });

      if (is_any_transfer)
        this.setValidatorForNextResponsibility(true, isEdit ? false : true);
    }

  }

  isAnyTransferAmount(item) {
    if (item.co_insurance > 0
      || item.copay > 0
      || item.deductables > 0
      //|| item.write_off_co45_amount > 0
      || item.other_transfersArray_sum > 0)
      return true;
    else
      return false;
  }

  getPatientInsurancePlanType(insurance_id) {
    if (insurance_id == -1)
      return "PA";

    var type = "";
    for (var i = 0; i < this.PatientInsuranceList.length; i++) {
      let Item = this.PatientInsuranceList[i];
      if (Item.insurance_id == insurance_id) {
        type = this.PatientInsuranceList[i].type;
        break;
      }
    }

    return type;
  }
  PatientInsurancePlans(data) {
    this.PatientInsuranceList = data["BillingChargeInsurance"];

    for (var i = 0; i < this.PatientInsuranceList.length; i++) {
      let Item = this.PatientInsuranceList[i];
      if (Item.insurance_id == -1)
        this.PatientInsuranceList[i].plan_name = 'Patient';
      else
        this.PatientInsuranceList[i].plan_name = this.PatientInsuranceList[i].type + ' - ' + this.PatientInsuranceList[i].plan_name;
    }

    // set Patient Insurance Priority
    for (let i in this.PatientInsuranceList) {
      this.shareData.addInsurancePriorityOrder(this.PatientInsuranceList[i]);
      if (this.PatientInsuranceList[i].insurance_id == -1) {
        this.PatientInsuranceList[i]["priority_order"] = this.PatientInsuranceList.length - 1;
      }
    }

    // add Patient at last
    if (this.PatientInsuranceList.filter(p => p.insurance_id == '-1').length <= 0) {
      this.PatientInsuranceList.push({
        insurance_id: -1,
        plan_name: 'Patient',
        type: "PA",
        priority_order: this.PatientInsuranceList.length - 1
      });

    }

    // sort Patient Insurance 
    this.shareData.sortInsuranceRelationByPriorityOrder(this.PatientInsuranceList);
    this.form.payment_by.reset();

  }
  billing_claims_array = [];
  BillingClaims(data) {
    var claims = data["billing_claims"];
    this.billing_claims_array = data["billing_claims"] && data["billing_claims"].length>0?data["billing_claims"]:[];
    this.BillingClaimsArray = [];
    claims.forEach(claim => {

      var date_ = this.datePipe.transform(claim.last_billed_date,'MM/dd/yyyy');
      date_ = date_ =='-'? '': +date_;
      this.BillingClaimsArray.push({
            id:claim.id,
            claim_number:claim.claim_no,
            submission_date:date_,
            title: claim.claim_no + (date_? "-"+ date_ : '')
      });
    });
  }

  beforeSave(PaymentObj: ChargeProcedurePayment) {

    if (PaymentObj.next_responsibility_id) {
      var res_obj = PaymentObj.next_responsibility_id;
      PaymentObj.next_responsibility_id = res_obj["insurance_id"];
      PaymentObj.next_responsibility_plan_id = res_obj["plan_id"];
    }
    else {
      PaymentObj.next_responsibility_id = "";
      PaymentObj.next_responsibility_plan_id = "";
    }

    if (PaymentObj.billing_claim_id) {
      var res_obj = PaymentObj.billing_claim_id;
      PaymentObj.billing_claim_id = res_obj["id"];
    }
    else {
      PaymentObj.billing_claim_id = null;
    }
    

    if(PaymentObj.payment_by)
    {
        PaymentObj.responsible_party = this.getPatientInsurancePlanType(PaymentObj.payment_by);
        PaymentObj.payment_by_plan_id = this.PatientInsuranceList.filter(p=>p.insurance_id==PaymentObj.payment_by)[0].plan_id;
    }

    //set Charge Current Responsibility
    if(this.CurrentCharge){
      PaymentObj.charge_responsible_party = this.CurrentCharge.responsible_party;
    }
     

    PaymentObj.next_responsibility = PaymentObj.next_responsibility_id && PaymentObj.next_responsibility_id != "-1" ? "insurance" : "patient";

    if (PaymentObj.payment_date) {
      PaymentObj.payment_date = this.dateParser.format(PaymentObj.payment_date);
      PaymentObj.payment_date = convertDate(PaymentObj.payment_date);
    }

    if (PaymentObj.created) {
      PaymentObj.created = this.dateParser.format(PaymentObj.created);
      PaymentObj.created = convertDate(PaymentObj.created);
    }

    PaymentObj.next_responsible_type = this.getPatientInsurancePlanType(PaymentObj.next_responsibility_id);
    // Values that can't be null set empty if these are null
     if(PaymentObj.check_date) {
      PaymentObj.check_date = this.shareData.convertDate(PaymentObj.check_date,false);
    }else{
      PaymentObj.check_date = '';
    }

    if(PaymentObj.card_expiry_date) {
      PaymentObj.card_expiry_date = this.shareData.convertDate(PaymentObj.card_expiry_date,false);
    }else{
      PaymentObj.card_expiry_date = '';
    }
   
    PaymentObj.card_type_id = PaymentObj.card_type_id ? PaymentObj.card_type_id : '';

    if(PaymentObj.check_number && typeof PaymentObj.check_number == 'object'){
      PaymentObj.check_number = (PaymentObj.check_number && PaymentObj.check_number['check_number'])? PaymentObj.check_number['check_number'] : "";
    }

    if(!PaymentObj.check_number){
      PaymentObj.check_number='';
    }

    PaymentObj["payment_detail"] = [];
    PaymentObj.ProcedurePayment.forEach(element => {

      element.id = element.id && Number(element.id) > 0 ? element.id : null;
      var is_any_paid = false;
      var is_any_writeOff = false;
      if (element.paid != 0 || element.co_insurance != 0
        || element.copay != 0 || element.deductables != 0
        || element.other_transfersArray_sum != 0) {
        this.createPaidPaymentRow(element).forEach(item => {
          PaymentObj.payment_detail.push(item);
        });
        is_any_paid = true;
      }

      // allow 0 write off in case of edit 
      if ((element.write_off_co45_amount && element.write_off_co45_amount!='0') || (element.write_off_co45_id && (!element.write_off_co45_amount || element.write_off_co45_amount == 0) )) {
        element.write_off_co45_amount = element.write_off_co45_amount ? element.write_off_co45_amount : 0;
        if(element.is_denied && element.write_off_co45_amount==0){
          if(element.write_off_co45_id){
            var row = this.createOtherPaymentRow(element, element.write_off_co45_id, element.write_off_co45_amount, Codes.WriteOff_GC, Codes.WriteOff_RC,element.is_other_wo_adjustment);
            row.is_reversal  = element.is_reversal;
            row.is_denied = element.is_denied;
            row.paid_amount_debit=0;
            row.other_wo_amount = '0';
            PaymentObj.payment_detail.push(row);
          }
        }else{
          var row = this.createOtherPaymentRow(element, element.write_off_co45_id, element.write_off_co45_amount, Codes.WriteOff_GC, Codes.WriteOff_RC,element.is_other_wo_adjustment);
          row.is_reversal  = element.is_reversal;
          row.is_denied = element.is_denied;
          //in case of denial post zero as debit amount and save in other_wo_amount
          if(element.allowed==0 && element.paid == 0 && element.co_insurance == 0 && element.copay == 0 && element.deductables == 0 && element.write_off_co45_amount == element.charge_amount){
            if(element.is_denied && !element.is_other_wo_adjustment){
              row.other_wo_amount= row.paid_amount_debit;
              row.paid_amount_debit=0;
              row.is_denied = true;
            }
            else{
              row.other_wo_amount = '0';
            }
          }
          


          PaymentObj.payment_detail.push(row);
          is_any_writeOff = true;
        }
        
      }
      element.other_writeOffsArray.forEach(item => {
        item["patient_payment_id"] = element.patient_payment_id;
        item["billing_charge_procedure_id"] = element.billing_charge_procedure_id;
        var amount = element['is_denied'] ? item.other_amount : item.amount;
        var row = this.createOtherPaymentRow(item, item.id, amount, item.group_code, item.reason_code,element.is_other_wo_adjustment);
        
        //in case of denial post zero as debit amount and save in other_wo_amount
        if(element.is_denied && !element.is_other_wo_adjustment){
          row.other_wo_amount= row.paid_amount_debit;
          row.paid_amount_debit=0;
          row.is_denied = true;
        }
        else{
          // row.paid_amount_debit= item.other_amount;
          row.other_wo_amount = '0';
        }

        row.is_reversal  = element.is_reversal;
        if(item['is_active']!== undefined){
          row.is_active = item['is_active'];
        }
        if(item['is_deleted']!== undefined){
          row['is_deleted'] = item['is_deleted'];
        }
        PaymentObj.payment_detail.push(row);
        is_any_writeOff = true;
      });

      if(element.other_transfers){

        var transfers = JSON.parse(element.other_transfers);
        //in case of denial post zero debit amount and save in other_pr_amount For other transfers
        if(Array.isArray(transfers)){
          transfers.forEach(item => {
            if(element.is_denied && !element.is_other_pr_adjustment){
              item['other_pr_amount'] = item['other_amount'];
              item['amount'] = 0;
            }
            else{
              //CC-61722 amount value must be passed in json. 
              if(!parseFloat(item['amount']) && parseFloat(item['other_amount'])){
                item['amount'] = item['other_amount'];
              }
              item['other_pr_amount'] = 0;
            }
          });
        }
          
        
        //CC-34555 for PR45 create new payment row and remove from other transfers.
        if(transfers.filter(p=>p.group_code == Codes.CoInsurence_GC && p.reason_code ==  Codes.WriteOff_RC).length>0){
          var pr_rows = transfers.filter(p=>p.group_code == Codes.CoInsurence_GC && p.reason_code == Codes.WriteOff_RC);
          //filter other transfers
          var transfers_filtered=[];
          transfers.forEach(element => {
            if(element.group_code=='PR'){
              if(element.reason_code!='45'){
                transfers_filtered.push(element);
              }
            }
            else{
              transfers_filtered.push(element);
            }
          });
          transfers = transfers_filtered;
          //create new row
          if(pr_rows.length>0){
            pr_rows.forEach(pr_row => {
              pr_row["patient_payment_id"] = element.patient_payment_id;
              pr_row["billing_charge_procedure_id"] = element.billing_charge_procedure_id;
              var row = this.createOtherPaymentRow(pr_row, pr_row.id, pr_row.amount, pr_row.group_code, pr_row.reason_code,false);
              PaymentObj.payment_detail.push(row);
            });
          }
         
        }

        if(transfers.length>0)
           element.other_transfers = JSON.stringify(transfers);
        else
           element.other_transfers = "";
      }

      // if there is no paid row but there is any payment
      if (!is_any_paid && is_any_writeOff) {
        this.createPaidPaymentRow(element).forEach(item => {
          PaymentObj.payment_detail.push(item);
        });
      }

    });

    PaymentObj.payment_detail.forEach(element => {
      // set created date as header level Entry Date
      if (PaymentObj.created) {
        element.created = PaymentObj.created;
      }
      //CC-60017
      if (Number(element.paid_amount_debit) > 0) {
        element.is_denied = false;
      }
        // If payment in denied then set is_denied_history to true.
        if(element.is_denied)
            element['is_denied_history'] = true;
        if(!element.group_code){
          element.group_code = "";
        }
        if(!element.reason_code){
          element.reason_code = "";
        }
    });

    //Payment Rule for Secondary Payments
      this.PaymentRule(PaymentObj);

    this.removeExtraKeys(PaymentObj);
    if(this.chargeId!=PaymentObj.billing_charge_id){
      this.toasterService.error('Billing Charge ID does not match with Billing Charge ID on Payment Header ID');
      return -1;
    }
  }

  PaymentRule(PaymentObj){

    //When Payment By is Secondary 
        //previous variable name refer to primary and current variable name refer to secondary  
    // When Payment By is Tertiary 
        //previous variable name refer to secondary and current variable name refer to tertiary  

    // This Rule only applies on Secondary to nth Level Plan's excluding Primary and Patient.
    if(PaymentObj.responsible_party!='P' && PaymentObj.responsible_party!='PA'){

      var currentInsurance=null;
      var currentInsurance_index=null;
      //1 Get Current Insurance Plan
      this.PatientInsuranceList.forEach((element,index) => {
          if(element.insurance_id == PaymentObj.payment_by){
            currentInsurance = element;
            currentInsurance_index = index;
          }
      });
      if(currentInsurance){
        //2 Get Previous Insurance Plan
        var previousInsurance = this.PatientInsuranceList[currentInsurance_index-1];
        if(previousInsurance){

          //3 Get Payments of Previous Insurance Plan
          var previous_ins_payments = this.ChargePayments.filter(p=>p.payment_by == previousInsurance.insurance_id);

          //4 Get Unique Procedures from Payment Detail Object to apply rule on each procedure.
          var procedures = Array.from(new Set(PaymentObj.payment_detail.map(item => item.billing_charge_procedure_id)));
          procedures.forEach(procedure => {
            
            //5 Get Previous Insurance Plan Paid Rows
            var previous_paid_rows=[];
            previous_ins_payments.forEach(element => {
              var detail = element.BillingChargePaymentsDetails.filter(p=>p.billing_charge_procedure_id==procedure && p.ledger_account_name == PaymentLedgers.InsurancePayment);
              if(detail && detail.length>0)
               previous_paid_rows.push(...detail);
            });

            // get transfer amount of previous insurance payments
            var previous_ins_transfer_amount = this.getOtherTransferAmount(previous_paid_rows);
           
            //6 Get Current Insurance Plan Paid Rows
            var current_paid_rows = PaymentObj.payment_detail.filter(p=>p.billing_charge_procedure_id==procedure 
              && ((p.payment_by == currentInsurance.insurance_id && p.ledger_account_name == PaymentLedgers.InsurancePayment) // Edit Case
                   || (p.payment_type == "insurance_payment")// Add Case
                 )
              );
            // get transfer amount of current insurance payments
            var current_ins_transfer_amount = this.getOtherTransferAmount(current_paid_rows);

            //7 get paid amount of current insurance
            var current_paid_amount = current_paid_rows.map(p=>p.paid_amount_debit).reduce((a, b) => parseFloat(a) + parseFloat(b), 0);

            var current_remaining_balance = current_paid_rows.map(p=>p.remaining_balance).reduce((a, b) => parseFloat(a) + parseFloat(b), 0);
           
            // Apply rule will not apply when remaining balance is zero. 
            if(current_remaining_balance!=0){
                //8 actual Payment Rule Implementation
                var isWriteOffAdjusted=false;
                PaymentObj.payment_detail.forEach(element => {
                  if(element.billing_charge_procedure_id==procedure && !element.is_reversal)
                  {
                    // This is actual Payment Rule for WriteOff and Other WriteOffs
                    if (element.group_code && (element.group_code == Codes.WriteOff_GC && element.reason_code == Codes.WriteOff_RC))
                    {
                      if (previous_ins_transfer_amount > 0 && (previous_ins_transfer_amount == (current_paid_amount + current_ins_transfer_amount)))
                          element.paid_amount_debit = 0;
                      else if (previous_ins_transfer_amount > (current_paid_amount + current_ins_transfer_amount)){
                        element.paid_amount_debit = previous_ins_transfer_amount - (current_paid_amount + current_ins_transfer_amount);
                        isWriteOffAdjusted = true;
                      }
                          
                    }
                    else if(isWriteOffAdjusted && 
                      ((this.OtherTrasnfersGroupCodes.indexOf(element.group_code)>=0 && this.WriteOffReasonCodes.indexOf(element.reason_code)<0)
                      || (Codes.CoInsurence_GC == element.group_code && Codes.WriteOff_RC == element.reason_code)
                      )){
                        // all other Writeoff's including PR 45 will be zero when CO 45 is adjusted by above condition.
                        element.paid_amount_debit = 0;
                    }
                  }
                });
            }
           
          });
        }
      }
    }

   

  }

  getOtherTransferAmount(paid_rows){

    var ins_transfer_amount=0;
    // get transfer amount of previous insurance payments
    paid_rows.forEach(element => {

      if(element.copay)
         ins_transfer_amount += parseFloat(element.copay);
      
      if(element.co_insurance)
        ins_transfer_amount += parseFloat(element.co_insurance);

      if(element.deductables)
        ins_transfer_amount += parseFloat(element.deductables);

      if(element.other_transfers){
        var transfers = JSON.parse(element.other_transfers);
        if(Array.isArray(transfers)){
          transfers.forEach(item => {
            if((item.group_code != Codes.CoInsurence_GC && item.reason_code != Codes.WriteOff_RC))
                ins_transfer_amount += parseFloat(item['amount']);
            // if(element.is_denied){
            //   ins_transfer_amount += item['other_pr_amount'];
            // }
            // else{
            //   ins_transfer_amount += item['amount'];
            // }
          });
        }
      }
    });

    return ins_transfer_amount;

  }
  removeExtraKeys(PaymentObj) {

    delete PaymentObj.payment_by_name;
    delete PaymentObj.created_by_name;
    delete PaymentObj.ProcedurePayment;
    delete PaymentObj.unapplied_amount;
    delete PaymentObj.allocated_amount;
    delete PaymentObj.check_unpaid_amount;
    PaymentObj.payment_detail.forEach((element, i) => {

      delete PaymentObj.payment_detail[i].cpt_code;
      delete PaymentObj.payment_detail[i].dos_start;
      delete PaymentObj.payment_detail[i].charge_amount;
      //delete PaymentObj.payment_detail[i].balance;
      delete PaymentObj.payment_detail[i].other_transfersArray_sum;
      delete PaymentObj.payment_detail[i].other_writeOffsArray_sum;
      delete PaymentObj.payment_detail[i].other_transfersArray;
      delete PaymentObj.payment_detail[i].other_writeOffsArray;
      delete PaymentObj.payment_detail[i].Payments;
      delete PaymentObj.payment_detail[i].paid;
      delete PaymentObj.payment_detail[i].write_off_co45_amount;
      delete PaymentObj.payment_detail[i].created_by_name;
      // delete PaymentObj.payment_detail[i].created;
      delete PaymentObj.payment_detail[i].payment_by_name;
      delete PaymentObj.payment_detail[i].payment_by;
      delete PaymentObj.payment_detail[i].write_off_co45_id;
      delete PaymentObj.payment_detail[i].Is_edit;
      delete PaymentObj.payment_detail[i].otherTransfers_codes;
      delete PaymentObj.payment_detail[i].otherWriteOff_codes;
      delete PaymentObj.payment_detail[i].ids_to_remove;
      delete PaymentObj.payment_detail[i].is_show_denial;
      delete PaymentObj.payment_detail[i].is_other_pr_adjustment;
      delete PaymentObj.payment_detail[i].is_refund;
      delete PaymentObj.payment_detail[i].is_sliding_discount;
      delete PaymentObj.payment_detail[i].is_show_reversal;
      delete PaymentObj.payment_detail[i].expected_fee;
    });
  }

  createOtherPaymentRow(element, id, amount: number, group_code, reason_code,is_other_wo_adjustment) {
    var item: PaymentDetails = new PaymentDetails(id);
    if(amount<0)
    {
      item.paid_amount_credit = -(amount);// save as positive amount
      item.paid_amount_debit = 0;
      item.transaction_type = 'refund';
      item.ledger_account_id='0'; // set this to 0 to set ledger account again incase of edit.
    }
    else
      item.paid_amount_debit = amount;
    item.billing_charge_procedure_id = element.billing_charge_procedure_id;
    item.patient_payment_id = element.patient_payment_id;
    item.group_code = group_code;
    item.next_responsibility_id = this.form.next_responsibility_id.value ? this.form.next_responsibility_id.value.insurance_id : '';
    item.reason_code = reason_code;
    item.payment_type =  group_code + reason_code;
    item.is_other_wo_adjustment = is_other_wo_adjustment;
    return item;
  }
  createPaidPaymentRow(item: PaymentDetails) {
    let rows: Array<PaymentDetails> = [];
    //  Allocate From Advance Payments
    var method = this.getPaymentMethodTitle(this.form.payment_type_id.value);
    if ((method.toLocaleLowerCase() == "allocate_from_advance" || method.toLocaleLowerCase() == "allocate_from_copay" ) && this.UnappliedPayments.length > 0)
      rows = this.getPaidRowForAdvanceAndCopay(item);
    else {
      rows.push(this.getPaidRow(item));
    }

    return rows;
  }

  getPaidRow(item: PaymentDetails) {
    if(item.paid<0 || item.co_insurance<0 || item.copay<0 || item.deductables<0)
    {
      item.paid_amount_credit = item.paid<0 ? -(item.paid) : item.paid; // save as positive amount
      item.paid_amount_debit = 0;
      item.transaction_type = 'refund';
      item.ledger_account_id='0'; // set this to 0 to set ledger account again incase of edit.
    }
    else
      item.paid_amount_debit = item.paid;
    item.patient_payment_id = item.patient_payment_id;
    item.next_responsibility_id = this.form.next_responsibility_id.value ? this.form.next_responsibility_id.value.insurance_id : '';
    item.next_responsible_party =  this.getPatientInsurancePlanType(item.next_responsibility_id);
    item.payment_type = this.form.payment_by.value == "-1" ? "patient_payment" : "insurance_payment";
    item.other_transfers = item.other_transfersArray.length > 0 ? JSON.stringify(item.other_transfersArray) : "";
    return item;
  }

  getPaidRowForAdvanceAndCopay(payment_detail: PaymentDetails) {
    let rows: Array<PaymentDetails> = [];
    var paid_amount = parseFloat(payment_detail.paid);
    var amounts = this.allocatedAmount(paid_amount);
    //console.log(amounts);
    amounts.forEach(element => {

      for (let i = 0; i < this.UnappliedPayments.length; i++) {
        let item = this.UnappliedPayments[i];

        var payment = Object.assign({}, payment_detail);

        if (element['id'] == item['id'] && paid_amount != 0) {
          var remaining_amount = parseFloat(parseFloat(item['remaining_amount']).toFixed(2));
          if (paid_amount <= remaining_amount) {
            this.UnappliedPayments[i]['remaining_amount'] = remaining_amount - paid_amount;
            payment.paid = paid_amount;
            paid_amount = 0;
          }
          else {
            payment.paid = remaining_amount;
            paid_amount = paid_amount - remaining_amount;
            this.UnappliedPayments[i]['remaining_amount'] = 0;
          }

          if(item.is_copay){
            payment.copay_and_advance_id = item['id']?item['id']:"";
            payment.appointment_id = item['appointment_id'];
            payment.charge_id = item['charge_id']? item['charge_id']: "";
          }
          else
             payment.patient_advance_payment_id = item['id'];

          rows.push(this.getPaidRow(payment));
        }
      }
    });

    //console.log(rows);
    return rows;
  }

  allocatedAmount(amount, index = 0) {
    let result = [];
    for (let i = index; i < this.UnappliedPayments.length; i++) {
      let element = this.UnappliedPayments[i];
      let remaining_amount = parseFloat(parseFloat(element["remaining_amount"]).toFixed(2));
      if (remaining_amount > 0) {
        if (amount <= remaining_amount) {
          result.push(element);
          return result;
        }
        else {
          let amount_ = 0;
          for (let j = 0; j < i + 1; j++) {
            let item = this.UnappliedPayments[j];
            if (item) {
              amount_ += parseFloat(parseFloat(item["remaining_amount"]).toFixed(2));
              result.push(item);
            }
          }

          if (amount <= amount_)
            return result;
          else
            return this.allocatedAmount(amount, i + 1);
        }
      }
    }

    return result;
  }

  fillChargeProcedures(data, is_reload = false) {
    this.ChargeProcedures = data["BillingChargeProcedure"];
    this.ChargePayments = data["BillingChargePayments"];

    var paymentObj = new ChargeProcedurePayment("", data.pid, this.chargeId);
    //Payment Details Information
    var paymentDetail: Array<PaymentDetails> = [];
    this.ChargeProcedures.forEach((element, i) => {

      element.balance = element.balance ? element.balance : element.charge_amount;

      var id = "-" + (i + 1);
      var cptObj = new PaymentDetails(
        id, element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE, element.dos_start, (parseFloat(element.charge_amount) * Number(element.unit)),
        element.balance);

      cptObj.billing_charge_procedure_id = element.id;

      var payments: Array<PaymentDetails> = [];
      this.ChargePayments.forEach(payment => {
        payment.payment_by_name = payment.payment_by == '-1' ? "Patient" : payment.payment_by_name;
        var paidRows = this.getCPTPaidRows(payment.id, element.id);
        var CopayRow = this.getCopayRow(payment.id, element.id,PaymentLedgers.Copay);
        var copayVoidRow = this.getCopayRow(payment.id, element.id,PaymentLedgers.CopayVoid);
        var copayRefundRow = this.getCopayRow(payment.id, element.id,PaymentLedgers.CopayRefund);
        if (paidRows.length > 0) {
          paidRows.forEach(paidRow => {

            var writeoff = this.getCPTPaymentByCode(payment.id, element.id, Codes.WriteOff_GC, Codes.WriteOff_RC, true);
            var pr45 = this.getCPTPaymentByCode(payment.id, element.id, Codes.CoInsurence_GC, Codes.WriteOff_RC, true);
            var writoff_amount = (writeoff ? parseFloat(writeoff.paid_amount_debit).toFixed(2) : 0.00);
            var is_refund = (paidRow.ledger_account_name ==  PaymentLedgers.PatientPaymentRefund || paidRow.ledger_account_name ==  PaymentLedgers.InsurancePaymentRefund);
            var is_sliding_discount = (paidRow.ledger_account_name ==  PaymentLedgers.PatientSlidingDiscount);

            // need to show Sliding Discount under the Write Off column
            if(is_sliding_discount){
              writoff_amount =  (paidRow.paid_amount_debit ? parseFloat(paidRow.paid_amount_debit).toFixed(2) : 0.00);
              paidRow.paid_amount_debit = 0.00;
            }
            if(writeoff && writeoff.group_code == Codes.WriteOff_GC && writeoff.reason_code == Codes.WriteOff_RC && writeoff.is_denied){
              writoff_amount =  (writeoff.other_wo_amount ? parseFloat(writeoff.other_wo_amount).toFixed(2) : 0.00);
            }
            //CC-34555 add PR45 Row into other transfers Json to show and edit.
            if(pr45){
                var transfers = paidRow.other_transfers ? JSON.parse(paidRow.other_transfers) : [];
                transfers.push(new ClaimAdjustments(pr45.id, pr45.group_code, pr45.reason_code, pr45.paid_amount_debit,false));
                paidRow.other_transfers = JSON.stringify(transfers);
            }

            var detail = new PaymentDetails(
              paidRow.id, element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE, element.dos_start, (parseFloat(element.charge_amount) * Number(element.unit)),
              paidRow.balance, paidRow.comments, [], payment.id, paidRow.billing_charge_procedure_id,
              paidRow.patient_advance_payment_id,paidRow.copay_and_advance_id,paidRow.appointment_id,paidRow.charge_id, paidRow.next_responsibility_id,
              (paidRow.allowed ? parseFloat(paidRow.allowed).toFixed(2) : 0.00), 
              (paidRow.paid_amount_debit ? parseFloat(paidRow.paid_amount_debit).toFixed(2) : 0.00),
              (paidRow.co_insurance ? parseFloat(paidRow.co_insurance).toFixed(2) : 0.00),
              (paidRow.copay ? parseFloat(paidRow.copay).toFixed(2) : 0.00),
              (paidRow.deductables ? parseFloat(paidRow.deductables).toFixed(2) : 0.00),
              writoff_amount, null,
              this.getSumOfOtherTrasnfers(paidRow),
              this.getSumOfOtherWriteOffs(payment.id, element.id),
              paidRow.other_transfers,
              this.getOtherTrasnfers(paidRow),
              this.getOtherWriteOffs(payment.id, element.id), null,
              (paidRow.paid_amount_debit ? parseFloat(paidRow.paid_amount_debit).toFixed(2) : 0.00),
              paidRow.ledger_account_id, paidRow.ledger_account_name,
              paidRow.payment_type, null, true,
              null, null, payment.created, payment.payment_by_name, payment.payment_by, (payment.created_by_name == false ? '' : payment.created_by_name),
              (writeoff ? writeoff.id : ''),false,
              (paidRow.patient_balance ? parseFloat(paidRow.patient_balance).toFixed(2) : '0.00'), 
              (paidRow.plan_balance ? parseFloat(paidRow.plan_balance).toFixed(2) : '0.00'),
              this.getCodesOfOtherTrasnfers(paidRow),
              this.getCodesOfOtherWriteOffs(payment.id, element.id),
              this.getIdsToRemove(paidRow.id, writeoff, payment.id, element.id,pr45),
              '',paidRow.is_denied,paidRow.other_wo_amount,paidRow.other_pr_amount,
              paidRow.is_denied, // set as is_show_denial
              '',
              this.getIsAdjustmentFromOtherWriteOffs(payment.id, element.id),
              this.getIsAdjustmentFromOtherTransfers(paidRow),is_refund,is_sliding_discount,
              (paidRow.is_reversal? paidRow.is_reversal : false),
              paidRow.is_reversal, // set as is_show_reversal
              paidRow.is_era_posted,
            );

            payments.push(detail);

          });
        }
        if (CopayRow) {
          var detail = new PaymentDetails(
            CopayRow.id, element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE, element.dos_start, 
            (parseFloat(element.charge_amount) * Number(element.unit)),
            CopayRow.balance, CopayRow.comments, [], payment.id, CopayRow.billing_charge_procedure_id,
            CopayRow.patient_advance_payment_id,CopayRow.copay_and_advance_id,CopayRow.appointment_id,CopayRow.charge_id, CopayRow.next_responsibility_id, '0.00', 
            (CopayRow['sum_of_total_amount'] ? parseFloat(CopayRow['sum_of_total_amount']).toFixed(2) : '0.00'),
            '0.00', '0.00', '0.00', '0.00', null,
            this.getSumOfOtherTrasnfers(CopayRow),
            this.getSumOfOtherWriteOffs(payment.id, element.id),
            CopayRow.other_transfers,
            this.getOtherTrasnfers(CopayRow),
            this.getOtherWriteOffs(payment.id, element.id), null,
            (CopayRow.paid_amount_debit ? parseFloat(CopayRow.paid_amount_debit).toFixed(2) : '0.00'),
             CopayRow.ledger_account_id, CopayRow.ledger_account_name,
            CopayRow.payment_type, null, true,
            null, null, CopayRow.created, 'Copay', null, (payment.created_by_name == false ? '' : payment.created_by_name),
            '', true
          );
          payments.push(detail);
        }
        if (copayVoidRow) {
          var detail = new PaymentDetails(
            copayVoidRow.id, element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE, element.dos_start, 
            (parseFloat(element.charge_amount) * Number(element.unit)),
            copayVoidRow.balance, copayVoidRow.comments, [], payment.id, copayVoidRow.billing_charge_procedure_id,
            copayVoidRow.patient_advance_payment_id,copayVoidRow.copay_and_advance_id,copayVoidRow.appointment_id,copayVoidRow.charge_id, copayVoidRow.next_responsibility_id, '0.00', 
            (copayVoidRow['sum_of_total_amount'] ?('-' + parseFloat(copayVoidRow['sum_of_total_amount']).toFixed(2)) : '-0.00'),
            '0.00', '0.00', '0.00', '0.00', null,
            this.getSumOfOtherTrasnfers(copayVoidRow),
            this.getSumOfOtherWriteOffs(payment.id, element.id),
            copayVoidRow.other_transfers,
            this.getOtherTrasnfers(copayVoidRow),
            this.getOtherWriteOffs(payment.id, element.id),copayVoidRow.paid_amount_credit,
            (copayVoidRow.paid_amount_debit ? parseFloat(copayVoidRow.paid_amount_debit).toFixed(2) : '0.00'),
             copayVoidRow.ledger_account_id, copayVoidRow.ledger_account_name,
            copayVoidRow.payment_type, null, true,
            null, null, copayVoidRow.created, 'Copay Void', null, (payment.created_by_name == false ? '' : payment.created_by_name),
            '', true
          );
          payments.push(detail);
        }
        if (copayRefundRow) {
          var detail = new PaymentDetails(
            copayRefundRow.id, element.pseudo_code?element.pseudo_code:element.cpt_code.CPT_CODE, element.dos_start, 
            (parseFloat(element.charge_amount) * Number(element.unit)),
            copayRefundRow.balance, copayRefundRow.comments, [], payment.id, copayRefundRow.billing_charge_procedure_id,
            copayRefundRow.patient_advance_payment_id,copayRefundRow.copay_and_advance_id,copayRefundRow.appointment_id,copayRefundRow.charge_id, copayRefundRow.next_responsibility_id, '0.00', 
            (copayRefundRow['sum_of_total_amount'] ?('-' + parseFloat(copayRefundRow['sum_of_total_amount']).toFixed(2)) : '-0.00'),
            '0.00', '0.00', '0.00', '0.00', null,
            this.getSumOfOtherTrasnfers(copayRefundRow),
            this.getSumOfOtherWriteOffs(payment.id, element.id),
            copayRefundRow.other_transfers,
            this.getOtherTrasnfers(copayRefundRow),
            this.getOtherWriteOffs(payment.id, element.id),copayRefundRow.paid_amount_credit,
            (copayRefundRow.paid_amount_debit ? parseFloat(copayRefundRow.paid_amount_debit).toFixed(2) : '0.00'),
             copayRefundRow.ledger_account_id, copayRefundRow.ledger_account_name,
            copayRefundRow.payment_type, null, true,
            null, null, copayRefundRow.created, 'Copay Refund', null, (payment.created_by_name == false ? '' : payment.created_by_name),
            '', true
          );
          payments.push(detail);
        }

      });
      cptObj.Payments = payments;
      cptObj.expected_fee = element.expected_fee;
      paymentDetail.push(cptObj);
    });

    paymentObj.ProcedurePayment = paymentDetail;

    if (!is_reload)
      this.createPaymentFields(this.ChargeProcedures.length);

    this.paymentForm.patchValue(paymentObj);
    this.form.payment_by.enable();
    this.form.payment_type_id.enable();

    // Fill Payments for Edit
    if (this.payment_id) {
      //Payment Header Information
      //this.fillPaymentHeader(this.payment_id,true);
      // Payment Details
      this.editAllPaymentsOfHeader(this.payment_id);
    }
    else {
      //Payment Header Default Information

      if (this.paymentsParameters.parentComponent == 'eob') {
        this.fillFromEOB();
      }
      else
      {
        var by = this.PatientInsuranceList.filter(p => p.type == data.responsible_party);
        if (by.length > 0) {
          this.paymentForm.get("payment_by").setValue(by[0].insurance_id);
          var method = "2";
          if(by[0].responsible_party=="PA")
            method = "1";
            
          this.paymentForm.get("payment_type_id").setValue(method);
          this.selectedPaymentMethod(method);
              
          
          this.paymentForm.get("payment_date").setValue(this.getToday());
          this.paymentForm.get("created").setValue(this.getToday());
          this.setNextResponsibility(by[0].insurance_id, "", true);
        }
      }
    }
    if(this.current_practice != '102' && this.current_practice != '387' && this.current_practice != '111'){
      this.setRemainingBalanceSubscription();
    }
  }

  createPaymentFields(length) {
    for (let i = 1; i < length; i++) {
      this.PaymentProcedureControlsArr.push(
        this.fb.group({
          id: ['', []],
          billing_charge_procedure_id: ['', []],
          patient_advance_payment_id: ['', []],
          copay_and_advance_id: ['', []],
          appointment_id: ['', []],
          charge_id: ['', []],
          patient_payment_id: [null, []],
          next_responsibility_id: [null, []],
          cpt_code: ['', []],
          dos_start: ['', []],
          charge_amount: [null, []],
          allowed: ['', []],
          paid: ['', []],
          co_insurance: ['', []],
          copay: ['', []],
          deductables: ['', []],
          write_off_co45_amount: ['', []],
          balance: [null, []],
          remaining_balance: ['', []],
          comments: ['', []],
          payment_type: ['', []],
          ledger_account_id: [null, []],
          ledger_account_name: [null, []],
          paid_amount_debit: [null, []],
          paid_amount_credit: [null, []],
          other_transfersArray_sum: [null, []],
          other_writeOffsArray_sum: [null, []],
          other_transfersArray: [Array<ClaimAdjustments>(), []],
          other_transfers: ['', []],
          other_writeOffsArray: [Array<ClaimAdjustments>(), []],
          Payments: [Array<PaymentDetails>(), []],
          write_off_co45_id: ['', []],
          remit_code_id: ['', []],
          is_active: [true, []],
          group_code: ['', []],
          reason_code: ['', []],
          created: ['', []],
          payment_by_name: ['', []],
          payment_by: ['', []],
          created_by_name: ['', []],
          Is_edit: ['', []],
          patient_balance: ['', []],
          plan_balance: ['', []],
          otherTransfers_codes: ['', []],
          otherWriteOff_codes: ['', []],
          ids_to_remove: ['', []],
          next_responsible_party: ['', []],
          is_denied: [false, []],
          other_wo_amount: ['', []],
          other_pr_amount: ['', []],
          is_show_denial: [false, []],
          transaction_type: ['', []],
          is_other_wo_adjustment: [false, []],
          is_other_pr_adjustment: [false, []],
          is_refund: [false, []],
          is_sliding_discount: [false, []],
          is_reversal: [false, []],
          is_show_reversal: [false, []],
          is_era_posted: [false, []],
          expected_fee: ['', []],
        })
      );
    }

  }

  fillPaymentHeader(patient_payment_id, isGetBalance = false) {
    this.payment_id = patient_payment_id;
    this.setEdit(patient_payment_id);
    let payment = this.ChargePayments.filter(p => p.id == patient_payment_id);
    if (payment.length > 0) {
      payment = payment[0];
      this.form.id.setValue(patient_payment_id);
      //this.form.pid.setValue( payment.pid);
      this.form.appointment_id.setValue(payment.appointment_id);
      this.form.encounter_id.setValue(payment.encounter_id);
      //this.form.billing_charge_id.setValue( payment.billing_charge_id);
      this.form.payment_batch_id.setValue(payment.payment_batch_id);
      var pay_date = this.dateParser.parse(payment.payment_date);
      this.form.payment_date.setValue(pay_date);
      var created_date = this.dateParser.parse(payment.created);
      this.form.created.setValue(created_date);

      // Check If there is no Insurance Plan in Payment By look then add object 
      // to show Payment by Insurance Plan name on Control
      if(this.PatientInsuranceList.filter(p=>p.insurance_id==payment.payment_by).length<=0){
        var Item = { 
          insurance_id: payment.payment_by, 
          plan_id: "",
          plan_name: payment.responsible_party +" - " + payment.payment_by_name, 
          responsible_party:payment.responsible_party,
          type:payment.responsible_party,  
       };
       this.PatientInsuranceList.push(Item);
      }
      this.form.payment_by.setValue(payment.payment_by);
      // this.form.payment_by.disable();
      this.form.responsible_party.setValue(payment.responsible_party);
      this.setNextResponsibility(payment.payment_by, payment.next_responsibility_id, isGetBalance);
      this.form.claim_control_number.setValue(payment.claim_control_number);
      this.form.interest_amount.setValue(payment.interest_amount);
      this.setBillingClaim(payment.billing_claim_id);
      this.form.cross_over.setValue(payment.cross_over == 'true' || payment.cross_over == true ? true : false );
      this.form.payment_type_id.setValue(payment.payment_type_id);
      this.selectedPaymentMethod(payment.payment_type_id);
      // when Method is Allocate from Advance Payments 
      // in Edit Mode Disable Payment Method
      var method = this.getPaymentMethodTitle(payment.payment_type_id);
      // if (method.toLocaleLowerCase() == "allocate_from_advance" || method.toLocaleLowerCase() == "allocate_from_copay") {
      //   this.form.payment_type_id.disable();
      // }
      this.form.payment_type_id.disable();
      this.form.comments.setValue(payment.comments);
      this.form.bank.setValue(payment.bank);
      this.form.check_number.setValue(payment.check_number);
      var chk_date = this.dateParser.parse(payment.check_date);
      this.form.check_date.setValue(chk_date);
      this.form.card_number.setValue(payment.card_number);
      this.form.card_type_id.setValue(payment.card_type_id);
      this.form.card_type.setValue(payment.card_type);
      var exp_date = this.dateParser.parse(payment.card_expiry_date);
      this.form.card_expiry_date.setValue(exp_date);
      this.form.payment_batch_id.setValue(payment.payment_batch_id);
      if(payment.payment_batch_id && payment.payment_batch_id!="0"){
        this.getPaymentBatch(null,payment.payment_batch_id);
      }


    }
  }

  editAllPaymentsOfHeader(payment_id) {
    this.PaymentProcedureControlsArr.controls.forEach((charge, i) => {
      charge.get("Payments").value.forEach((element, index) => {
        if (element.patient_payment_id == payment_id) {
          // condition to avoid extra call of get balance.
          this.editPayment(i, element);
        }
      });
    });
  }

  clearAllCpts() {
    this.PaymentProcedureControlsArr.controls.forEach(element => {
      element.get("id").setValue('');
      element.get("allowed").setValue('');
      element.get("paid").setValue('');
      element.get("co_insurance").setValue('');
      element.get("copay").setValue('');
      element.get("deductables").setValue('');
      element.get("write_off_co45_amount").setValue('');
      element.get("other_transfersArray_sum").setValue('0.00');
      element.get("other_writeOffsArray_sum").setValue('0.00');
      element.get("other_transfers").setValue('');
      element.get("other_transfersArray").setValue([]);
      element.get("other_writeOffsArray").setValue([]);
      element.get("comments").setValue('');
      element.get("Payments").value.forEach(element => {
        if (element.ledger_account_name != PaymentLedgers.Copay)
          element.Is_edit = false;

        //element.balance
      });
    });
  }

  fillFromEOB() {
    // Header

    this.paymentsParameters.claim;
    this.form.payment_date.setValue(this.getToday());
    this.form.created.setValue(this.getToday());
    if(this.paymentsParameters.claim['insurance_id'] && this.paymentsParameters.claim['insurance_id'] > 0)
    {
      var Item = { 
                   insurance_id: this.paymentsParameters.claim['insurance_id'], 
                   plan_id: this.paymentsParameters.claim['plan_id'],
                   plan_name:this.paymentsParameters.claim['responsible_party'] + " - " +this.paymentsParameters.claim['plan_name'], 
                   responsible_party:this.paymentsParameters.claim['responsible_party'],
                   type:this.paymentsParameters.claim['responsible_party'],  
                };
      if(this.PatientInsuranceList.filter(p=>p.insurance_id==Item.insurance_id && p.plan_id==Item.plan_id).length<=0){
         this.PatientInsuranceList.push(Item);
      }
      this.form.payment_by.setValue(this.paymentsParameters.claim['insurance_id']);
      this.getProceduresBalances();
    }

    if(this.paymentsParameters.claim['next_responsible_insurance_id'] && this.paymentsParameters.claim['next_responsible_insurance_id']  != 0)
    {
      var Item = { 
                   insurance_id: this.paymentsParameters.claim['next_responsible_insurance_id'], 
                   plan_id: this.paymentsParameters.claim['next_responsible_plan_id'],
                   plan_name:this.paymentsParameters.claim['next_responsible_party'] + " - " + this.paymentsParameters.claim['next_responsible_plan_name'], 
                   responsible_party:this.paymentsParameters.claim['next_responsible_party'], 
                   type:this.paymentsParameters.claim['next_responsible_party'],   
                };
      this.nextResponsibilityArray.push(Item);
      this.form.next_responsibility_id.setValue(Item);
    }
   

    this.form.claim_control_number.setValue(this.paymentsParameters.claim['icn']);
    this.form.interest_amount.setValue(this.paymentsParameters.claim['interest_amount']);
    this.form.cross_over.setValue(this.paymentsParameters.claim['cross_over']);
    this.form.payment_type_id.setValue(this.paymentsParameters.claim['payment_type_id']);
    this.form.era_claim_id.setValue(this.paymentsParameters.claim['claim_id']);
    this.setBillingClaim(this.paymentsParameters.claim['billing_claim_id']);
    this.selectedPaymentMethod(this.paymentsParameters.claim['payment_type_id']);
    this.form.check_number.setValue(this.paymentsParameters.cheque['cheque_no']);
    var chk_date = this.dateParser.parse(this.paymentsParameters.cheque['cheque_date']);
    this.form.check_date.setValue(chk_date);

    this.form.payment_batch_id.setValue(this.paymentsParameters.cheque['payment_batch_id']);
    this.form.batch_number.setValue(this.paymentsParameters.cheque['batch_number']);
    this.form.check_amount.setValue(this.paymentsParameters.cheque['check_amount']);

    var chk_deposit_date = this.paymentsParameters.cheque['deposit_date']? this.shareData.convertDate(this.paymentsParameters.cheque['deposit_date'],false,'Y-M-D','MM/DD/YYYY') : '';
    this.form.check_deposit_date.setValue(chk_deposit_date);
    this.form.check_deposit_method.setValue(this.paymentsParameters.cheque['deposit_method_title']);


    this.form.batch_paid_amount.setValue(this.paymentsParameters.cheque['batch_paid_amount']);
    this.form.check_unpaid_amount.setValue(this.paymentsParameters.cheque['check_unpaid_amount']);
    this.setUnpaidAmountForValidation();

    // Procedure
    var notMatchedProcedures = [];
    var MatchedProcedures = [];
    this.paymentsParameters.procedureList.forEach((procedure, i) => {
      var cpt = this.form.ProcedurePayment.value.filter(p => p.billing_charge_procedure_id == procedure.procedure_charge_id);
      if (cpt.length > 0) {
        cpt = cpt[0];
        var index = this.form.ProcedurePayment.value.indexOf(cpt);
        MatchedProcedures.push({ index : index , cpt: procedure });
        this.PaymentProcedureControlsArr.at(index).get("allowed").setValue(procedure['allowed']);
        this.PaymentProcedureControlsArr.at(index).get("paid").setValue(procedure['provider_paid_amount']);
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").setValue(procedure['co_insurance']);
        this.PaymentProcedureControlsArr.at(index).get("copay").setValue(procedure['copay']);
        this.PaymentProcedureControlsArr.at(index).get("deductables").setValue(procedure['deductables']);
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValue(procedure['writeOff']);
        this.PaymentProcedureControlsArr.at(index).get("otherTransfers_codes").setValue('');
        this.PaymentProcedureControlsArr.at(index).get("otherWriteOff_codes").setValue('');
        this.PaymentProcedureControlsArr.at(index).get("billing_charge_procedure_id").setValue(cpt.billing_charge_procedure_id);
        this.PaymentProcedureControlsArr.at(index).get("is_other_wo_adjustment").setValue(false);
        this.PaymentProcedureControlsArr.at(index).get("is_other_pr_adjustment").setValue(false);
        var writeOffs = [];
        var writeOff_amount = 0;
        procedure['other_writeOffs'].forEach(element => {
          if(element.group_code =='CO' && element.reason_code =='45')// do not include writeoff because it has separate field.
             return;  
         
          var amount = procedure['is_denied'] ? element.other_amount : element.amount;
          var adjustment = new ClaimAdjustments('', element.group_code, element.reason_code, amount)
          writeOff_amount += parseFloat(amount);
          writeOffs.push(adjustment);
          
        });
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").setValue(writeOff_amount.toFixed(2));
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray").setValue(writeOffs);

        var transfers = [];
        var transfer_amount= 0;
        procedure['other_transfers'].forEach(element => {
          if(element.group_code =='PR' && element.reason_code =='3') //do not include copay because it has separate field.
             return;  

          var amount = procedure['is_denied'] ? element.other_amount : element.amount;
          var adjustment = new ClaimAdjustments('', element.group_code, element.reason_code, amount);
          transfer_amount += parseFloat(amount);
          transfers.push(adjustment);
          
        });

        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").setValue(transfer_amount.toFixed(2));
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray").setValue(transfers);

        // Set Is denial if there is null then recheck and set.
        if(procedure['is_denied'] == true || procedure['is_denied'] == false){
          var $this = this;
          setTimeout(function(){
            for(let k=0;k< $this.PaymentProcedureControlsArr.length;k++){
              let payCtrlVal = $this.PaymentProcedureControlsArr.at(k).value;
              if((procedure['cpt'] == payCtrlVal['cpt_code']) && (procedure['procedure_charge_id'] == payCtrlVal['billing_charge_procedure_id'])){
                $this.PaymentProcedureControlsArr.at(k).get("is_denied").setValue(procedure['is_denied'],{ emitEvent: false });
                $this.PaymentProcedureControlsArr.at(k).get("is_show_denial").setValue(procedure['is_denied'],{ emitEvent: false });
                break;
              }
            }
            
          },500);
          
        }
        else{
          var $this = this;
          setTimeout(function(){
            for(let k=0;k< $this.PaymentProcedureControlsArr.length;k++){
              let payCtrlVal = $this.PaymentProcedureControlsArr.at(k).value;
              if((procedure['cpt'] == payCtrlVal['cpt_code']) && (procedure['procedure_charge_id'] == payCtrlVal['billing_charge_procedure_id'])){
                $this.setIsDenial($this.PaymentProcedureControlsArr.at(k));
                break;
              }
            }
          },500);
        }
      }
      else{
        notMatchedProcedures.push({ index : i , cpt: procedure });
      }
      
    });
    

    // Remove Not matching procedures.
    this.PaymentProcedureControlsArr.controls.forEach((ctr,i) => {
        var procedure = MatchedProcedures.filter(p=>p.cpt.procedure_charge_id==ctr.get('billing_charge_procedure_id').value);
        if(procedure.length<=0){
          this.PaymentProcedureControlsArr.removeAt(i);
        }
    });

    // Disable Whole Screen and Show Alert to User.
    if(notMatchedProcedures.length>0){
      this.IsError = true;
      this.IsViewOnly = true;
      this.paymentForm.disable();
    }

  }

  editPaymentWrapper(index, payment) {
    this.clearAllCpts();
    this.billing_charge_procedure_id = payment.billing_charge_procedure_id;
    // If there is a diffrent header selected then load all current Payments
    if (this.payment_id != payment.patient_payment_id) {
      this.editAllPaymentsOfHeader(payment.patient_payment_id);
    }
    else {
      this.editPayment(index, payment);
    }

  }
  editPayment(index, payment, isGetBalance = true) {
    var PaymentsObj = Object.assign([], this.PaymentProcedureControlsArr.at(index).get("Payments").value);
    payment.Payments = PaymentsObj;
    payment.Payments.forEach(element => {
      if (element.ledger_account_name != PaymentLedgers.Copay)
        element.Is_edit = element.id == payment.id;

      element.balance = payment.balance; // remain same that will be fetched by header.

      // Set Other Transfers and Other WritOffs in case of Denial.
      if(element.is_denied){
        element.other_writeOffsArray_sum = this.getSumOfOtherWritOffDenied(element);
        element.other_transfersArray_sum = this.getSumOfOtherTrasnfersDenied(element);
      }

    });
    this.PaymentProcedureControlsArr.at(index).setValue(payment);
    this.fillPaymentHeader(payment.patient_payment_id, isGetBalance);
  }

  addPatientPayment() {
    this.DestroyWrapper();
    this.searchChargeWithPayments(true);
  }

  private getPayment(payment_id) {
    return this.ChargePayments.filter(p => p.id == payment_id);
  }

  private getCPTPaymentByCode(payment_id, billing_charge_procedure_id, group_code, reason_code, IsRow = false) {
    var item = null;
    this.getPayment(payment_id).filter(element => {
      element.BillingChargePaymentsDetails.forEach(p => {
        if (p.patient_payment_id == payment_id &&
          p.billing_charge_procedure_id == billing_charge_procedure_id &&
          p.group_code == group_code && p.reason_code == reason_code) {

            p.paid_amount_debit = this.getAmount(p.paid_amount_debit,p.paid_amount_credit);

          item = p;
          return;
        }
      });
    });

    return IsRow ? item : item ? item.paid_amount_debit : "";
  }
  private getCodesOfOtherTrasnfers(paidRow) {
    var codes = "";
    var list = this.getOtherTrasnfers(paidRow);
    list.forEach((element, index) => {
      codes += element.group_code + "-" + element.reason_code;
      if (index != (list.length - 1))
        codes += " , ";
    });
    return codes;
  }
  private getSumOfOtherTrasnfers(paidRow) {
    var amount = 0;
    this.getOtherTrasnfers(paidRow).forEach(element => {
      if(element.amount){
        amount += parseFloat(element.amount);
      }else{
        amount += parseFloat(element.other_amount);
      }
    });
    return amount.toFixed(2);
  }
  private getSumOfOtherTrasnfersDenied(payment) {
    var amount = 0;
    payment.other_transfersArray.forEach(element => {
      if(payment.is_other_pr_adjustment){
        amount += parseFloat(element.amount);
      }else{
        //Scenario:
        //If We take writeoff full amount and take PR Transfer 0
        //and save the entry as denied , but on edit toggle not show and disappear.
        //The Reason other_amount is undefined due to which sum of other transfer got undefined,
        //Then in denial Rule func sum of writeoff and sum of other transfer also got undefined
        //Causing toggle to disappear.
        element.other_amount = isNaN(element.other_amount)? 0 : element.other_amount;
        amount += parseFloat(element.other_amount);
      }
    });
    return amount.toFixed(2);
  }

  private getSumOfOtherWritOffDenied(payment) {
    var amount = 0;
    payment.other_writeOffsArray.forEach(element => {
      if(payment.is_other_wo_adjustment)
        amount += parseFloat(element.amount);
      else
        amount += parseFloat(element.other_amount);
    });
    return amount.toFixed(2);
  }

  private getOtherTrasnfers(paidRow) {
    if (paidRow.other_transfers){
      var transfers = JSON.parse(paidRow.other_transfers);
      if(paidRow['is_denied']){
        if(Array.isArray(transfers)){
          transfers.forEach(element => {
            element['other_amount'] = element['other_pr_amount'];
          });
        }

      }
      return Array.isArray(transfers)? transfers : [];
    }
    else
      return [];
  }

  private getIsAdjustmentFromOtherTransfers(paidRow) {
    var is_other_adjustment = false;
    if (paidRow.other_transfers){
      var transfers = JSON.parse(paidRow.other_transfers);
      if(Array.isArray(transfers)){
        transfers.forEach(element => {
          if(element['is_other_pr_adjustment'])
          {
             is_other_adjustment = true;
             return;
          }
        });
      }
      
    }
    return is_other_adjustment;
  }


  private getCodesOfOtherWriteOffs(payment_id, billing_charge_procedure_id) {
    var codes = "";
    var list = this.getOtherWriteOffs(payment_id, billing_charge_procedure_id);
    list.forEach((element, index) => {
      codes += element.group_code + "-" + element.reason_code;
      if (index != (list.length - 1))
        codes += " , ";
    });
    return codes;
  }

  private getIdsToRemove(id, writoff, payment_id, billing_charge_procedure_id,pr45) {

    id += writoff ? "," + writoff.id : '';
    this.getOtherWriteOffs(payment_id, billing_charge_procedure_id).forEach(element => {
      if (element)
        id += "," + element.id;
    });

    // Include PR 45 id to delete with Paid row.
    if(pr45 && pr45.id){
      id += "," + pr45.id;
    }
    return id;
  }

  private getSumOfOtherWriteOffs(payment_id, billing_charge_procedure_id) {
    var amount = 0;
    this.getOtherWriteOffs(payment_id, billing_charge_procedure_id).forEach(element => {
      if(element.amount){
        amount += parseFloat(element.amount);
      }else{
        amount += parseFloat(element.other_amount);
      }
    });
    return amount.toFixed(2);
  }

  private getOtherWriteOffs(payment_id, billing_charge_procedure_id) {
    var Items: Array<ClaimAdjustments> = [];
    this.getPayment(payment_id).filter(item => {
      item.BillingChargePaymentsDetails.filter(element => {
        if (element.billing_charge_procedure_id == billing_charge_procedure_id
          && element.group_code && element.reason_code
          && this.WriteOffGroupCodes.indexOf(element.group_code) == -1
          && this.WriteOffReasonCodes.indexOf(element.reason_code) == -1) {
            if(element.reason_code != '45' || (element.reason_code == '45' && element.group_code != 'CO' && element.group_code != 'OTH')){
              element.paid_amount_debit = this.getAmount(element.paid_amount_debit,element.paid_amount_credit);

              var adj = new ClaimAdjustments(element.id, element.group_code, element.reason_code, element.paid_amount_debit);
              //is_denied bit is not working properly ie. if one row is is_denied and we then if create a new is_denied
              //payment row then new row will be saved but old one will be reverted from true to false.
              //that's why we have to compare the amount values first we will check paid_amount_debit
              //if it's exist then we will use itif not then we will check other_wo_amount.
              if(!element.paid_amount_debit && element.other_wo_amount){
                  adj.amount = element.other_wo_amount;
                  adj.other_amount = element.other_wo_amount;

                // if(element['is_denied']){
                //   adj.amount = element.other_wo_amount;
                // }else{
                //   adj.other_amount = element.other_wo_amount;
                // }
              }
              adj['is_denied'] = element['is_denied'];
              Items.push(adj);
            }
        }
      });
    });

    return Items;
  }

  private getIsAdjustmentFromOtherWriteOffs(payment_id, billing_charge_procedure_id) {
    var is_other_wo_adjustment = false;
    this.getPayment(payment_id).filter(item => {
      item.BillingChargePaymentsDetails.filter(element => {
        if (element.billing_charge_procedure_id == billing_charge_procedure_id
          && element.group_code && element.reason_code
          && this.WriteOffGroupCodes.indexOf(element.group_code) == -1
          && this.WriteOffReasonCodes.indexOf(element.reason_code) == -1) {
            if(element.reason_code != '45' || (element.reason_code == '45' && element.group_code != 'CO' && element.group_code != 'OTH')){
              if(element.is_other_wo_adjustment)
              {
                is_other_wo_adjustment = true;
                return;
              }
            }
        }
      });
    });

    return is_other_wo_adjustment;
  }

  private getCPTPaidRows(payment_id, billing_charge_procedure_id): Array<PaymentDetails> {
    var items = Array<PaymentDetails>();
    this.getPayment(payment_id).filter(element => {
      element.BillingChargePaymentsDetails.forEach(p => {
        if (p.patient_payment_id == payment_id &&
          p.billing_charge_procedure_id == billing_charge_procedure_id &&
          (p.ledger_account_name == PaymentLedgers.InsurancePayment || 
            p.ledger_account_name == PaymentLedgers.PatientPayment || 
            p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund || 
            p.ledger_account_name == PaymentLedgers.PatientPaymentRefund|| 
            p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount||
            p.ledger_account_name == PaymentLedgers.FinanceCharges)
        ) {

          p.paid_amount_debit = this.getAmount(p.paid_amount_debit,p.paid_amount_credit);

          items.push(p);
          return;
        }
      });
    });
    return items;
  }

  private getCopayRow(payment_id, billing_charge_procedure_id,ledgerName): PaymentDetails {
    var item = null;
    let sum_of_total_amount = 0;
    let amount_field_key = ledgerName == PaymentLedgers.Copay? 'paid_amount_debit' : 
    (ledgerName == PaymentLedgers.CopayVoid || ledgerName == PaymentLedgers.CopayRefund)?'paid_amount_credit' : '';
    this.getPayment(payment_id).map(pay=> {
      sum_of_total_amount = pay.BillingChargePaymentsDetails.length > 0 ? pay.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == ledgerName ? p[amount_field_key] : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current)) : 0;
      console.log(ledgerName,sum_of_total_amount);
    });

    this.getPayment(payment_id).filter(element => {
      element.BillingChargePaymentsDetails.forEach(p => {
        if (p.patient_payment_id == payment_id &&
          p.billing_charge_procedure_id == billing_charge_procedure_id
          && p.ledger_account_name == ledgerName) {

          // Set Credit to Debit to view on Front Field.
          if((PaymentLedgers.CopayVoid != p.ledger_account_name || PaymentLedgers.CopayRefund != p.ledger_account_name))
            p.paid_amount_debit = this.getAmount(p.paid_amount_debit,p.paid_amount_credit);

          item = p;
          return;
        }
      });
    });
    if(item){
      item['sum_of_total_amount'] = sum_of_total_amount;
    }
    return item;
  }
  public get form() {
    return this.paymentForm.controls;
  }
  private get PaymentProcedureControlsArr(): FormArray {
    return this.paymentForm.get('ProcedurePayment') as FormArray;
  };
  private get OtherTrasnferAdjustementsControlsArr(): FormArray {
    return this.otherTransfersForm.get('ClaimAdjustments') as FormArray;
  };

  getAmount(debit,credit){
    debit = Number(debit)>0 ? debit : 0;
    credit = Number(credit)>0 ? credit : 0;
    return parseFloat(debit) - parseFloat(credit);
  }

  // to get or set value for charge procedure items
  private chargeProcedureItemValue(id, ctr, value: string = '', canSetEmpty: boolean = false): any {

    var re_value = '';
    for (var i = 0; i < this.PaymentProcedureControlsArr.length; i++) {
      if (this.PaymentProcedureControlsArr.at(i).get('id').value == id) {
        re_value = this.PaymentProcedureControlsArr.at(i).get(ctr).value;
        if (canSetEmpty || value) // set control value if it's not empty
          this.PaymentProcedureControlsArr.at(i).get(ctr).patchValue(value)
        break;
      }
    }
    return re_value;
  };

  setValidatorForNextResponsibility(is_required = false, set_next_responsibility = true) {
    this.form.next_responsibility_id.clearValidators();
    //this.form.next_responsibility_id.disable();

    // if(this.form.payment_by.value !=-1 )
    //    this.form.next_responsibility_id.setValue(null);

    if (is_required) {

      this.form.next_responsibility_id.setValidators([Validators.required]);
      this.form.next_responsibility_id.setErrors({ required: true });
      this.form.next_responsibility_id.enable();

      if(set_next_responsibility){
        let payment_by = this.form.payment_by.value;
        var index = this.PatientInsuranceList.findIndex(p => p.insurance_id == payment_by);
        if(this.nextResponsibilityArray[index+1]){
          this.form.next_responsibility_id.setValue(this.nextResponsibilityArray[index+1]);
        }
      }
    }
    this.form.next_responsibility_id.updateValueAndValidity();
  }

  setNextResponsibility(insurance_id, next_responsibility_id = "", isGetBalance = false,is_user_change=false) {
    this.nextResponsibilityArray = [];
    this.form.next_responsibility_id.setValue(null);
    this.form.next_responsibility_id.enable();

    if (insurance_id) {
      if (insurance_id == -1) {
        this.setValidatorForNextResponsibility(false);
        this.form.next_responsibility_id.disable();
        var Item = { insurance_id: -1, plan_name: 'Patient' };
        this.nextResponsibilityArray.push(Item);
        this.form.next_responsibility_id.setValue(Item);
        this.DisableEnableChargeControls(false);
        this.paymentByPlan = {
          id:-1,
          name:"Patient"
        }
      }
      else {

        var selected_insurance = this.PatientInsuranceList.filter(p=>p.insurance_id == insurance_id);
        if(selected_insurance && selected_insurance.length>0){
          this.paymentByPlan = {
            id:selected_insurance[0].plan_id,
            name: selected_insurance[0].plan_name
          }
        }
        

        this.setValidatorForNextResponsibility(true);
        this.form.next_responsibility_id.enable();
        this.DisableEnableChargeControls(true);

        //IF Method was Allocate from Advances then set Method to Cash for insurance Selection
        // if (this.form.method.value && this.form.method.value.toLocaleLowerCase() == "allocate_from_advance") {
        //   this.paymentForm.get("payment_type_id").setValue("1");
        //   this.selectedPaymentMethod("1");
        // }


        var index = this.PatientInsuranceList.findIndex(p => p.insurance_id == insurance_id);
//index + 1
        for (var i = 0; i < this.PatientInsuranceList.length; i++) {
          let Item = this.PatientInsuranceList[i];
          this.nextResponsibilityArray.push(Item);
        }
        if (next_responsibility_id) {
          this.form.next_responsibility_id.setValue(
            this.PatientInsuranceList.filter(p => p.insurance_id == next_responsibility_id)[0]
          );
        }
      }

      // Get Payment By Balance for each charge.
      if (isGetBalance)
        this.getPaymentByBalance();
    }else{
      for (var i = 0; i < this.PatientInsuranceList.length; i++) {
        let Item = this.PatientInsuranceList[i];
        this.nextResponsibilityArray.push(Item);
      }
    }

    // Set WriteOff Title
    if(insurance_id && insurance_id == -1)
    {
      this.WriteOff = "WriteOff"; 
      this.WriteOffTip="WriteOff";

      // if(is_user_change){
      //   this.paymentForm.get("payment_type_id").setValue("1");
      //   this.selectedPaymentMethod("1");
      //   this.clearCheckFileds();
      // }

      // ICN is not required for patient
      this.form.claim_control_number.clearValidators();

    }
    else
    {
      if(this.current_practice!='320') //CC-28906
      {
        // ICN is  required for Insurance
        this.form.claim_control_number.setValidators([Validators.required]);
        this.form.claim_control_number.setErrors({required:true});
      }
      this.WriteOff = "W/O CO-45"; 
      this.WriteOffTip="WriteOff CO-45";

      // if(is_user_change){
      //   this.paymentForm.get("payment_type_id").setValue("2");
      //   this.selectedPaymentMethod("2");
      // }
    }

    // Update ICN Validation Settings
    this.form.claim_control_number.updateValueAndValidity({emitEvent:false});

  }

  clearCheckFileds(){

    this.form.check_number.setValue('');
    this.form.check_date.setValue('');
    this.form.check_amount.setValue('');
    this.form.batch_paid_amount.setValue('');
    this.form.batch_number.setValue('');
    this.form.bank.setValue('');
    this.form.check_deposit_date.setValue('');
    this.form.check_deposit_method.setValue('');
  }
  getPaymentByBalance() {
    this.getProceduresBalances();
  }
  DisableEnableChargeControls(IsEnable) {
    this.PaymentProcedureControlsArr.controls.forEach(element => {
      if (IsEnable) {
        element.get("allowed").enable();
        element.get("co_insurance").enable();
        element.get("copay").enable();
        element.get("deductables").enable();
      }
      else {
        element.get("allowed").setValue("");
        element.get("co_insurance").setValue("");
        element.get("copay").setValue("");
        element.get("deductables").setValue("");

        //These resetting values causing issues with toggle button and 
        // otherWOFFs popup values when Patient is Responsible So
        // commenting these lines for now 
        
        // element.get("other_transfersArray_sum").setValue("0.00");
        // element.get("other_transfersArray").setValue([]);
        // element.get("other_transfers").setValue('');
        // element.get("other_writeOffsArray_sum").setValue("0.00");
        // element.get("other_writeOffsArray").setValue([]);

        element.get("allowed").disable();
        element.get("co_insurance").disable();
        element.get("copay").disable();
        element.get("deductables").disable();
      }

    });
  }

  getProceduresBalances() {

    var paramObj = {
      params: {
        payment_by_id: this.form.payment_by.value,
        billing_charge_id: this.chargeId,
        patient_payment_id: this.payment_id,
        is_edit_mode: this.payment_id ? true : false
      }
    };

    this.settingService.getProceduresBalances(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.setCPTBalance(paramObj.params.is_edit_mode, response.data);
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  setCPTBalance(is_edit_mode, data) {
    data.final_procedures_balances.forEach(item => {
      for(let ctrl in this.PaymentProcedureControlsArr.controls){
        let index : any = ctrl;
        if (is_edit_mode && this.billing_charge_procedure_id) {
          if ((this.PaymentProcedureControlsArr.at(index).get("billing_charge_procedure_id").value == item.billing_charge_procedure_id)) {
            this.PaymentProcedureControlsArr.at(index).get("balance").setValue(parseFloat(item.balance ? item.balance : 0).toFixed(2));
            this.setRemainingBalanceSubscriptionPart2(index,true);
            console.log("New Ctrl:",index);
            break;
          }
        }
        else if (this.PaymentProcedureControlsArr.at(index).get("billing_charge_procedure_id").value == item.billing_charge_procedure_id) {
          this.PaymentProcedureControlsArr.at(index).get("balance").setValue(parseFloat(item.balance ? item.balance : 0).toFixed(2));
          this.setRemainingBalanceSubscriptionPart2(index);
          console.log("New Ctrl:",index);
          break;
        }
      }
      // this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
      //   console.log("Element:",element);
      //   console.log("index:",index);
      //   if (is_edit_mode && this.billing_charge_procedure_id) {
      //     if ((element.get("billing_charge_procedure_id").value == item.billing_charge_procedure_id)) {
      //       this.PaymentProcedureControlsArr.at(index).get("balance").setValue(parseFloat(item.balance ? item.balance : 0).toFixed(2));
      //     }
      //   }
      //   else if (element.get("billing_charge_procedure_id").value == item.billing_charge_procedure_id) {
      //     this.PaymentProcedureControlsArr.at(index).get("balance").setValue(parseFloat(item.balance ? item.balance : 0).toFixed(2));
      //   }
        
      // });

    });
  }

  // getInsuranceTypeUtilities() {
  //   var paramObj = { params: { cache: true } };
  //   this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res => {
  //     var response = res['response'];
  //     if (response.code == 0) {
  //       this.claimInsuranceList = response.data;
  //     } else {
  //       this.toasterService.error(response.msg);
  //     }
  //   }, err => {
  //     this.toasterService.error(err.message);
  //   });
  // }

  getReasonCodesUtilities() {

    var paramObj = { params: { cache: true } };
    this.settingService.getClaimAdjustmentReasonCodesUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimAdjustmentReasonCodes = [];
        response.data.forEach(element => {
          if (this.IsWriteOff) {
            if (this.WriteOffReasonCodes.indexOf(element.option_id) == -1)
              this.claimAdjustmentReasonCodes.push(element);
          }
          else {
            if (this.OtherTrasnfersReasonCodes.indexOf(element.option_id) == -1)
              this.claimAdjustmentReasonCodes.push(element);
          }
        });

      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getGroupCodesUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getClaimAdjustmentGroupCodesUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimAdjustmentGroupCodes = [];
        response.data.forEach(element => {
          if (this.IsWriteOff) {
            if (this.WriteOffGroupCodes.indexOf(element.option_id) == -1)
              this.claimAdjustmentGroupCodes.push(element);
          }
          else {
            if (this.OtherTrasnfersGroupCodes.indexOf(element.option_id) == -1)
              this.claimAdjustmentGroupCodes.push(element);
          }
        });
        //this.current_practice!='102' && this.current_practice!='111' && this.current_practice!='387' && this.current_practice!='204' && this.current_practice!='449' && this.current_practice!='165' && this.current_practice!='450'
        //This check is basically considering all practices now for OTH
        if(this.current_practice == ''){
          let idx = this.claimAdjustmentGroupCodes.findIndex(i=>i.option_id == 'OTH');
          if(idx>-1){
            this.claimAdjustmentGroupCodes.splice(idx,1); 
          }
        }else if(this.form.payment_by.value == "-1"){
          let idx = this.claimAdjustmentGroupCodes.findIndex(i=>i.option_id == 'OTH');
          if(idx>-1){
            let OTHObj = Object.assign({},this.claimAdjustmentGroupCodes[idx]);
            this.claimAdjustmentGroupCodes = [];
            this.claimAdjustmentGroupCodes.push(OTHObj);
          }
         
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getPaymentMethodUtilities() {
    var paramObj = { params: {cache : true} };
    this.paymentMethodArray = [];
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        
        this.paymentMethodArray = Object.assign([],response.data);
        let i=0;
        let hideOptions = ['5','9'];
        while(i<this.paymentMethodArray.length){
          if(hideOptions.findIndex(ele=>ele == this.paymentMethodArray[i]['option_id'])>-1){
            this.paymentMethodArray.splice(i,1);
            i = 0;
          }else{
            i++;
          }
        }

      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getCreditCardTypeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getCreditCardTypeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.getCreditCardTypeList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getToday() {
    var d = new Date();
    var newDate = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return this.dateParser.parse(newDate);
  }

  //#region ' Advance Payment  Popup '

  // Validate paid amount with allocated amount when method is allocate from advance.
  validatePaidAmount(is_subscribe=false) {
    this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
      if(is_subscribe){
        this.unAppliedAmuntSubscription.push(element.get("paid").valueChanges.subscribe(paid => {
          this.validateForAllocateOrUnAppliedAmount(element,index);
        }));
      }
      else{
        this.validateForAllocateOrUnAppliedAmount(element,index);
      }
    });
  }

  validateForAllocateOrUnAppliedAmount(element,index){

    let remaining = this.getRemaningUnAllocatedAmount(); 
    if(remaining.total_allocated>=0){
      // When we have positive total allocated amount.
      if (remaining.allocated && parseFloat(remaining.allocated) < 0) {
        //invalid paid amount
        //This validation is causing issues , we are commenting it for now CC-55835
        // this.PaymentProcedureControlsArr.at(index).setValidators([this.lessThenValidator(element.get('paid'), this.form.allocated_amount)]);
        // this.PaymentProcedureControlsArr.at(index).updateValueAndValidity();
      }
      else {
        this.PaymentProcedureControlsArr.at(index).clearValidators();
        this.PaymentProcedureControlsArr.at(index).updateValueAndValidity();
      }    
    }
    else{
      // When we have negative total allocated amount.
        //invalid paid amount
        if(element.get('paid').value<0){
          //it's should not be less then zero and greater then total allocated amount.
          if(!element.get('is_reversal').value && (parseFloat(remaining.total_allocated.toFixed(2))>parseFloat(remaining.applied_amount.toFixed(2)) || parseFloat(remaining.applied_amount.toFixed(2))>0)){
            this.PaymentProcedureControlsArr.at(index).setValidators([this.setRangeValidator()]);
          }else{
            this.PaymentProcedureControlsArr.at(index).clearValidators();
          }
        }
        else{
          let isEdit = this.PaymentProcedureControlsArr.at(index).get("Is_edit").value;
          if(!isEdit){
            // this.PaymentProcedureControlsArr.at(index).setValidators([this.setRangeValidator()]);
          }
        }
  
        this.PaymentProcedureControlsArr.at(index).updateValueAndValidity(); 
    } 

    this.form.allocated_amount.setValue(remaining.allocated, { emitEvent: false });

  }

  getRemaningUnAllocatedAmount() {

    var  total_allocated = 0;
    var applied_amount = this.getAppliedAmount();

    if(this.selectedPayment == '2' || this.selectedPayment == '3'){
      total_allocated = this.form.check_unpaid_amount.value ? parseFloat(this.form.check_unpaid_amount.value) : 0.00 ;
    }
    else{
      this.patientAdvancePayments.Payments.forEach(item => {
        total_allocated += (item.allocated_amount? parseFloat(item.allocated_amount) :0);
      });
      this.restUnappliedPayments();
    }

    return {
      allocated: (total_allocated - applied_amount).toFixed(2),
      total_allocated: total_allocated,
      applied_amount:applied_amount
    }
    
  }

  getAppliedAmount(){

    let applied_amount = 0;
    this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
      applied_amount += parseFloat(element.get("paid").value ? element.get("paid").value : 0);
    });

    return applied_amount;

  }
  restUnappliedPayments() {
    for (let index = 0; index < this.UnappliedPayments.length; index++) {
      this.UnappliedPayments[index]["remaining_amount"] = this.UnappliedPayments[index]["amount"];
    }
  }

  openFinancialSummary(popupRef) {
    if(this.view == 'popup'){
      this.popupSettings['chargeId'] = this.chargeId;
      this.popupSettings['view'] = 'popup';
      this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    }else{
      if (this.payment_id)
        this.shareData.setLocalData("payment-data-financial-summary", { payment_id: this.payment_id });

      this.shareData.setData({ "financialSummary": this.CurrentCharge });
      if(this.Patient && this.Patient['pid']){
        this.router.navigate(['/patient/'+this.Patient['pid']+'/billing/financial-summary'], { queryParams: { id: this.chargeId, pid: this.Patient['pid'], returnTo: 'patient-payments' } });
      }
      else
      {
        if (this.returnTo && this.reason_code) {
          this.router.navigate(['/billing/financial-summary'], { queryParams: { id: this.chargeId, returnTo: this.returnTo, reason_code : this.reason_code, chargeOpenFrom: this.chargeOpenFrom } });
        }else if (this.returnTo && this.record_id) {
          this.router.navigate(['/billing/financial-summary'], { queryParams: { id: this.chargeId, returnTo: this.returnTo, record_id: this.record_id , chargeOpenFrom: this.chargeOpenFrom } });
        }
        else if (this.returnTo) {
          this.router.navigate(['/billing/financial-summary'], { queryParams: { id: this.chargeId, returnTo: this.returnTo, chargeOpenFrom: this.chargeOpenFrom } });
        }
        else {
          this.router.navigate(['/billing/financial-summary'], { queryParams: { id: this.chargeId } });
        }
      }
    }
  }

  OpenUnappliedAmount(popupRef,popupRefCopay) {

    if(this.paymentForm.controls['unapplied_amount'].value>0){

      this.addAdvancePaymentControls(this.patientAdvancePayments.Payments.length);
      this.patientAdvancePaymentsForm.patchValue(this.patientAdvancePayments);
      this.getTotalAmount(this.patientAdvancePayments.Payments);
      this.setChargeAmountSubscription();

      if(this.selectedPayment == '8')
        this.UnappliedAmountRef = this.modalService.open(popupRefCopay,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg'});
      else 
        this.UnappliedAmountRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', size: 'lg', windowClass: 'md-modal-window', keyboard: false });
      
      this.UnappliedAmountRef.result.then(() => {
        //on close
        this.resetPatientAdvancePamentsForm();
      }, () => {
        //on dismiss
        this.resetPatientAdvancePamentsForm();
      });
    }
    else{
       this.toasterService.info("There is no Unapplied amount avaliable.");
    }
    
  }

  addAdvancePaymentControls(length) {
    for (let i = 1; i < length; i++) {
      this.AdvancePaymentsArr.push(
        this.fb.group({
          id: ['', []],
          payment_date: ['', []],
          advances: [0, []],
          allocated: [0, []],
          unapplied: [0, []],
          unapplied_text: [0, []],
          allocated_amount: [0, []],
          dos: [null, []],
          appointment_date: [null, []],
          patient_name: [null, []],
          is_copay: [false, []],
          appointment_id: [null, []],
          charge_id: [null, []],
          encounter_date: [null, []],
        }));
    }
  }

  addAdvancePayments(event: Event) {
    event.preventDefault();
    let amount = 0;
    this.UnappliedPayments = [];
    var paymentObj = Object.assign({}, this.patientAdvancePaymentsForm.getRawValue());
    paymentObj.Payments.forEach((element, index) => {
      element.allocated_amount = element.allocated_amount ? element.allocated_amount : 0;
      if (Number(element.allocated_amount) > 0) {
        this.UnappliedPayments.push({
          id: element.id,
          amount: parseFloat(element.allocated_amount).toFixed(2),
          remaining_amount: parseFloat(element.allocated_amount).toFixed(2),
          is_copay: element.is_copay,
          appointment_id: element.appointment_id ? element.appointment_id : '',
          charge_id: element.charge_id,
        });
        amount += parseFloat(element.allocated_amount);
      }
      this.patientAdvancePayments.Payments[index].allocated_amount = parseFloat(element.allocated_amount).toFixed(2);
    });

    this.paymentForm.controls.allocated_amount.setValue(amount.toFixed(2));
    this.UnappliedAmountRef.close();
  }

  allocatedAmountValidation(ev, obj) {
    if (ev.target.value && parseFloat(ev.target.value) <= parseFloat(obj.get('unapplied').value)) {
      obj.get('unapplied_text').setValue(
        (parseFloat(obj.get('unapplied').value) - parseFloat(ev.target.value)).toFixed(2)
      );
      return true;
    }
    else {
      obj.get('unapplied_text').setValue(parseFloat(obj.get('unapplied').value).toFixed(2));
      ev.target.value = "";
    }

  }
  getPatientAdvancePaments() {

    var paramObj = {
      params: {
        cache: false,
        pid: this.form.pid.value,
        'use_latest': true,
        page:1,
        limit:100
      }
    };
    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res => {
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if (response.code == 0) {
        this.patientAdvancePayments = {
          id: "",
          Payments: []
        };
        let unapplied_amount = 0;
        response.data.forEach(element => {
          let allocated = (parseFloat(element.amount_paid_debit) - parseFloat(element.balance)).toFixed(2);
          var obj = new AdvancePayments(element.id, element.payment_date,
            parseFloat(element.amount_paid_debit).toFixed(2), allocated, parseFloat(element.balance).toFixed(2), parseFloat(element.balance).toFixed(2),
            element.dos,element.appointment_date,element.patient_name,false,
            element.appointment_id,element.charge_id);

            if(this.IsEdit){
              this.setAllocatedAmount(obj,false);
            }

            if(parseFloat(element.balance) > 0 || this.IsEdit)
            {
              this.patientAdvancePayments.Payments.push(obj);
              unapplied_amount += parseFloat(element.balance);
            }
            
        });
        this.paymentForm.controls.unapplied_amount.setValue(unapplied_amount.toFixed(2));
        this.form.allocated_amount.setValue(0.00);

      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  resetPatientAdvancePamentsForm() {
    this.patientAdvancePaymentsForm.reset();
    this.clearPatientAdvancePaymentsForm();
    this.unsubscribeTotalAmount();
  }

  clearPatientAdvancePaymentsForm() {
    let i = 1;
    while (i < this.AdvancePaymentsArr.length) {
      this.AdvancePaymentsArr.removeAt(i);
      i = 1;
    }
  }

  unsubscribeTotalAmount() {
    if (this.totalAmountSubscription) {
      this.totalAmountSubscription.unsubscribe();
    }
  }
  unsubscribeUnAppliedAmunt() {
    if (this.unAppliedAmuntSubscription.length > 0) {
      this.unAppliedAmuntSubscription.forEach(element => {
        element.unsubscribe();
      });
    }
  }

  setChargeAmountSubscription() {

    this.totalAmountSubscription = this.AdvancePaymentsArr.valueChanges.subscribe(payments => {
      this.getTotalAmount(payments);
    });
  }

  getTotalAmount(payments) {
    var total = 0;
    payments.forEach((item) => {

      if (!item.allocated_amount) {
        item.allocated_amount = 0;
      }
      else if(item.allocated_amount && parseFloat(item.allocated_amount) > parseFloat(item.unapplied)){
        item.allocated_amount = 0;
      }
      total += parseFloat(item.allocated_amount);
    });
    this.patientAdvancePaymentsForm.get("total_amount").setValue(Number(total).toFixed(2));
  }
  //#endregion ' Advance Payment  Popup '

  //#region ' Transfer Popup '

  addTransferControl() {
    var ctr = this.fb.group({
      id: ['', []],
      group_code: [null, [Validators.required]],
      reason_code: [null, [Validators.required]],
      amount: [null, [Validators.required]],
      IsNew: [true, []]
    });
    this.TransferControlsArr.push(ctr);
  }

  addTransferControls(length) {

    for (let i = 1; i < length; i++) {
      this.addTransferControl();
    }
    return this.TransferControlsArr.length - 1;
  }

  removeTransferControl(index) {

    this.TransferControlsArr.removeAt(index);
    return this.TransferControlsArr.length - 1;
  }

  setIsNew(value) {
    this.otherTransfersForm.controls.ClaimAdjustments['controls'].forEach(element => {
      element.controls.IsNew.value = value;
    });
  }
  private get TransferControlsArr(): FormArray {
    return this.otherTransfersForm.get('ClaimAdjustments') as FormArray;
  };

  viewOtherTransfer(popupRef, isWriteOff, id,is_other_adjustment=false,is_denied=false,i) {
    var method = this.getPaymentMethodTitle(this.selectedPayment);
    // when payment by is patient it is not allowed to add. 
    if(this.form.payment_by.value == "-1"){
      if(method && (method.toLocaleLowerCase() == 'allocate_from_advance' || method.toLocaleLowerCase() == 'allocate_from_copay')){
        return;
      }else{
        if(!isWriteOff){
          return;
        }
      }
    }


    this.IsWriteOff = isWriteOff;

    if(is_denied)
       this.otherTransfersForm.get('is_other_adjustment').enable();
    else{
      this.otherTransfersForm.get('is_other_adjustment').disable();
      //is_other_adjustment = false;
    }
      

    var Items = [];

    this.getReasonCodesUtilities();
    this.getGroupCodesUtilities();
    this.getOthAdjustmentReasonCodes();

    Items = this.chargeProcedureItemValue(id, this.controlName);
    this.fillOtherTransfer(id, Items,is_other_adjustment);
    this.otherTransfersModalRef =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    this.otherTransfersModalRef.result.then(() => {
      //on close
      this.resetOtherTransfersForm();
    }, () => {
      //on dismiss
      this.resetOtherTransfersForm();
    });

  }

  fillOtherTransfer(id, Items,is_other_adjustment) {
    var ItemsArray: Array<ClaimAdjustments> = [];
    Items.forEach((element,idx) => {
      var amount = element.amount;
      if(element.other_amount>0)
          amount = element.other_amount; // Show Other Transfer or Other WriteOff Amount in case of Denial.

      var AdjustmentsObj = new ClaimAdjustments(element.id, element.group_code, element.reason_code, amount);
      ItemsArray.push(AdjustmentsObj);

      //Populating selected groupwise reason codes.
      let evtObj = Object.assign({},AdjustmentsObj);
      evtObj['option_id'] = element.group_code;
      this.onGroupCodeChange(evtObj,idx);
    });

    this.addTransferControls(ItemsArray.length);
    this.otherTransfersForm.patchValue({ id: id, ClaimAdjustments: ItemsArray,is_other_adjustment:is_other_adjustment });
  }

  resetOtherTransfersForm() {
    this.otherTransfersForm.reset();
    this.clearOtherTransfersForm();
    this.otherTransfersformSubmitted = false;
  }

  clearOtherTransfersForm() {
    let i = 1;
    while (i < this.TransferControlsArr.length) {
      this.TransferControlsArr.removeAt(i);
      i = 1;
    }
  }

  saveOtherTransfers() {
    this.setIsNew(false);
    this.otherTransfersformSubmitted = true;
    if (this.otherTransfersForm.valid) {
      var otherTransfers = Object.assign({}, this.otherTransfersForm.getRawValue());
      this.PaymentProcedureControlsArr.controls.forEach((element,i) => {
        if (element.get("id").value == otherTransfers.id) {
          let selfObj = this;
          // set is_other_adjustment for each transfer
          otherTransfers.ClaimAdjustments.forEach(item => {
            item['is_other_pr_adjustment'] = otherTransfers.is_other_adjustment;
          });
          let oldAdjData = element.get(selfObj.controlName).value;
          
          element.get(selfObj.controlName).patchValue(otherTransfers.ClaimAdjustments);
          element.get(selfObj.IsAdjustmentControlName).patchValue(otherTransfers.is_other_adjustment);
          var sum_ = selfObj.OtherTrasnferAdjustementsControlsArr.controls.map(
            p => p.get('amount').value ? parseFloat(p.get('amount').value) : 0
          ).reduce((sum, current) => sum + current);

          element.get(selfObj.controlName + "_sum").patchValue(sum_.toFixed(2));

          // Set Is Denial Bit and hide show Toggle button of denial
          selfObj.setIsDenial(element,true);
          if(element.get('is_denied').value){
            //In case of is denied other_wo_amount was resetting to zero in case of edit any payment
            //it should not be reset CC-45390
            otherTransfers.ClaimAdjustments.forEach(item => {
              item['other_amount'] = item.amount;
            });
            element.get(selfObj.controlName).patchValue(otherTransfers.ClaimAdjustments);
          }
          if(selfObj.controlName == "other_writeOffsArray"){
            let newAdjData = otherTransfers.ClaimAdjustments.slice();
            for(let i=0;i<oldAdjData.length;i++){
              if(oldAdjData[i]['id']){
                  let adjDeleted = true;
                  for(let j=0;j<otherTransfers.ClaimAdjustments.length;j++){
                    if(oldAdjData[i]['id'] == otherTransfers.ClaimAdjustments[j]['id']){
                      adjDeleted = false;
                    }
                  }
                  if(adjDeleted){
                    oldAdjData[i]['is_active'] = false;
                    oldAdjData[i]['is_deleted'] = true;
                    newAdjData.push(oldAdjData[i]);
                  }
              }
            }
            element.get(selfObj.controlName).patchValue(newAdjData);
          }
          selfObj.setRemainingBalanceSubscriptionPart2(i);
          return;
        }

      });
      this.otherTransfersModalRef.close();
    }
  }
  checkIsDenialRule(element){
    // Check if sum of Other PR and sum of Other Writoff = to balance
    // then it is a denial we have to show denial option for that CPT row
    var total = parseFloat(element.get("other_writeOffsArray_sum").value) + parseFloat(element.get("other_transfersArray_sum").value);
    // CO 24 other write off  will not be considered as denial CC-31054
    if(total>0 && this.isPlanCapitation())
        total = total - this.getCo24Value(element);
        
    var balance = parseFloat(element.get("balance").value);
    var charge_amount = parseFloat(element.get("charge_amount").value);
    
    var is_any_amount = false;
    if ( element.get("paid").value > 0
      || element.get("co_insurance").value > 0
      || element.get("copay").value > 0
      || element.get("deductables").value > 0
      || element.get("write_off_co45_amount").value > 0
    ) {
      is_any_amount = true;
    }
    let is_denied = false;
    // If there is any amount in paid.co_insurance,copay,deductables it is not denied.
    // If paid amount is zero and we have any other code excluding (PR 01, 02, 03) Either its PR or Adjustment codes with combination of CO-45 or PR-45, we will consider it as denial. 
    // If there is Only CO 45 then it's an adjustment.
    // || (!this.areLiabilities(element) && (parseFloat(element.get("other_transfersArray_sum").value) > 0 || parseFloat(element.get("other_writeOffsArray_sum").value) > 0 || this.WriteOffCondition(element)))
    if((is_any_amount == false && total && charge_amount && total.toFixed(2) == charge_amount.toFixed(2))){
      is_denied = true;
    }
    else{
      is_denied = false;
    }
    return is_denied;
  }
  setIsDenial(element,is_emitEvent=false)
  {
      if(this.checkIsDenialRule(element)){
        element.get("is_denied").patchValue(true, { emitEvent: is_emitEvent });
        element.get("is_show_denial").patchValue(true, { emitEvent: is_emitEvent });
      }else{
        element.get("is_denied").patchValue(false, { emitEvent: is_emitEvent });
        element.get("is_show_denial").patchValue(false, { emitEvent: is_emitEvent });
      }
      this.setBillingClaimValidation();
  }
  showDenialToggleForWO(element,is_emitEvent=false){
    if(this.checkIsDenialRule(element)){
      element.get("is_show_denial").patchValue(true, { emitEvent: is_emitEvent });
    } else{
      element.get("is_show_denial").patchValue(false, { emitEvent: is_emitEvent });
    }
  }

  areLiabilities(element){
    return element.get("paid").value > 0 || element.get("co_insurance").value > 0 || element.get("copay").value > 0 || element.get("deductables").value > 0 ;
  }

  WriteOffCondition(element){

       // If there is Only CO 45 then it's an adjustment. 
      if((!this.areLiabilities(element) && (parseFloat(element.get("other_transfersArray_sum").value) <= 0 && parseFloat(element.get("other_writeOffsArray_sum").value) <= 0 && parseFloat(element.get("write_off_co45_amount").value)) > 0)){
        return false
      }
     
      else if(parseFloat(element.get("write_off_co45_amount").value) > 0){
        return true;
      }
      else{
        return false;
      }
  }

  isPlanCapitation(){
    var is_capitation=false;
    if(this.form.payment_by.value){
      var plan = this.PatientInsuranceList.filter(p=>p.insurance_id==this.form.payment_by.value);
      if(plan && plan.length>0){
        is_capitation  = plan[0].is_capitation;
      }
    }
    return is_capitation;
  }
  getCo24Value(element){
    var amount=0;
    var writoffs = element.get('other_writeOffsArray').value;
    if(writoffs && writoffs.length>0){
      var co24 = writoffs.filter(p=>p.group_code=="CO" && p.reason_code=="24");
      if(co24 && co24.length>0){
        amount = parseFloat(co24[0].amount);
      }
    }
    return amount;
  }

  setIsDenialWrapper(event,i)
  {
    var is_checked = event.target.checked;
    var $this = this;
    setTimeout(function(){
      $this.PaymentProcedureControlsArr.at(i).get('is_denied').patchValue(is_checked, { emitEvent: false });
      if(is_checked){
        //This loop is causing issues if we change the denial toggle 
        // for one row then it disturb's the other rows values 
        // So Now we only handling the current row whose denial toggle
        //updated
        // $this.PaymentProcedureControlsArr.controls.forEach((element,i) => {
          let element = $this.PaymentProcedureControlsArr.at(i);
          console.log("Is Checked:",is_checked);
          console.log(element.get('other_writeOffsArray').value);
          element.get('other_writeOffsArray').value.forEach(item => {
              item['other_amount'] = item.amount;
              item['amount'] = 0;
          });
            // element.get( $this.controlName).patchValue(otherTransfers.ClaimAdjustments);
        // });
      }else{
        //This loop is causing issues if we change the denial toggle 
        // for one row then it disturb's the other rows values 
        // So Now we only handling the current row whose denial toggle
        //updated
        // $this.PaymentProcedureControlsArr.controls.forEach((element,i) => {
          let element = $this.PaymentProcedureControlsArr.at(i);
          console.log("Is Checked:",is_checked);
          console.log(element.get('other_writeOffsArray').value);
          element.get('other_writeOffsArray').value.forEach(item => {
              item['amount'] = item.other_amount;
              item['other_amount'] = 0;
          });
        // });
      }
      $this.setBillingClaimValidation();
      // $this.PaymentProcedureControlsArr.at(i).get('is_show_denial').patchValue(is_checked, { emitEvent: false });
    },200);  
  }
  private get controlName() {
    return this.IsWriteOff ? "other_writeOffsArray" : "other_transfersArray";
  }

  private get IsAdjustmentControlName() {
    return this.IsWriteOff ? "is_other_wo_adjustment" : "is_other_pr_adjustment";
  }

  //#endregion ' Transfer Popup '

  //#region ' Comments Popup '

  savePaymentComments() {
    this.commentsformSubmitted = true;
    if (this.paymentCommentsForm.valid) {
      this.chargeProcedureItemValue(this.paymentCommentsForm.get('id').value, 'comments', this.paymentCommentsForm.get('comments').value, true);
      this.commentsModalRef.close();
    }
  }

  paymentComments(popupRef, comments, id) {

    this.paymentCommentsForm.get('comments').patchValue(comments);
    this.paymentCommentsForm.get('id').patchValue(id);
    this.paymentCommentTitle = comments != '' ? 'Edit' : 'Add';
    this.commentsModalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    this.commentsModalRef.result.then(() => {
      //on close
      this.resetCommentsForm();
    }, () => {
      //on dismiss
      this.resetCommentsForm();
    });
  }

  resetCommentsForm() {
    this.paymentCommentsForm.reset();
    this.commentsformSubmitted = false;
  }

  //#endregion ' Comments Popup '

  getPaymentMethodTitle(selected_method) {
    var method = this.paymentMethodArray.find(x => x.option_id == selected_method);
    method = method && method.title ? method.title.split(' ').join('_') : '';
    return method;
  }
  getBillingClaim(billing_claim_id) {
    var claim = this.BillingClaimsArray.find(x => x.id == billing_claim_id);
    return claim;
  }
  setBillingClaim(billing_claim_id) {
    var claim = this.getBillingClaim(billing_claim_id);

    this.form.billing_claim_id.setValue(claim);
  }
  setBillingClaimValidation(){
    // Ethizo Claim will be required when payment by is insurance
    var insurance = this.getPatientInsurancePlanType(this.form.payment_by.value);
    if(insurance!='PA'){

      if(this.BillingClaimsArray.length>0){
        this.form.billing_claim_id.setValidators([Validators.required]);
        this.form.billing_claim_id.setErrors({ required: true });  
        this.form.comments.clearValidators();
      }else{
        this.form.comments.setValidators([Validators.required]);
        this.form.comments.setErrors({ required: true }); 
        this.form.billing_claim_id.clearValidators();
      }
    }
    else{
      this.form.billing_claim_id.clearValidators();
      this.form.comments.clearValidators();
    }
    if(this.is_data_import && (this.current_practice == '204' || this.current_practice == '449')){
      this.form.billing_claim_id.clearValidators();
      this.form.comments.clearValidators();
    }
    this.form.billing_claim_id.updateValueAndValidity();
    this.form.comments.updateValueAndValidity();
  }
  selectedPaymentMethod(event: any) {
    this.selectedPayment = event;
    var method = this.getPaymentMethodTitle(this.selectedPayment);
    this.paymentForm.get('method').setValue(method);
    this.enableWOCO45ForCopayAndAdvance();
    if(this.current_practice!='320') //CC-28906
    {
      if (this.selectedPayment == "2" || this.selectedPayment == "3") {
        this.paymentForm.get('check_number').setValidators([Validators.required]);
        this.paymentForm.get('check_number').setErrors({ required: true });
        this.paymentForm.get('check_number').updateValueAndValidity();
        this.paymentForm.get('check_date').setValidators([Validators.required]);
        this.paymentForm.get('check_date').setErrors({ required: true });
        this.paymentForm.get('check_date').updateValueAndValidity();
        let is_denied_exist = false;
        for(let i=0;i<this.PaymentProcedureControlsArr.value.length;i++){
          for(let j=0;j<this.PaymentProcedureControlsArr.value[i]['Payments'].length;j++){
            if(this.PaymentProcedureControlsArr.value[i]['Payments'][j]['is_denied']){
              is_denied_exist = true;
              break;
            }
          }
          if(is_denied_exist){
            break;
          }
        }
        if(is_denied_exist){
          this.paymentForm.get('check_amount').clearValidators();
          this.paymentForm.get('batch_paid_amount').clearValidators();
        }else{
          this.paymentForm.get('check_amount').setValidators([Validators.required]);
          this.paymentForm.get('batch_paid_amount').setValidators([Validators.required]);
        }
      }
      else {
        this.paymentForm.get('check_number').reset();
        this.paymentForm.get('check_number').clearValidators();
        this.paymentForm.get('check_number').updateValueAndValidity();
        this.paymentForm.get('check_date').clearValidators();
        this.paymentForm.get('check_date').updateValueAndValidity();
        this.paymentForm.get('check_amount').clearValidators();
        this.paymentForm.get('batch_paid_amount').clearValidators();
      }
      this.paymentForm.get('check_amount').updateValueAndValidity();
      this.paymentForm.get('batch_paid_amount').updateValueAndValidity();
    }
    

    if (this.selectedPayment == "4") {
      this.paymentForm.get('card_expiry_date').setValidators([Validators.required]);
      this.paymentForm.get('card_expiry_date').setErrors({ required: true });
      this.paymentForm.get('card_expiry_date').updateValueAndValidity();
      if(this.current_practice!='320') //CC-28906
      {
        this.paymentForm.get('card_number').setValidators([Validators.required]);
        this.paymentForm.get('card_number').setErrors({ required: true });
        this.paymentForm.get('card_number').updateValueAndValidity();
      }
      this.paymentForm.get('card_type_id').setValidators([Validators.required]);
      this.paymentForm.get('card_type_id').setErrors({ required: true });
      this.paymentForm.get('card_type_id').updateValueAndValidity();
    }
    else {
      this.paymentForm.get('card_expiry_date').clearValidators();
      this.paymentForm.get('card_expiry_date').updateValueAndValidity();
      this.paymentForm.get('card_number').clearValidators();
      this.paymentForm.get('card_number').updateValueAndValidity();
      this.paymentForm.get('card_type_id').clearValidators();
      this.paymentForm.get('card_type_id').updateValueAndValidity();
    }
    if (method && method.toLocaleLowerCase() == "allocate_from_advance") {
      this.getPatientAdvancePaments();
      this.resetFieldsForCheck();
      this.validatePaidAmount(true);
      this.disableWOCO45ForCopayAndAdvance();
    }
    if (method && method.toLocaleLowerCase() == "allocate_from_copay") {
      this.getPatientCopayments();
      this.resetFieldsForCheck();
      this.validatePaidAmount(true);
      this.disableWOCO45ForCopayAndAdvance();
    }
    else if (method && (method.toLocaleLowerCase() == "check" || method.toLocaleLowerCase() == "ach")) {
      this.setUnpaidAmountForValidation();
      this.validatePaidAmount(true);
    }
    else if (method && method.toLocaleLowerCase() != "allocate_from_advance") {
      this.unsubscribeUnAppliedAmunt();
      this.resetFieldsForCheck();
      this.PaymentProcedureControlsArr.controls.forEach((element, index) => {
        element.clearValidators();
        element.updateValueAndValidity();
      });
    }
  }
  closePatientPayment(closeAfterSave = true) {
    if(this.view == 'popup' && closeAfterSave) {
      this.postPaymentPopup.close();
      return;
    }
    if (this.returnTo && closeAfterSave) {

      if (this.chargeOpenFrom)
        this.shareData.setLocalData('charge-open-from', this.chargeOpenFrom);

      switch (this.returnTo) {
        case 'edit-charge':
          {
            if(this.isDental)
               this.router.navigate(['billing/' + this.returnTo], { queryParams: { id: this.chargeId , isDental : this.isDental } });
            else
               this.router.navigate(['billing/' + this.returnTo], { queryParams: { id: this.chargeId } });
          }
          break;
        case 'charges':
          this.router.navigate(['billing/' + this.returnTo]);
          break;
        case 'patient-charges':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/charges']);
          break;
        case 'edit-patient-charges':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/edit-charge'], { queryParams: { id: this.chargeId } });
          break;
        case 'patient-payments':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/payments']);
          break;
        case 'statements-upload':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/statements/upload']);
          break;
        case 'statements-submitted':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/statements/submitted']);
          break;
        case 'statements-pending':
          this.router.navigate(['/patient/'+ this.Patient['pid'] +'/billing/statements/pending']);
          break;
        case 'patient-statements-upload':
          this.router.navigate(['billing/patient-statements/upload']);
          break;
        case 'patient-statements-submitted':
          this.router.navigate(['billing/patient-statements/submitted']);
          break;
        case 'patient-statements-pending':
          this.router.navigate(['billing/patient-statements/pending']);
          break;
        case 'dental-reason-professional':
          this.router.navigate(['/billing/denied-claims/professional'],{ queryParams: {reason_code : this.reason_code, from : this.returnTo}});
          break;
        case 'dental-reason-dental':
          this.router.navigate(['/billing/denied-claims/dental'],{ queryParams: {reason_code : this.reason_code, from : this.returnTo}});
          break;
        case 'edit-payment-batch':
          this.router.navigate(['/billing/edit-payment-batch'],{ queryParams: { id : this.record_id}});
          break;
        case 'hold-claims':
          this.router.navigate(['billing/' + this.returnTo]);
          break;
        case 'patients-insurance-coverage':
          this.router.navigate(['batch/' + this.returnTo],{queryParams : {component : 'patients-insurance-coverage'}});
        case 'overpayment-claims':
          this.router.navigate(['billing/' + this.returnTo]);
          break;
      }
    }
    else {
      if(closeAfterSave) {
        this.listSettingFlag = true;
        var data = this.shareData.getLocalData('payments-list-setting');
        let listSetting = data ? data : {};
        listSetting['id'] = this.chargeId;
        this.shareData.setLocalData('payments-list-setting', listSetting);
        this.router.navigate(['billing/patient-payments']);
      }
    }
  }

  openCharge(popupRef)
  {
    this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
  }

  openFollowUpNotes(popupRef)
  {
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  chargeUpdated(event)
  {
     this.onInit(true);
  }

  setMaxLength(item ,name, event,index)
  {
    let val : String = item.get(name).value;
    if(val){
      val = val.toString();
      var is_negative=false;
      if(event && event.key=='-'){
        is_negative=true;
      }else if(val.indexOf('-')>-1){
        is_negative=true;
      }

      if(event && event.key=='.'){
        this.rx_max_length[name] = 18 + (is_negative?1:0);
      }else if(val.indexOf('.')>-1){
        this.rx_max_length[name] = 18 + (is_negative?1:0);
      }else{
        this.rx_max_length[name] = 15 + (is_negative?1:0);
      }
    }else{
      this.rx_max_length[name] = 15;
    }
  }

  
setFieldMaxLength(name, event)
{
  let val : String = this.form[name].value;
  val = val.toString();
  if(val){
    if(event && event.key=='.'){
      this.field_max_length[name] = 18;
      this.form[name].setValue(val+'.');
    }else if(val.indexOf('.')>-1){
      this.field_max_length[name] = 18;
    }else{
      this.field_max_length[name] = 15;
    }
  }else{
    this.field_max_length[name] = 15;
  }
}

openAddBatch(popupRef){

  this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg'});
  this.modalRef.result.then(() => { 
    //on close
  },()=>{
     //on dismiss
  });

}

batchUpdated(event){

  if(event && (event['data'] || event['obj'] )){
    var data = event['obj'] ? event['obj'] : event['data'];

    if(typeof data == 'object'){
      this.form.payment_batch_id.setValue(data.id);
      this.form.batch_number.setValue(data.payment_batch_number);
      this.form.check_number.setValue(data);
      this.form.check_date.setValue(data.check_date ? this.shareData.convertDate(data.check_date,true) : this.form.check_date.value);
      this.form.check_amount.setValue(parseFloat(data.check_amount).toFixed(2));
      this.form.batch_paid_amount.setValue(parseFloat(data.batch_paid_amount).toFixed(2));
      this.form.check_unpaid_amount.setValue(parseFloat(data.check_unpaid_amount).toFixed(2));
      this.form.check_amount.disable();
      this.form.batch_paid_amount.disable();
      this.form.check_deposit_date.setValue(data.deposit_date ? this.shareData.convertDate(data.deposit_date,false,'Y-M-D','MM/DD/YYYY') : this.form.check_deposit_date.value);
      this.form.check_deposit_method.setValue(data.deposit_method_title);
      if(data.deposit_method && data.deposit_method_title && this.paymentMethodArray.length>0){
        for(let i=0;i<this.paymentMethodArray.length;i++){
          if(this.paymentMethodArray[i]['title'].toLowerCase() == data.deposit_method_title.toLowerCase()){
            this.form.payment_type_id.setValue(this.paymentMethodArray[i]['option_id']);
            this.selectedPaymentMethod(this.paymentMethodArray[i]['option_id']);
            break;
          }
        }
      }

      if(this.modalRef)
         this.modalRef.close();
  
      this.setUnpaidAmountForValidation();
    }
    else{
      this.resetFieldsForCheck();
    }
  }
  else{
    this.resetFieldsForCheck();
  }
  

}

getPaymentBatch(check_number,payment_batch_id = null){

    if((check_number && this.selectedPayment == '2' || this.selectedPayment == '3') || (payment_batch_id && payment_batch_id!="0")){

      var paramObj = {params : {}};

      if(payment_batch_id){
        paramObj.params['id'] = payment_batch_id;
      }
      else{
        paramObj.params['check_number'] = check_number;
      }
      this.showInputLoader=true;
      this.billingService.SearchPaymentBatch(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.showInputLoader=false;
            var data = response.data[0];
            if(data){
              if(payment_batch_id || (this.form.payment_batch_id.value == data.id)){
                // Add Applied Amount back into Total unpain amount in case of Edit.
                // to get it's pervious state for valid inpact.
               let applied_amount = this.getAppliedAmount();
               let check_unpaid_amount = typeof data.check_unpaid_amount == 'string' ? parseFloat(data.check_unpaid_amount) : data.check_unpaid_amount;
               data.check_unpaid_amount = (applied_amount + check_unpaid_amount);
              }
              this.form.payment_batch_id.setValue(data.id);
              this.form.batch_number.setValue(data.payment_batch_number);
              this.form.check_number.setValue(data);
              this.form.check_date.setValue(this.dateParser.parse(data.check_date));
              this.form.check_amount.setValue(parseFloat(data.check_amount).toFixed(2));
              this.form.batch_paid_amount.setValue(parseFloat(data.batch_paid_amount).toFixed(2));
              this.form.check_unpaid_amount.setValue(parseFloat(data.check_unpaid_amount).toFixed(2));
              this.form.check_amount.disable();
              this.form.batch_paid_amount.disable();
              this.setUnpaidAmountForValidation();
               
              this.form.check_deposit_date.setValue(data.deposit_date?this.shareData.convertDate(data.deposit_date,false,'Y-M-D','MM/DD/YYYY') : '');
              this.form.check_deposit_method.setValue(data.deposit_method_title);
              if (parseFloat(data.era_transaction_id) > 0) {
                 this.form.check_number.disable();
              }

            }
            else{
              this.resetFieldsForCheck();
            }
          }
        
        }else{
          this.showInputLoader=false;
          this.toasterService.error(response.msg);
    
        }
      },err=>{
        this.showInputLoader=false;
        this.toasterService.error(err.message);
      });
    }
    else{
      this.resetFieldsForCheck();
    }

}

resetFieldsForCheck(){
    
  this.form.payment_batch_id.setValue('');
  this.form.batch_number.setValue('');
  this.form.check_amount.setValue('');
  this.form.batch_paid_amount.setValue('');
  this.form.check_unpaid_amount.setValue(0.00);
  this.form.check_amount.enable();
  this.form.batch_paid_amount.enable();
  this.form.check_deposit_date.setValue('');
  this.form.check_deposit_method.setValue('');
  this.setUnpaidAmountForValidation();
}

setUnapplied(event){
  if(this.form.batch_paid_amount.value)
     this.form.check_unpaid_amount.setValue(parseFloat(this.form.batch_paid_amount.value).toFixed(2));
  else
     this.form.check_unpaid_amount.setValue(0.00);

  this.setUnpaidAmountForValidation();
}

setUnpaidAmountForValidation(){
  //Set check_unpaid_amount for unapplied_amount to map same Validation rules.
  this.form.allocated_amount.setValue(this.form.check_unpaid_amount.value); 
  this.validatePaidAmount();
}

public get getMessage(){
  return this.selectedPayment == '2' || this.selectedPayment == '3' ? 'Unapplied' : 'allocated' ;
}

getPatientCopayments() {

  var paramObj = {
    params: {
      cache: false,
      pid: this.form.pid.value,
      paid:1,
      page:1,
      limit:100
    }
  };
  this.shareData.showHideLoader('show');
  this.billingService.getPatientLedger(paramObj).subscribe(res => {
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    if (response.code == 0) {
      this.patientAdvancePayments = {
        id: "",
        Payments: []
      };
      let unapplied_amount = 0;
      response.data.forEach(element => {
        let allocated = (parseFloat(element.amount) - parseFloat(element.balance)).toFixed(2);
        var obj = new AdvancePayments(element.id, element.payment_date,
          parseFloat(element.amount).toFixed(2), allocated, 
          parseFloat(element.balance).toFixed(2), parseFloat(element.balance).toFixed(2),
          element.dos,element.appointment_date,element.patient_name,true,element.appointment_id,element.charge_id,element.encounter_date
          );
        
          if(this.IsEdit){
            this.setAllocatedAmount(obj,true);
          }

          if(parseFloat(element.balance) > 0 || this.IsEdit)
          {
            this.patientAdvancePayments.Payments.push(obj);
            unapplied_amount += parseFloat(element.balance);
          }
          
      });
      this.paymentForm.controls.unapplied_amount.setValue(unapplied_amount.toFixed(2));
      this.form.allocated_amount.setValue(0.00);

    } else {
      this.toasterService.error(response.msg);
    }
  }, err => {
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
  });
}

setAllocatedAmount(paymentObject,is_copay){

  if(this.ChargePayments && this.ChargePayments.length>0 && this.payment_id){
    var sum = 0.00;
    var payments = this.ChargePayments.filter(p=>p.id==this.payment_id);
    if(payments.length>0){
      var payment_details= payments[0].BillingChargePaymentsDetails;
      payment_details.forEach(element => {

        var is_found =  is_copay ? paymentObject.id == element.copay_and_advance_id : paymentObject.id == element.patient_advance_payment_id ;
        if(is_found){
          var amount = parseFloat(element.paid_amount_debit).toFixed(2);
          if(Number(amount)>0){
            this.UnappliedPayments.push({
              id: is_copay ? element.copay_and_advance_id :  element.patient_advance_payment_id,
              amount: amount,
              remaining_amount: amount,
              is_copay: is_copay,
              appointment_id: element.appointment_id ? element.appointment_id : '',
              charge_id: element.charge_id,
            });
            sum +=  parseFloat(amount);
          }
        }
      });
      paymentObject['allocated_amount'] = sum;
    }
  }
}

ngOnChanges(changes){
  if(changes){

    if(changes.chargeId && !changes.chargeId.firstChange){
      this.onInit(true);
    }
    if(changes.paymentDefaults && changes.paymentDefaults.currentValue){
        var payment  = changes.paymentDefaults.currentValue;
        if(payment){ // Apply Defaults on payment Header
          this.form.payment_type_id.setValue(payment['payment_type_id']);
          this.selectedPaymentMethod(payment['payment_type_id']);
          this.form.payment_batch_id.setValue(payment['payment_batch_id']);
          this.form.check_number.setValue(payment['check_number']);
          this.form.batch_number.setValue(payment['payment_batch_number']);
          this.form.check_amount.setValue(payment['check_amount']);
          this.form.batch_paid_amount.setValue(payment['batch_paid_amount']);
          this.form.bank.setValue(payment['bank']);
          this.form.card_number.setValue(payment['card_number']);
          this.form.card_type_id.setValue(payment['card_type_id']);
          this.form.card_type.setValue(payment['card_type']);
  
          if(payment['payment_date']){
            var payment_date = this.dateParser.parse(payment['payment_date']);
            this.form.payment_date.setValue(payment_date);
          }
          if(payment['created']){
            var created = this.getToday();
            this.form.created.setValue(created);
          }
          if(payment['check_date']){
            var check_date = this.dateParser.parse(payment['check_date']);
            this.form.check_date.setValue(check_date);
          }
          
          if(payment['card_expiry_date']){
            var card_expiry_date = this.dateParser.parse(payment['card_expiry_date']);
            this.form.card_expiry_date.setValue(card_expiry_date);
          }
          
          if(this.form.payment_batch_id.value && payment.check_unpaid_amount)
          {
            let applied_amount = this.getAppliedAmount();
            let check_unpaid_amount = typeof payment.check_unpaid_amount == 'string' ? parseFloat(payment.check_unpaid_amount) : payment.check_unpaid_amount;
            this.form.check_unpaid_amount.setValue(parseFloat(applied_amount + check_unpaid_amount).toFixed(2));
            this.form.check_amount.disable();
            this.form.batch_paid_amount.disable();
            this.setUnpaidAmountForValidation();
          }
          if(payment['deposit_date']){
            this.form.check_deposit_date.setValue(payment['deposit_date']?this.shareData.convertDate(payment['deposit_date'],false,'Y-M-D','MM/DD/YYYY') : '');
          }
          if(payment['deposit_method_title']){
            this.form.check_deposit_method.setValue(payment['deposit_method_title']);
          }
        }
    }
    
  }
}

  //#endregion " Helper Methods "

  checkForValidBillingChargeIDOnLoad(obj){
    if(obj && obj['BillingChargePayments'] && obj['BillingChargePayments'].length>0){
      for(let i=0;i<obj['BillingChargePayments'].length;i++){
        if(obj['BillingChargePayments'][i]['billing_charge_id']!=this.chargeId){
          this.toasterService.error('Billing Charge ID of Payments does not match with Billing Charge ID.');
          return -1;
        }
      }

    }
  }

  openPaymentBatch(modelRef){

    if(!this.popupSettings)
        this.popupSettings = {};
        
    this.popupSettings.id = this.form.payment_batch_id.value;
    this.popupSettings.modalAdd = this.modalService.open(modelRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modalAdd.result.then(popupRes=>{

    });

  }

  selectedItem(event)
  {
    this.batchUpdated(event);
  }
  groupWiseReasonCodes = [[]];
  onGroupCodeChange(evt,row,formGroup=null){
    if(evt && evt['option_id']){
      let reasonCodesArr = Object.assign([],this.claimAdjustmentReasonCodes);
      if(evt['option_id'] == 'OTH'){
        // this.groupWiseReasonCodes[row] = reasonCodesArr.filter(function(ele){
        //   return ele['option_value'] == '2';
        // });
        this.groupWiseReasonCodes[row] = this.othAdjustmentReasonCodes;
      }else{
        if(evt['option_id'] == 'CO'){
          reasonCodesArr = reasonCodesArr.filter(function(obj) {
            return obj.option_id !== '45'; // Exclude 45 Reason code only just for CO
          });
        }
        this.groupWiseReasonCodes[row] = reasonCodesArr.filter(function(ele){
          return ele['option_value'] == '1';
        });
      }
      
    }else{  
      this.groupWiseReasonCodes[row] = [];
    }
    if(formGroup && formGroup.get('reason_code')){
      formGroup.get('reason_code').reset();
    }
  }
  getOthAdjustmentReasonCodes() {

    var paramObj = { params: { type: "OTH" } };
    this.othAdjustmentReasonCodes = [];
    this.settingService.getAdjustmentCodeLookup(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.othAdjustmentReasonCodes = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  viewEOBAttachments(popupRef){
    this.modalService.open(popupRef,{size:'lg'});
  }
  disableWOCO45ForCopayAndAdvance(){
    this.PaymentProcedureControlsArr.controls.forEach((ctr,i) => {
      
      ctr.get('write_off_co45_amount').reset();
      ctr.get('write_off_co45_amount').disable();
      if(ctr.get('id').value == -1){
        ctr.get('other_writeOffsArray_sum').reset();
        this.setRemainingBalanceSubscriptionPart2(i);
      }
    })
  }
  enableWOCO45ForCopayAndAdvance(){
    this.PaymentProcedureControlsArr.controls.forEach((ctr,i) => {
      ctr.get('write_off_co45_amount').enable();
    })
  }
  public get PaymentLedgers(): typeof PaymentLedgers {
    return PaymentLedgers; 
  }
  setRemainingBalanceSubscriptionPart2(index,denialManualToggle=false){
    console.log("Run time index:",index);
    if(this.current_practice != '102' && this.current_practice != '387' && this.current_practice != '111'){
      return;
    }
    let charge = this.PaymentProcedureControlsArr.at(index).value;

    var allowed = charge.allowed ? charge.allowed : 0.0;
    var paid = charge.paid ? charge.paid : 0.0;
    var co_insurance = charge.co_insurance ? charge.co_insurance : 0.0;
    var copay = charge.copay ? charge.copay : 0.0;
    var deductables = charge.deductables ? charge.deductables : 0.0;
    var WriteOff = charge.write_off_co45_amount ? charge.write_off_co45_amount : 0.0;
    var WriteOff_Sum = charge.other_writeOffsArray_sum ? charge.other_writeOffsArray_sum : 0.0;
    var OtherTrasnfers_Sum = charge.other_transfersArray_sum ? charge.other_transfersArray_sum : 0.0;
    
    //This is applied if toggle is changed manually then we need to fetch the current toggle value.
    //instead of denial rule value. both values creating conflicts if rule return denied but user manually
    //change the denied to false.
    if(!denialManualToggle){
      charge.is_denied = this.checkIsDenialRule(this.PaymentProcedureControlsArr.at(index));
    }
    // If payment is is denied then Other WriteOff_Sum and OtherTrasnfers_Sum will not impact remaning balance
    // If there is Adjust balance checked it will impact remaning balance
    if(charge.is_denied)
    {
        if(!charge.is_other_wo_adjustment)
            WriteOff_Sum = 0;

        if(!charge.is_other_pr_adjustment)
            OtherTrasnfers_Sum = 0;
        
            if(allowed==0 && paid == 0 && co_insurance == 0 && copay == 0 && deductables == 0 && charge.write_off_co45_amount == charge.charge_amount){
              //We are setting value to zero so that in denial case write_off_co45_amount when equal to charge it won't impact the remaining bal
              WriteOff = 0;
            }
    }
    
    var remaining_balance = (parseFloat(charge.balance)) -
      (parseFloat(paid) + parseFloat(WriteOff) + parseFloat(WriteOff_Sum)
        + parseFloat(co_insurance) + parseFloat(copay) + parseFloat(deductables)
        + parseFloat(OtherTrasnfers_Sum)
      );
    remaining_balance = isNaN(remaining_balance) ? 0.00 : remaining_balance;
    remaining_balance = remaining_balance.toFixed(2) == '-0.00' ? 0 : remaining_balance;
    this.PaymentProcedureControlsArr.at(index).get("remaining_balance").setValue(remaining_balance.toFixed(2), { emitEvent: false });
    // Fields Validation
    this.ValidateRow(index);
    //Set Totals
    this.setTotals();
    // set Denial Validation
    charge.is_show_denial = charge.is_denied;
    if(!charge.Is_edit && this.paymentsParameters.parentComponent !='eob')
      this.setIsDenial(this.PaymentProcedureControlsArr.at(index));
    else{
      this.showDenialToggleForWO(this.PaymentProcedureControlsArr.at(index));
      this.setBillingClaimValidation();
    }

      charge.is_show_reversal = paid<0 || co_insurance<0 || copay<0 || deductables<0 || WriteOff<0 || WriteOff_Sum<0 || OtherTrasnfers_Sum<0;
      this.PaymentProcedureControlsArr.at(index).get("is_show_reversal").setValue(charge.is_show_reversal, { emitEvent: false });
      if(allowed==0 && paid == 0 && co_insurance == 0 && copay == 0 && deductables == 0 && charge.write_off_co45_amount == charge.charge_amount){
        charge.is_show_denial = true;
        this.PaymentProcedureControlsArr.at(index).get("is_show_denial").setValue(true, { emitEvent: false });
      }
  }
  
  onReasonCodeChange(evt,row,formGroup=null){
    console.log("On Reason Code Change formGroup:",formGroup);
    if(formGroup){
      let group_code = formGroup.get('group_code').value;
      let reason_code = formGroup.get('reason_code').value;
      // if(group_code == 'CO' && reason_code == '144'){
      //   formGroup.get('amount').reset();
      //   this.otherWOTransferAmtPattern = { '0': { pattern: new RegExp('[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
      // }else{
      //   this.otherWOTransferAmtPattern = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
      // }
    }
  }

  openAuditLog(popupRef){
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }

    /**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
  isAuditLogEnabled: boolean = false;
    subscribeCurrentPractice(){
      this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
        if(this.currentPractice && this.currentPractice.id != currPractice.id){
          return;
        }
        this.currentPractice = currPractice;

        if(this.currentPractice){
          this.isAuditLogEnabled = this.currentPractice['is_audit_log_enabled'];
        }
      })
    }
    eobParameters: any = {
      era_claim_ids : '',
      screen:'era_listing',
      trace_no:'',
      era_status: '',
      is_denied : '',
      // era_status: this.eraSettings.era_status,
      // is_denied : this.eraSettings.is_denied,
    };
    componentRef : any ;
    selectMessage = "Please select a record first.";
 // Add Component Dynamically to avoid Circular Dependency
  appendComponentToBody(component: any,params: any,selector_id) {
    // 1. Create a component reference from the component 
    this.componentRef = this.componentFactoryResolver
      .resolveComponentFactory(component)
      .create(this.injector);
    
      // Set params
      params.forEach(element => {
        this.componentRef.instance[element['key']] = element['value'];
      });

    // 2. Attach component to the appRef so that it's inside the ng component tree
    this.appRef.attachView(this.componentRef.hostView);
    
    // 3. Get DOM element from component
    const domElem = (this.componentRef.hostView as EmbeddedViewRef<any>)
      .rootNodes[0] as HTMLElement;
    
    // 4. Append DOM element to the body
    document.body.querySelector(`#${selector_id}`).appendChild(domElem);

  }
  viewEOBDetail(popupRef, era_claim_id) {
    if(era_claim_id && era_claim_id.length>0){
      this.eobParameters.era_claim_ids = era_claim_id.join(",");
      if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0){
        this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' }).result.then(res=>{
          if(res == 'close'){
            this.destoryComponentRef();
          }
        });
        this.appendComponentToBody(EobDetailComponent,[{
          key:'InputParameters',
          value:this.eobParameters
        }],'payment-eob');
      }
      else{
        this.toasterService.info("No EOB attached with this Claim");
      }    
    }else{
      this.toasterService.info("No EOB attached with this Claim");
    }
  }
    destoryComponentRef(){
      //remove Conponent Ref from the component tree and from the DOM
      if(this.componentRef){
        this.appRef.detachView(this.componentRef.hostView);
        this.componentRef.destroy();
      }
    }
/******************************************************/

  taskModalRef;
  selectedTaskID : string = '';
  selectedPatientObj = {selectedPid:'',selectedObj:[],location_id:''};
  openAddTaskPopup(popupRef,taskID = ''){
    if(this.CurrentCharge['Patient']){
      this.selectedPatientObj.selectedObj[0]=this.CurrentCharge['Patient'];
    }else{
      this.selectedPatientObj.selectedObj = [];
    }   
    this.selectedPatientObj.location_id =  this.CurrentCharge['location_id'];
    this.selectedPatientObj.selectedPid =  this.CurrentCharge['pid']?this.CurrentCharge['pid']:'';
    this.selectedTaskID = taskID;
    this.taskModalRef = this.modalService.open(popupRef,{size:'lg'});
  }
  taskAdded(evt){
    if(evt){
      this.taskModalRef.close();
      // this.useCache = false;
      // this.getTaskList(1);
    }
  }
  subscribenextResponsibility() {
    this.next_responsibilitySubscription = this.paymentForm.get('next_responsibility_id').valueChanges.subscribe(value => {
      this.validateNextResponsibility();
    });
  }
  subscribeCrossOver() {
    this.crossOverSubscription = this.paymentForm.get('cross_over').valueChanges.subscribe(value => {
      this.validateNextResponsibility();
    });
  }
  validateNextResponsibility() {
    const nextResponsibilityControl = this.paymentForm.get('next_responsibility_id');
    const crossoverChecked = this.form.cross_over.value;
    let nextResponsibility = this.form.next_responsibility_id.value;
    let payment_by = this.form.payment_by.value;
    if (nextResponsibility && nextResponsibility["insurance_id"]) {
      nextResponsibility = nextResponsibility["insurance_id"];
    }
  
    if (crossoverChecked && payment_by != -1 && nextResponsibility == '-1') {
      // Add the invalidNextResponsibility error while keeping existing errors
      nextResponsibilityControl.setErrors({...nextResponsibilityControl.errors,invalidNextResponsibility: true});
    } else {
      // Remove only invalidNextResponsibility error while preserving others
      if (nextResponsibilityControl.errors) {
        const { invalidNextResponsibility, ...otherErrors } = nextResponsibilityControl.errors;
        nextResponsibilityControl.setErrors(Object.keys(otherErrors).length ? otherErrors : null);
      }
    }
  }
   /**************************************************
              HOLD CLAIM STATUS SUBSCRIPTION
   **************************************************/
    isholdClaimEnabledSubscription : Subscription;
    isHoldClaimEnabled:boolean = false;
    subscribeHoldClaimSubscribtion(){
      this.isholdClaimEnabledSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
        if(obj){
          this.isHoldClaimEnabled = obj['is_hold_claim_assignment']?obj['is_hold_claim_assignment']:false;
        }
      })
    }
  
 openChargeStatusUpdatePopup(popupRef){
      let charges = [];
      charges.push({
        billing_charge_id : this.CurrentCharge['id'],
        pid : this.CurrentCharge['pid']
      });
      this.getAllProviders();
      this.updateBillingChargeStatusesForm.get('billing_claim_status').setValue('5');
      this.updateBillingChargeStatusesForm.get('billing_claim_status').disable();
      this.chargeStatusFormSubmitted = false;
      this.updateBillingChargeStatusesForm.get('biling_charges').setValue(charges);
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
  getAllProviders(){
    var paramObj = {params : {cache : true}};
    this.patientService.getProviderListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        const cleanedData = response.data.map(item => {
          if (item.User && item.User.name) {
            item.User.name = this.removePrefix(item.User.name);
          }
          return item;
        });
        this.providerListing = cleanedData;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  removePrefix(name: string): string {
      const prefixes = ['Mr ', 'Mr. ', 'Ms ', 'Ms. ', 'Mrs ', 'Mrs. ', 'Miss ', 'Miss. '];
      for (let prefix of prefixes) {
        if (name.startsWith(prefix)) {
          return name.substring(prefix.length);
        }
      }
      return name;
  }
  updateChargeStatus(){
      this.chargeStatusFormSubmitted = true;
      if(this.updateBillingChargeStatusesForm.valid){
        var obj = Object.assign({}, this.updateBillingChargeStatusesForm.getRawValue());
        this.shareData.showHideLoader('show');
        this.billingService.updateClaimStatusesInBulk(obj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            this.toasterService.success("Claim status updated successfully.");
            if(this.modalRef){
              this.modalRef.close();
              this.updateBillingChargeStatusesForm.get('reason').reset();
            }
          }else{
            this.toasterService.error(response.msg);
            this.shareData.showHideLoader('hide');
          }
        },err=>{
          this.toasterService.error(err.message);
        })
      }
    }
}
