 import { Component, OnInit, ViewChild, Input, TemplateRef, OnDestroy, EventEmitter, Output } from '@angular/core';
import { FormBuilder, Validators, FormArray, FormControl, FormGroup, AbstractControl, ValidatorFn } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter, NgbModal, NgbTimeStruct, NgbModalRef, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Observable, of, Subscription } from 'rxjs';
import { SettingService, CommonService, ShareDataService, PatientService, api_params, BatchesService } from 'src/app/shared';
import { Charge } from 'src/app/shared/models/Charges/Charge';
import { ChargeProcedure } from 'src/app/shared/models/Charges/ChargeProcedure';
import { BillingService } from '../../billing.service';
import { delay, mergeMap, map } from 'rxjs/operators';
import { AdvancePayment } from 'src/app/shared/models/AdvancePayment/AdvancePayment';
import { ScrollToFirstInvalidDirective } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive';
import { DatePipe,formatDate,Location } from '@angular/common';
import { ChargeProcedureComponent } from '../charge-procedure/charge-procedure.component';
import { ChargeDentalProcedureComponent } from '../charge-dental-procedure/charge-dental-procedure.component';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
import { Practice } from 'src/app/shared/models/Practice';
import { NgSelectComponent } from '@ng-select/ng-select';
import { DndDropEvent } from 'ngx-drag-drop';
import { isArray } from 'util';
import { checkICD10CodeRangeValidity, checkICD10CodeValidity, checkPrimaryICDCodeValidity, effectiveDatesValidator,externalCauseOfInjuryDiagnosisValidation } from 'src/app/shared/components/validators/custom-validator';
import { environment } from 'src/environments/environment';
import { GenerateClaimComponent } from 'src/app/shared/components/generate-claim/generate-claim.component';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';
import { InsuranceSearchComponent } from 'src/app/patient/insurance/insurance-search/insurance-search.component';

@Component({
  selector: 'app-add-charge',
  templateUrl: './add-charge.component.html',
  styleUrls: ['./add-charge.component.css'],
})
export class AddChargeComponent implements OnInit, OnDestroy {

  @ViewChild('miscInfoPopup') miscInfoPopup;
  @ViewChild(ChargeProcedureComponent ) charge_procedure: ChargeProcedureComponent ; 
  @ViewChild(ChargeDentalProcedureComponent ) charge_dental_procedure: ChargeDentalProcedureComponent ; 
  @ViewChild('pastAppointmentWarningPopup') pastAppointmentWarningPopup;
  @ViewChild('renderingProviderAlertPopup') renderingProviderAlertPopup;
  @ViewChild('insuranceAlert') insuranceAlert : TemplateRef<any>;
  @ViewChild('EnmCodeWarningPopup') EnmCodeWarningPopup;
  updatedPatient = null;
  formSubmitted = false;
  misformSubmitted = false;
  IsReasonformSubmitted: boolean = false;
  advancePopupSettings: any = {
    view: 'popup',
    type: 'charge'
  }
  advancePaymentPopupSettings : any = {
    view:'popup',
    type : 'charge'
  }
  billingProviderSubscription;
  renderingProviderSubscription;
  orderingProviderSubscription: Subscription;
  btnQuickLinksStatus: boolean = true;
  btnQuickLinksESuperBill: boolean = true;
  btnQuickLinksEViewNote: boolean = true;
  posCodeFullList = [];
  posCodeOriginalList = [];
  posCodeFilteredList = [];
  posValSubscription;
  claimStatusOriginalList = [];
  holdClaimReasonOriginalList = [];
  holdClaimReasonFilteredList = [];
  locationList = [];
  serviceCategoryList = [];
  stateList = [];
  claimTypeList = [];
  programCodeList = [];
  delayReasonCodeList = [];
  accidentTypeList = [];
  insuranceRelationshipList = [];
  claimInsuranceList = [];
  insuranceTypeKeyList = [];
  renderingProviderSpTitle: string;
  billingProviderSpTitle: string;
  claimStatusOptionID:any;
  insuranceLookupList = [];
  insuranceRelationList = [];
  cptChargeFeeScheduleList: Array<any> = []
  currentFeeScheduleList: Array<any> = []
  currCopayPayment = null;
  isPOS21 = false;
  isAdmissionDateRequired = false
  referralSettings: any = {
    params: { referral_type: 'incoming' }
  }
  priorApprovalSettings: any = {
    params: { referral_type: 'incoming' }
  }
  diagnosisSubscription: Subscription;
  cptCollapsible: Array<any> = [false];
  // associated:any = {
  //   diagnosis_setCount:1,
  //   procedures_setCount:1,
  //   itemCount: 4
  // }
  modalRef: NgbModalRef;
  is_editOnLoad = true;
  frm_VisitReason = this.fb.group({
    title: ['', [Validators.required]]
  });

  total_icd_limit = 12;
  associated: any = {
    diagnosis: { setCount: 1, setLimit: 2, itemCount: 1, itemPerSet: 1, total: this.total_icd_limit },
  }
  popRef;
  otherDateFormSubmitted: boolean = false;
  alphaNumericPatterns = alphaNumericSpaceMask();
  GenerateClaimForStatus = ['6', '14', '15', '16', '17', '24'];
  rowSubmitted: Array<boolean> = [];
  dxPointerList = [];
  encounterList = [];
  appointmentsList = [];
  enmList = [];
  billing_claimsList = [];
  selected_enmCode: any = null;
  checked_enmCode: string = "";
  visitReasonList = [];
  visitTypeList= [];
  proceduresList = [];
  IsShowPaid: boolean = true;
  copayAmountClass = 'col-md-5';
  IsShowCopayType: boolean = true;
  isViewNotePopupMaximize: boolean = false;
  insuranceCtrlSettings = {
    multiple: true,
    hideSelected: false,
    closeOnSelect: false,
    compareWith: true,
    allowDisable: true,
    class: 'col-md-12',
    pid: '',
    isRequired: true, //Optional
    formSubmitted: this.formSubmitted, //Optional
    uniqueCategory: true,
    current_patient: { pid: '', name: '', MRN: '', rendering_id: '', rendering_name: '', default_location: '' },
    isDental: false,
    isInstitutional: false,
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
  HCFA_input_Params = {
    params: {}
  }
  @Input('componentName') componentName = 'charge';
  @Input('chargeId') InputChargeId = '';
  @Input('isDental') isDental = false;
  @Input('InputFields') InputFields = [];
  @Input('popupSettings') popupSettings: any = { view: 'popup' };
  @Input('view') view = 'template';
  @Output('chargeUpdated') chargeUpdated = new EventEmitter<any>();
  @ViewChild('enmCodePopup') enmCodePopupRef: TemplateRef<any>;
  @ViewChild('chargeStatusPopup') chargeStatusPopupRef: TemplateRef<any>;
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup: TemplateRef<any>;
  @ViewChild('encounterBillExistPopupRef') encounterBillExistPopupRef: TemplateRef<any>;
  @ViewChild('hcfaPopup') hcfaPopup: TemplateRef<any>;
  @ViewChild('viewNoteTemplate') viewNoteTemplate: TemplateRef<any>;
  @ViewChild('professionalToInstChargePayerAlert') professionalToInstChargePayerAlert: TemplateRef<any>;
  @ViewChild('InstToprofessionalChargePayerAlert') InstToprofessionalChargePayerAlert: TemplateRef<any>;
  @Input('IsViewOnly') IsViewOnly = false;
  @Input('claimId') InputClaimId = '';
  @Input('appointmentID') appointmentID = '';
  @Input('isCreateChargeForm') isCreateChargeForm: boolean = false;
  @ViewChild('hasVisitOnSameDayPopupRef') hasVisitOnSameDayPopupRef: TemplateRef<any>;


  modeParamSubscription;
  urlSubscription;
  chargeID;
  claimID;
  bill_ID: string = "";
  action;
  showPatientErrorForAdvancePopup: boolean = false;
  showPatientErrorForCopayPopup: boolean = false;
  Title: string = "";
  type: string = "charge_sheet";
  status: string = "charged";
  enmPopUpMessage: string;
  chargeOpenFrom: string = '';
  renderingProviderID: any = '';
  billingProviderID: any = ''
  listSettingFlag = false;
  currentCharge = null;
  @ViewChild(ScrollToFirstInvalidDirective) scrollToInvalid: ScrollToFirstInvalidDirective;
  timeSubscription: Subscription;
  timeStrSubscription: Subscription;
  charge_amount_max_length: Array<number> = [10];
  paymentMethodArray = [];
  SrcToothList = [];
  ToothList = [];
  selected_tooths = [];
  ToothStatuses = [];
  Missing_Title = {
    title: '',
    code: '',
  };
  ToBeExtracted_Title = {
    title: '',
    code: '',
  };
  TobeExtractedToothList = [];
  Months = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'];
  missingToothSubscription;
  Missing_Tooths = [];
  patientSubscription;
  isFromPatientModule = false;
  patientValueChanges: boolean = false;
  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  eSuperBillTemplateSettings = {
    key:'',
    Title: '',
    ScreenType: '',
    pid: '',
    rendering_provider_id: '',
    speciality_id: ''
  }
  is_preview = 1;
  claim_id = 0;
  notePreviewContent = "";
  copayList: Array<any> = [];
  advancesList: Array<any> = [];
  is_appointment_date_required = false;
  is_hospice_enabled: boolean = false;
  servicingProviderSubscription: Subscription;
  isServicingProviderEnabled : boolean = false;
  /********************************************* 
          INSTUTUTIONAL CHARGE
  *********************************************/
  @Input('isInstitutionalCharge') isInstitutionalCharge = false;
  @Input('isChargeConvertedFromInstoProf') isChargeConvertedFromInstoProf = false;
  queryParamSubscription: Subscription;
  operatingProviderSubscription: Subscription;
  otherOperatingProviderSubscription: Subscription;
  current_tab = 'in-patient-procedure';
  BillingChargeConditionCode = [];
  BillingChargeOccurrenceCode = [];
  BillingChargeOccurrenceSpanCode = [];
  BillingChargeValueCode = [];
  BillingChargeInPatientProcedureCode = [];
  ub04CodeSubmitted = false;
  isMeridian:boolean = true;
  Ub04CodeSubscription: Subscription;
  institutionalChargeId: string ="";
  professionalChargeId: string ="";
  /*********************************************/
  provider_Type_For_Ordering:string = 'ordering';
  enableAdvancesVoidRefund : boolean = true;
  enableCopayVoidRefund : boolean = true;
  isChargeCopay : boolean = false;
  isConvertCharge : boolean = false;
  isInstitutional : boolean = false;
  patient_alerts : string = null;
  closeAfterSave : boolean = false;
  renderingProvider_effective_start_date = null;
  renderingProvider_effective_end_date = null;
  location_pos_code = null;
  cpt_pos_code = null;
  level_of_care_pos_code = null;
  coder_review_status = "";
  enable_esuperbill_review = false;
  current_review_tab = "";
  scrollConfig = {};
  setting_storage_key = "esuperbill-listing-setting";
  current_user_id = localStorage.getItem('user_id');
  coder_review_assigned_user_id = '';
  problemCodesList = [];
  problemCodeUtilityLoader = false;
  serial_number:any='';
  @ViewChild('ngSelectRef') private ngSelectRef: NgSelectComponent;
  @ViewChild(GenerateClaimComponent ) GenerateClaimComponent: GenerateClaimComponent ;
  current_practice_id;
  diagnosisListViewEnabled : boolean = false;
  claimStatusFilteredList = [];
  claimStatusValSubscription;
  holdClaimReasonValSubscription;
  billTypeValSubscription;
  locationIdValSubscription;
  isAuditLogEnabled : boolean = false;
  isHoldClaimEnabled : boolean = false;
  isHoldReasonEnabled : boolean = false;
  isSaveFollowUpNoteWithChargeEnabled : boolean = false;
  deletedGcodesItems:any=[];
  billingChargePayment:any=[];
  insurancePaymentsID = [];
  encounter_visit_type_required = false;
  isProfessionalToInstChargePayerSaveAlert:boolean=false;
  isProfessionalToInstChargePayerAlertMsg : string = "Selected payer belongs to Medicare products (Traditional, HMO, PPO).";
  labCodesList = ['81000', '81002', '81025', '82272', '82962', '83655', '84153', '85018', '87210', '87390', '87420', '87804', '87880', '88738', 'G0435', '86580', 'G0481', '82043', '83036', '83037'];
  hospitalLocationIds = ['3452','3455','3458','5025','5028','5031','5667','5670','5673'];
  excellencePracticeRenderingIds = ['96142', '96136', '96076', '96712', '96710', '96128', '96596', '96138'];
  posAgainstHospitalLocations = ['21','22','23'];
  patientHeaderInfo: any = {
    Patient: {},
    latest_admission: {}
  };
  encounterID :string='';
  chargeSavedResponsibleParty = '';
  chargeSaveAssignedUserID = '';
  chargeSaveAssignedUserName = '';
  chargeStatusFormSubmitted = false;
  providerListing=[];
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
  isAssignUserErrorExist:boolean=false;
  billing_provider_name = '';
  billing_provider_npi = '';
  billing_provider_tax_id = '';
  billing_provider_group_id = '';
  individual_billing_provider_name = '';
  individual_billing_provider_npi = '';
  individual_billing_provider_tax_id = '';
  visit_type_change : Date = null;
  record_id = '';
  originalChargeData: any = {};
  is_generate_claim_enabled = false;
  hospital_location_pos = null;
  saveChargeWithFollowupButtonClicked = false;
  billingProviderGroupList:any = [];
  mainSidebarToggleFlag:boolean = false;
  sidebarSubscription : Subscription;
  savedBillingProviderSpTitle;
  savedBillingProviderSpID;
  @ViewChild('followUpPopup') followUpPopupRef;
  @ViewChild(InsuranceSearchComponent ) insurance_search_component: InsuranceSearchComponent ; 

  constructor(
    private fb: FormBuilder,
    private toasterService: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private dateParser: NgbDateParserFormatter,
    private modalService: NgbModal,
    private settingService: SettingService,
    private commonService: CommonService,
    private billingService: BillingService,
    private shareData: ShareDataService,
    private patientService: PatientService,
    private shareAPI: ShareAPIService,
    private _location: Location,
    private claimScrubberService : ClaimScrubberService,
    private batchService : BatchesService,
  ) {

  }



  
  ngOnInit() {
    this.subscribeCurrentPractice();
    this.subscribeHoldClaimSubscribtion();
    this.current_practice_id = localStorage.getItem('current_practice_id');
    if(this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE){
      this.getBillingProviderGroupListing();
      this.sidebarSubscribtion();
    }
    if(this.componentName == "eSuperBill" && (this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449')) {
      this.form.responsible_party.clearValidators();
      this.form.responsible_party.updateValueAndValidity();
      
      this.form.billing_provider_name.clearValidators();
      this.form.billing_provider_name.updateValueAndValidity();
    }
    if (this.view == 'template') {
      this.queryParamSubscription = this.route.data.subscribe(p => {
        this.isInstitutionalCharge = (p && p['isInstitutionalCharge']) ? true : false;
        this.insuranceCtrlSettings.isInstitutional = this.isInstitutionalCharge;
        console.log('Inside Institutional:', this.isInstitutionalCharge);
      });
    }
    if((this.current_practice_id == '204' || this.current_practice_id == '108' || this.current_practice_id == '449' || this.current_practice_id == '165' || this.current_practice_id == '450' || this.current_practice_id == '960' || this.current_practice_id == '1242' || this.current_practice_id == '1237' || this.current_practice_id == '1245') && !this.isInstitutionalCharge){
      this.diagnosisListViewEnabled = true;
    }
    if (!this.isInstitutionalCharge) {
      this.subscribePOSValue();
      this.getPlaceOfServiceUtilities();
      if(!this.diagnosisListViewEnabled){
        this.addRemoveAssociatedControls('diagnosis', 'add', true);
        this.getCurrDiagnosis();
      }else if(this.diagnosisListViewEnabled){
        this.chargeForm.addControl('list_diagnosis',this.fb.control('',[Validators.required]));
      }
    } else if (this.isInstitutionalCharge) {
      
      this.addInstituionalChargeControls();
      this.getPatientStatusListOptions();
      this.getAdmissionTypeListOptions();
      this.getAdmissionSourceListOptions();
      this.getInstitutionalClaimFrequencyListOptions();
      this.subscribeBillTypeValue();
      this.getBillTypesListOptions();
      this.detectUb04CodeChanges();
     
    }
    this.detectProviderChanges();
    this.getClaimStatusUtilities();
    this.getHoldClaimReasonUtilities();
    this.getLocationUtility();
    this.getInsuranceTypeUtilities();
    this.getClaimRelationshipUtilities();
    this.setReferralControlSettings();
    this.getPaymentMethodUtilities();
    this.getToothStatusesUtilities();
    this.setMissingToothSubscription();
    this.getDentalToothUtilities();
    this.getServiceCategoryUtility();
    this.getHIPPAReferralCodes(); 
    this.subscribeLocationIDValue(); 

    if (this.router.url.indexOf('/patient/') > -1){
      this.isFromPatientModule = true;
      this.setting_storage_key = "patient-esuperbill-listing-setting";
    }

    this.Title = this.componentName == "eSuperBill" ? "eSuperBill" : "Charge";
    var arr: Array<any> = [];
    this.insuranceCtrlSettings['inputControl'] = this.form.insurance_name;
    this.chargeID = this.InputChargeId ? this.InputChargeId : '';
    this.claimID = this.InputClaimId ? this.InputClaimId : '';
    this.insuranceCtrlSettings['componentName'] = this.componentName;
    //this.setEncounterTime();

    // Only for eSuperBill on Load Methods
    if (this.componentName == "eSuperBill")
      this.setupSuperBill();

    // Only for Charge on Load Methods
    if (this.componentName == "charge") {
      this.setupCharge();      
    }

    if (!this.chargeID)
      this.NoteChange("");

    this.subscribeClaimStatusValue();
    this.subscribeHoldClaimReasonValue();
    this.getNonPrimaryICDList();
    if (this.componentName == "charge") {
      this.form.notes.setValidators([Validators.maxLength(80)]);
      this.form.notes.updateValueAndValidity();
    }else{
      this.form.notes.clearValidators();
      this.form.notes.updateValueAndValidity();
    }
  }
  /***************************************************
                  Encounter Time
   **************************************************/
  // encounterTimeSubscription(){
  //   this.timeSubscription = this.form.encounter_time.valueChanges.subscribe((time:NgbTimeStruct)=>{
  //     if(time){
  //       var getHours = time.hour;
  //       var getMinutes = time.minute;
  //       let timeHrs  =getHours<10?('0'+getHours):getHours;
  //       let timeMin  =  (getMinutes<10?('0'+getMinutes):getMinutes);

  //       let timeVal = timeHrs + ':' + timeMin
  //       this.form.encounter_time_str.setValue(timeVal);
  //     }

  //   })
  // }
  // encounterTimeStrSubscripton(){

  //   let timeStrVal = this.form.encounter_time_str.value;
  //   if(timeStrVal==''){
  //     var date = new Date(); 
  //     var getHours = date.getHours();
  //     var getMinutes = date.getMinutes();
  //     var getSeconds = date.getSeconds();
  //     let timePick : NgbTimeStruct = {hour:getHours,minute:getMinutes,second:getSeconds};
  //     this.form.encounter_time.setValue(timePick);
  //   }else{
  //     let timeArr = timeStrVal.split(':');
  //     if(timeArr.length>=2){
  //       let hours = 0;
  //       let mints = 0;
  //       let cHrs = parseInt(timeArr[0]);
  //       let cMin = parseInt(timeArr[1]);
  //       if(cHrs<=23){
  //         hours = cHrs;
  //       }else{
  //         hours = cHrs - 24;
  //       }
  //       if(cMin<=59){
  //         mints = cMin;

  //       }else{
  //         mints = cMin - 60;
  //       }
  //       let timePick = {hour : hours,minute : mints}
  //       this.form.encounter_time.setValue(timePick);
  //     }
  //   }
  //   console.log('time Str changed:',this.form.encounter_time_str.value);
  // }
  // initEncounterTime(){
  //   var date = new Date(); 
  //   var getHours = date.getHours();
  //   var getMinutes = date.getMinutes();
  //   let timeHrs  = getHours<10?('0'+getHours):getHours;
  //   let timeMin  =  (getMinutes<10?('0'+getMinutes):getMinutes);
  //   let time = timeHrs + ':' + timeMin
  //   this.chargeForm.get('encounter_time_str').setValue(time);
  //   this.chargeForm.get('encounter_time').setValue({hour: getHours, minute: getMinutes});

  // }
  /*******************************************************/
  isCopayViewOnly = false;
  ngAfterViewInit()
  {
    this.urlSubscription = this.route.data.pipe(delay(100)).subscribe(p=>{ 
      if(p['action'] == "View")
      {
        this.IsViewOnly=true;
        this.isCopayViewOnly = true;
        this.advancePaymentPopupSettings['isReadOnly'] = true;
        this.chargeForm.disable();
        if(this.diagnosisListViewEnabled){
          this.draggableDisable = true;
        }
      }
    });

    this.chargeOpenFrom = this.shareData.getLocalData('charge-open-from');
    if (this.view == 'template') {
      this.modeParamSubscription = this.route.queryParamMap.pipe(delay(100)).subscribe(p => {
        this.isChargeConvertedFromInstoProf = p.get('converted_from_inst_to_prof')? true : false;
        this.chargeID = p.get('id');
        this.isDental = p.get('isDental') == 'true' ? true : false;
        this.insuranceCtrlSettings.isDental = this.isDental;
        this.bill_ID = p.get('bill_id');
        this.action = p.get('action');
        this.appointmentID = p.get('appointment_id');
        this.institutionalChargeId = p.get('institutionalChargeId');
        this.professionalChargeId = p.get('professionalChargeId');
        this.record_id = p.get('record_id');
        if(this.bill_ID || this.institutionalChargeId || this.professionalChargeId){
          this.insuranceCtrlSettings['isCreate_Or_Convert_Charge'] = true;
        }
        setTimeout(() => {
          this.setInitial();
        }, 100); // a little delay to inilize a dental procedure of charge procedure object

      });
    }
    else if (this.chargeID) {
      setTimeout(() => {
        this.setInitial();
      }, 100);// a little delay to inilize a dental procedure of charge procedure object
    }
    else if (this.claimID) {
      setTimeout(() => {
        this.setInitialForClaim();
      }, 100);// a little delay to inilize a dental procedure of charge procedure object
    }
    else if (this.view == 'popup' && this.appointmentID) { // dashboard=>un-charge appointments=>create charge
      this.setInitial();
    }

  }
  setInitial() {
    this.encounter_visit_type_required = false;
    if (this.componentName == 'eSuperBill')
      this.setupSuperBill(true);

    if (this.componentName == "charge")
      this.setupCharge();

    if(!this.isDental){
      this.getVisitReasonUtility();
      this.getVisitTypeUtility();
      if(environment.name == 'production' && (this.current_practice_id == '204' || this.current_practice_id == '449')){
        this.chargeForm.get('encounter_visit_type').setValidators([Validators.required]);
        this.chargeForm.get('encounter_visit_type').setErrors({required : true});
        this.encounter_visit_type_required = true;
      }
    }else{
      this.chargeForm.get('encounter_visit_type').clearValidators();
    }
    this.chargeForm.get('encounter_visit_type').updateValueAndValidity();

    if ((this.chargeID && this.chargeID != null && this.chargeID != '')) {
      this.insuranceCtrlSettings['formState'] = "edit";
      this.getChargeData(this.chargeID, this.componentName);
    } else {
      this.insuranceCtrlSettings['formState'] = "add";
      this.chargeID = "";

      // Copy eSuperBill
      if (this.componentName == "eSuperBill" && (this.action == "Copy")) {
        this.insuranceCtrlSettings['formState'] = "edit";
        this.copyCharge();
      } // Create charge from eSuperBill
      else if (this.bill_ID) {
        this.insuranceCtrlSettings['formState'] = "edit";
        this.getChargeData(this.bill_ID, "eSuperBill");
      }
      else if (this.institutionalChargeId) {
        this.insuranceCtrlSettings['formState'] = "edit";
        this.getChargeData(this.institutionalChargeId, "");
      }
      else if (this.professionalChargeId) {
        this.insuranceCtrlSettings['formState'] = "edit";
        this.getChargeData(this.professionalChargeId, "");
      }
      else {
        let institutional_payer_alert_patient = localStorage.getItem('institutional_payer_alert_patient');
        if((this.isInstitutionalCharge || this.isChargeConvertedFromInstoProf) && institutional_payer_alert_patient && JSON.parse(institutional_payer_alert_patient) && this.router.url.indexOf('/patient/') == -1){
          institutional_payer_alert_patient = JSON.parse(institutional_payer_alert_patient)
          this.form.patient_name.patchValue(institutional_payer_alert_patient['full_name']?institutional_payer_alert_patient['full_name'] : institutional_payer_alert_patient['name']);
          this.form.pid.patchValue(institutional_payer_alert_patient["pid"]);
          this.selectedPatient(institutional_payer_alert_patient);
        }else{
          //When Charge/eSuperBill Open from Patient Module.
          //Set Patient Control Value and Disable this.
          this.getCurrentPatient();
        }
        let chargeObj = new Charge();
        let cProcedure = new ChargeProcedure();

        cProcedure.dos_start = this.getToday();
        cProcedure.dos_end = this.getToday();
        cProcedure.dos = this.getToday();
        cProcedure.charge_id = this.chargeID;
        cProcedure.charge_amount = '0';
        cProcedure.rx_units = '1';
        cProcedure.rx_unit_type = 'UN';
        cProcedure.unit = '1';
        cProcedure.unit_type = 'UN';
        chargeObj.ChargeProcedure.push(cProcedure);
        chargeObj.location_id = localStorage.getItem('current_location_id');
        chargeObj.patient_name = this.form.patient_name.value;
        chargeObj.pid = this.form.pid.value;
        if (chargeObj.location_id) {
          this.onLocationChange(chargeObj.location_id)

        } else if (chargeObj.location_id == '') {
          chargeObj.location_id = null;
        }
        if(this.isInstitutionalCharge){
          chargeObj.admission_date = this.getToday();
          chargeObj.admission_hour = {hour: new Date().getHours(),minute: new Date().getMinutes()};
        }
        if (this.isCreateChargeForm || this.router.url.search('billing/create-charge') != -1 || this.router.url.search('billing/create-uncharged-appointment') != -1) {
          this.isCreateChargeForm = true;
          console.log(this.appointmentID);
          let unchargedApp = this.shareData.getLocalData('create-charge');
          let paramObj = { params: { event_id: this.appointmentID } };
          this.shareData.showHideLoader('show');
          this.is_hospice_enabled = false;
          this.billingService.getUnchargedAppointmentsByID(paramObj).subscribe(res => {
            let response = res['response'];
            this.shareData.showHideLoader('hide');

            if (response.code == 0) {
              let unchargedAppLatest = response.data;
              if (unchargedApp) {
                if (this.appointmentID == unchargedApp['appointment_id']) {
                  chargeObj.appointment_id = this.appointmentID;
                  var date = this.dateParser.parse(unchargedApp['appointment_date']);
                  var dateTime = new DatePipe('en-US').transform(unchargedApp['appointment_date'], 'MM/dd/yyyy hh:mm a');
                  // var dateTime = datePipe.transform(unchargedApp['appointment_date'],'MM/DD/YYYY');
                  chargeObj.dos_date = date;
                  chargeObj.dos_date_end = date;
                  chargeObj.appointment_date = dateTime;
                  chargeObj.pid = unchargedApp['pid'];
                  chargeObj.patient_name = unchargedApp['patient_name'];
                  var locObj = { id: unchargedApp['location_id'], name: unchargedApp['location_name'] };
                  chargeObj.location_id = locObj;
                  chargeObj.rendering_provider_id = unchargedApp['provider_id'];
                  chargeObj.rendering_provider_name = unchargedApp['provider_name'];
                  this.form.patient_name.disable();
                  this.form.rendering_provider_name.disable();
                  if (chargeObj.location_id['id']) {
                    this.onLocationChange(chargeObj.location_id['id'])
                  }
                  this.setCPTDOSDate(date, cProcedure);
                  if (unchargedAppLatest['copay_data']) {
                    //pid is missing in appointment api's response;
                    unchargedAppLatest['copay_data']['pid'] = unchargedApp['pid'];
                  }
                  if (unchargedAppLatest['advances_data']) {
                    for (let i = 0; i < unchargedAppLatest['advances_data'].length; i++) {
                      if (unchargedAppLatest['advances_data'][i]['is_default']) {
                        chargeObj.Advances = unchargedAppLatest['advances_data'][i];
                        break;
                      }

                    }
                  }

                  chargeObj.Copay = unchargedAppLatest['copay_data'];
                  chargeObj.copay = unchargedAppLatest['copay_data'] ? unchargedAppLatest['copay_data']['amount'] : 0;
                  chargeObj.copay_type = unchargedAppLatest['copay_data'] ? unchargedAppLatest['copay_data']['copay_type'] : null;
                  chargeObj.advance = chargeObj.Advances ? chargeObj.Advances['amount_paid_debit'] : 0;
                  if (chargeObj.Copay && chargeObj.Copay['omni_paid']) {
                    this.form.is_paid.setValue(true);
                  }

                  this.currCopayPayment = unchargedAppLatest['copay_data'];
                  this.currCopayPayment["paid_amount_debit"] = this.currCopayPayment["amount"];
                  if (chargeObj.Copay && chargeObj.Copay['paid'] && chargeObj.Copay['paid'] != "0") {
                    if (chargeObj['Copay']['copay_info']) {
                      chargeObj['Copay']['copay_info']['is_paid'] = true;
                    } else {
                      chargeObj['Copay']['copay_info'] = {};
                      chargeObj['Copay']['copay_info']['is_paid'] = true;
                    }
                  } else {
                    chargeObj.Copay = null;
                    this.currCopayPayment = null;
                  }
                  this.advancePopupSettings['payment'] = this.currCopayPayment;
                  this.advancePopupSettings['patient'] = {pid : unchargedApp['pid'], name : unchargedApp['patient_name']};
                  this.advancePaymentPopupSettings['patient'] = {pid : unchargedApp['pid'], name : unchargedApp['patient_name']};
                  chargeObj.Advances["amount_paid_debit"] = chargeObj.Advances["amount"];
                  chargeObj.Advances["is_active"] = 'true';
                  this.currAdvancePayment = chargeObj.Advances;
                  this.currAdvancePayment['appointment_id'] = this.appointmentID;
                  if (this.currAdvancePayment['is_paid'] == true || this.currAdvancePayment['omni_paid']) {
                    this.form.advance.disable();
                  }
                  if (unchargedAppLatest['patients'] && unchargedAppLatest['patients'][0]) {
                    if(unchargedAppLatest['patients'][0]['is_hospice'] != "0" && unchargedAppLatest['patients'][0]['hospice_organization']){
                      this.is_hospice_enabled = true;
                    }else{
                      this.is_hospice_enabled = false;
                    }
                    let insurance_default_list = [];
                    if (unchargedAppLatest['patients'][0]['self_pay'] == "1") {
                      insurance_default_list.push({
                        id: -1,
                        insurance_type: "Patient",
                        plan_id: -1,
                        plan_name: "Patient",
                        plan_type: "",
                        self_pay: "1",
                        type: "PA"
                      });
                      chargeObj.insurance_name = insurance_default_list;
                    } else if (unchargedAppLatest['insurances_data'] && unchargedAppLatest['insurances_data'].length > 0) {
                      let count = 0;
                      for (let insurance in unchargedAppLatest['insurances_data']) {
                        //bind Ist responsible party
                        if (count == 0) {
                          chargeObj.responsible_party = unchargedAppLatest['insurances_data'][insurance]['type'];
                        }
                        let insuranceObj = unchargedAppLatest['insurances_data'][insurance];
                        insuranceObj['insurance_id'] = insuranceObj['id'];
                        insuranceObj['plan_id'] = insuranceObj['provider'];
                        insurance_default_list.push(insuranceObj);
                        count++;
                      }
                      chargeObj.insurance_name = insurance_default_list;
                    }
                  }
                  if(unchargedAppLatest['conf_call'] == 'yes'){
                    chargeObj.conf_call = true;
                  }else{
                    chargeObj.conf_call = false;
                  }
                }else{
                  // chargeObj.appointment_id = appointment_id
                  // chargeObj.dos_date = null;
                  // chargeObj.dos_date_end = null;
                  // this.setCPTDOSDate();
                  this.router.navigate(['/billing/uncharged-appointments']);

                }
                chargeObj.encounter_date = this.getCurrentDateTimeString();
                this.renderingProviderID = Object.assign({}, { id: chargeObj.rendering_provider_id });
                this.chargeForm.patchValue(chargeObj, { emitEvent: false });
                //do this to filter Claims Status Lookup data on first load(add case)
                this.form.claim_status.setValue('6');//Default value will be 'New Charge'
                this.patientValueChanges = true;
                this.setCPTDOSLimitWraper();

              } else {
                // chargeObj.appointment_id = appointment_id
                // chargeObj.dos_date = null;
                // chargeObj.dos_date_end = null;
                // this.setCPTDOSDate();
                this.router.navigate(['/billing/uncharged-appointments']);

              }
            } else if (response.code == -1) {

              this.toasterService.error(response.msg);
            }
          }, err => {
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });


        } else {
          chargeObj.dos_date = this.getToday();
          chargeObj.dos_date_end = this.getToday();
          //chargeObj.appointment_date = this.getCurrentDateTimeString();
          this.isCreateChargeForm = false;
          chargeObj.encounter_date = this.getCurrentDateTimeString();
          this.renderingProviderID = Object.assign({}, { id: chargeObj.rendering_provider_id });
          this.chargeForm.patchValue(chargeObj, { emitEvent: false });
          //do this to filter Claims Status Lookup data on first load(add case)
          this.form.claim_status.setValue('6');//Default value will be 'New Charge'
          this.setCPTDOSLimitWraper();
          this.patientValueChanges = true;
        }
        // var appointmentDate = this.form.appointment_date.value;
        // if(appointmentDate==""){
        //   chargeObj.dos_date = this.getToday();
        //   chargeObj.dos_date_end = this.getToday();
        // }else{

        // }
        // chargeObj.encounter_date = this.getCurrentDateTimeString();
        // this.renderingProviderID = Object.assign({}, {id :  chargeObj.rendering_provider_id});
        // this.chargeForm.patchValue(chargeObj,{emitEvent: false});
        // this.setCPTDOSLimitWraper();
        // renderingProviderSpTitle
      }
    }
  }

  setInitialForClaim() {

    if (this.IsViewOnly) {
      this.chargeForm.disable();
    }

    this.insuranceCtrlSettings['formState'] = "edit";
    this.getClaimData(this.claimID);

  }

  getCurrentPatient() {

    if (this.router.url.indexOf('/patient/') > -1 && !this.chargeID && !this.bill_ID) {
      this.patientSubscription = this.shareData.currentPatient.subscribe(res => {
        if(res){
          this.form.patient_name.patchValue(res["FirstName"] + ' ' + res["LastName"]);
          this.form.pid.patchValue(res["pid"]);
          this.form.patient_name.disable();

          var patient = {
            DOB: res["DOB"],
            age: res['Age'],
            deceased_date: res['deceased_date'],
            patient_location_id: res['default_location'],
            patient_location: res['default_location_name'],
            dob: res["DOB"],
            file: res['file'],
            fname: res['FirstName'],
            full_name: res['title'] + ' ' + res['FirstName'] + ' ' + res['LastName'],
            inactivate_datetime: res['inactivate_datetime'],
            inactive_comments: res['inactive_comments'],
            inactive_reason: res['inactive_reason'],
            is_active: res['is_active'],
            lname: res['LastName'],
            mimeType: res['mimeType'],
            mrn: res["mrn"],
            name: res["name"],
            pid: res["pid"],
            provider_id: res['rendering_id'],
            provider_name: res['rendering_name'],
            // provider_specialty_id: "9837",// need to add
            // provider_specialty_name: "Advanced Practice Dental Therapist", // need to add
            referring_id: res['referring_id'],
            referring_name: res['referring_name'], // empty
            self_pay: res['self_pay'],
            sex: res['sex'],
            street: res['street'],
            title: res['title'],
            is_hospice: res['is_hospice']
          };
          setTimeout(() => {
            this.selectedPatient(patient);
          }, 200);

        }
      }, err => { });
    }

  }

  setDefaultChargeAmount(index = 0) {
    this.CPTControlsArr.at(index).get('charge_amount').setValue(0);
  }



  setCPTDOSDate(date = null, chargeProcedure = null) {
    if (chargeProcedure) {
      for (let i = 0; i < this.CPTControlsArr.length; i++) {
        this.CPTControlsArr.at(i).get('dos_start').setValue(date);
        this.CPTControlsArr.at(i).get('dos_end').setValue(date);
        chargeProcedure['dos_start'] = date;
        chargeProcedure['dos_end'] = date;

      }
    } else {

      for (let i = 0; i < this.CPTControlsArr.length; i++) {
        this.CPTControlsArr.at(i).get('dos_start').setValue(date);
        this.CPTControlsArr.at(i).get('dos_end').setValue(date);

      }
    }
  }
  setReferralControlSettings() {
    this.referralSettings.inputControl = this.chargeForm.controls['referral_no'];
    this.referralSettings.form = this.chargeForm;
    this.referralSettings.params.no_type = 'referral_no';
    this.referralSettings.mainComponent = 'charge';

    this.priorApprovalSettings.inputControl = this.chargeForm.controls['prior_approval_no'];
    this.priorApprovalSettings.form = this.chargeForm;
    this.priorApprovalSettings.params.no_type = 'provider_auth_no';
    this.priorApprovalSettings.mainComponent = 'charge';

  }

  ngOnDestroy() {
    if (this.billingProviderSubscription) {
      this.billingProviderSubscription.unsubscribe();
    }
    if (this.renderingProviderSubscription) {
      this.renderingProviderSubscription.unsubscribe();
    }
    if (this.diagnosisSubscription) {
      this.diagnosisSubscription.unsubscribe();
    }
    if (this.urlSubscription) {
      this.urlSubscription.unsubscribe();
    }
    if (this.modeParamSubscription) {
      this.modeParamSubscription.unsubscribe();
    }
    // if (!this.listSettingFlag) {
    //   this.chargeOpenFrom == 'clean-claims' ? this.shareData.clearLocalData('clean-list-setting') : this.shareData.clearLocalData('charge-list-setting');
    //   //this.shareData.clearLocalData('charge-list-setting');
    //   this.listSettingFlag = false;
    // }
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
    if (this.missingToothSubscription) {
      this.missingToothSubscription.unsubscribe();
    }

    if (this.patientSubscription) {
      this.patientSubscription.unsubscribe();
    }
    console.log('create-charge destroy');
    this.shareData.clearLocalData('create-charge');
    if(!this.institutionalChargeId && !this.professionalChargeId && !this.isConvertCharge) {
      this.shareData.clearLocalData('charge-open-from');
    }
    if (this.orderingProviderSubscription) {
      this.orderingProviderSubscription.unsubscribe();
    }
    if (this.servicingProviderSubscription) {
      this.servicingProviderSubscription.unsubscribe();
    }
    if(this.Ub04CodeSubscription) {
      this.Ub04CodeSubscription.unsubscribe();
    }
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
    localStorage.removeItem("current_review_tab");
    if(this.claimStatusValSubscription){
      this.claimStatusValSubscription.unsubscribe();
    }
    if(this.billTypeValSubscription){
      this.billTypeValSubscription.unsubscribe();
    }
    if(this.holdClaimReasonValSubscription){
      this.holdClaimReasonValSubscription.unsubscribe();
    }
    if(this.posValSubscription){
      this.posValSubscription.unsubscribe();
    }
    if(!this.keep_institutional_payer_alert_patient){
      localStorage.removeItem("institutional_payer_alert_patient");
    }
    if(this.locationIdValSubscription){
      this.locationIdValSubscription.unsubscribe();
    }
    if(this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
    if(this.sidebarSubscription){
      this.sidebarSubscription.unsubscribe();
    }
  }

  //#region " Charges Start's "

  getCurrDiagnosis() {
    this.diagnosisSubscription = this.form.diagnosis.valueChanges.subscribe(diagnosis => {
      this.setDxDiagnosisList(diagnosis);
    })
  }
  setDxDiagnosisList(diagnosis) {
    let arr = [];
    this.dxPointerList = [];
    var codeArr = [];
    var pointerCount = 0;
    for (let index in diagnosis) {
      for (let dgObj in diagnosis[index]) {

        //Initially Clear all the validators
        this.diagnosisArr.at(parseInt(index)).get(dgObj).clearValidators()
        this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({ emitEvent: false });
        pointerCount++
        if (diagnosis[index][dgObj].code || diagnosis[index][dgObj].icd10_code) {
          var code = diagnosis[index][dgObj].icd10_code ? diagnosis[index][dgObj].icd10_code : (diagnosis[index][dgObj].code ? diagnosis[index][dgObj].code : null);
          // var code = diagnosis[index][dgObj].icd10_code?diagnosis[index][dgObj].icd10_code:diagnosis[index][dgObj].id;
          if (codeArr[code]) {
            this.diagnosisArr.at(parseInt(index)).get(dgObj).setValidators([Validators.pattern('unique')]);
            this.diagnosisArr.at(parseInt(index)).get(dgObj).setErrors({ pattern: true });
            this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({ emitEvent: false });
          } else {
            this.diagnosisArr.at(parseInt(index)).get(dgObj).clearValidators()
            this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({ emitEvent: false });
          }
          // this.diagnosisArr.at(pIndex).get(dgObj).enable();
          if (diagnosis[index][dgObj].icd10_code) {
            let dObj = Object.assign({}, diagnosis[index][dgObj]);
            dObj['pointer'] = pointerCount;
            diagnosis[index][dgObj]['index'] = pointerCount;
            this.dxPointerList.push(dObj);

            codeArr[diagnosis[index][dgObj].icd10_code] = dObj
            // dObj['pointer'] = pointerCount + " : " + diagnosis[index][dgObj].icd10_code;
            // this.dxPointerList.push(diagnosis[index][dgObj]);
          } else if (diagnosis[index][dgObj].code) {
            let dObj = Object.assign({}, diagnosis[index][dgObj]);
            dObj['icd10_code'] = dObj.code;
            dObj['pointer'] = pointerCount;
            diagnosis[index][dgObj]['index'] = pointerCount;
            codeArr[dObj.code] = dObj

            this.dxPointerList.push(dObj);
          }
          let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
          let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
          var existingValidators: any = this.diagnosisArr.at(parseInt(index)).get(dgObj).validator;
          var _validator: any = this.diagnosisArr.at(parseInt(index)).get(dgObj).validator && this.diagnosisArr.at(parseInt(index)).get(dgObj).validator(this.diagnosisArr.at(parseInt(index)).get(dgObj));
          let invalidDateError = {invalidEffectiveDates:true};
          let validatorArr = [effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US')),checkICD10CodeValidity()];
          if(existingValidators != null && _validator && JSON.stringify(_validator) != JSON.stringify(invalidDateError)){
            validatorArr.push(existingValidators);
          }
          if(parseInt(index) == 0 && dgObj == '0'){
            //Primary Diagnosis Validity
            validatorArr.push(checkICD10CodeRangeValidity());
            validatorArr.push(checkPrimaryICDCodeValidity(this.nonPrimaryICDList));
          }
          this.diagnosisArr.at(parseInt(index)).get(dgObj).setValidators(validatorArr);
          this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({ emitEvent: false });
        }
      }

    }
    if (this.dxPointerList.length == 0) {
      this.diagnosisArr.at(0).get('0').setValidators([Validators.required]);
      this.diagnosisArr.at(0).get('0').setErrors({ required: true });
      this.diagnosisArr.at(0).get('0').updateValueAndValidity({ emitEvent: false, onlySelf: true });
    } else {
      // this.diagnosisArr.at(0).get('0').clearValidators();
      // this.diagnosisArr.at(0).get('0').updateValueAndValidity({ emitEvent: false, onlySelf: true });

      // console.log(this.diagnosisArr.at(0).get('0'));
    }
    let current_practice = localStorage.getItem('current_practice_id');
    for (let i = 0; i < this.CPTControlsArr.length; i++) {

      var dgArr: Array<any> = [];
      if (this.CPTControlsArr.at(i).get('diagnosis_pointer').value) {


        for (let j = 0; j < this.CPTControlsArr.at(i).get('diagnosis_pointer').value.length; j++) {
          var dxArr: Array<any> = [];
          dxArr = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;

          let dxPointerFound: boolean = false;
          for (let k = 0; k < this.dxPointerList.length; k++) {
            if (dxArr[j].pointer == this.dxPointerList[k].pointer) {
              // dxPointerFound = true;
              // break;
              dgArr.push(dxArr[j]);

            }


          }
          // if(dxPointerFound==false){

          // //  this.CPTControlsArr.at(i).get('diagnosis_pointer').value.splice(j,1,"");
          //  this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([]);

          // }

        }
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue('');
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(dgArr);

        // Practice based pointers CC-28135
        if(current_practice=='320' || current_practice=='387' || current_practice=='450'){
            // Add Mode select ICD 1 to 4 
            if(!this.chargeID && this.dxPointerList.length > 0){
               this.addIcdsUpto4(i);
            }
        }
        else {
          // Add Mode select ICD 1 by default
          if (!this.chargeID && this.dxPointerList.length > 0 && dgArr.length == 0) {
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
          }
        }

      }
      else {

        // Practice based pointers CC-28135
        if (current_practice == '320' || current_practice == '450') {
          // Add Mode select ICD 1 to 4 
          if (!this.chargeID && this.dxPointerList.length > 0) {
            this.addIcdsUpto4(i);
          }
        }
        else {
          // Add Mode select ICD 1 by default
          if (!this.chargeID && this.dxPointerList.length > 0) {
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
          }
        }
      }

    }

  }

  addIcdsUpto4(i) {
    if (this.dxPointerList.length > 4)
      this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList.slice(0, 4));
    else
      this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList);
  }

  getChargeData(id, from) {
    var paramObj = {
      params: {
        id: id,
      }
    }
    if(this.professionalChargeId || (this.isInstitutionalCharge && this.bill_ID)) {
      paramObj.params["is_institutional_data"] = true;
    }
    if(this.componentName=='charge'){
      paramObj.params["screen"] = 'billing_charges';
      paramObj.params["is_payments_info_required"] = 1;
      this.getInsurancePaymentIds(id);
    }
    this.getCharge(paramObj, from);
  }

  getClaimData(id) {
    var paramObj = {
      params: {
        id: id,
        response: 'detailed'
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {
          this.fillChargeObject(response.data);
        }
      } else {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  fillChargeObject(data) {
    if(this.isInstitutionalCharge && data['appointment_type_id'] != '4' && !this.professionalChargeId && !this.bill_ID){
      this.router.navigate(['/billing/charges']);
      this.toasterService.error('Charge type does not match, unable to open this charge.');
      return;
    }
    if(data['appointment_type_id'] == '4' && !this.isInstitutionalCharge && !this.institutionalChargeId && this.view == 'template') {
      this.isConvertCharge=true;
      if(this.isFromPatientModule) {
        this.router.navigate(['/patient/'+ data['pid'] +'/billing/edit-institutional-charge'], { queryParams: { id: data['id']} });
      } else {
        this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: data['id']} });
      }
    }
    else if(data['appointment_type_id'] == '4' && !this.isInstitutionalCharge && !this.institutionalChargeId && this.view == 'popup') {
      this.isInstitutionalCharge = true;
      this.addInstituionalChargeControls();
      this.getPatientStatusListOptions();
      this.getAdmissionTypeListOptions();
      this.getAdmissionSourceListOptions();
      this.getInstitutionalClaimFrequencyListOptions();
      this.subscribeBillTypeValue();
      this.getBillTypesListOptions();
      this.detectUb04CodeChanges();
    }
    this.patient_alerts = null;
    if(data && data['FormEncounter']){
      this.serial_number=data['FormEncounter']['serial_number'];
    }
    if (data && data['Patient']) {
      if(data['Patient']['is_hospice']!="0" && data['Patient']['hospice_organization']){
        this.is_hospice_enabled = true;
      }else{
        this.is_hospice_enabled = false;
      }
      if(data['Patient']['is_patient_alert'] && data['Patient']['patient_alert']){
        this.patient_alerts = data['Patient']['patient_alert'];
      }
    }
    //This below if check related CC-30481.
    // On edit Charge if eSuperbill level Copay (ChargeCopay) exist
    // Then we we will bind that copay for view purposes only in disable mode. It cannot
    // be saved in billing charge. 
    if(data['ChargeCopay'] && data['ChargeCopay']['id']){
      data["Copay"] = data['ChargeCopay'];
      data['copay'] = data['ChargeCopay']['amount'];
      this.isCopayViewOnly = true;
      this.isChargeCopay = true;
    }
    if(data['ChargeAdvances'] && data['ChargeAdvances'].length>0){
      data["Advances"] = data['ChargeAdvances'];
      this.form.advance.disable();
      this.advancePaymentPopupSettings['isReadOnly'] = true;
      //this.enableAdvancesVoidRefund = false;
    }

    if(data["Copay"]){
      if(data["Copay"][0]){
        this.copayList = this.createCopayAndAdvancesLogs(data["Copay"],'copay');
        if(this.componentName=='charge'){
          let defaultCopayExist : boolean = false;
          //We will get multiple headers of copay payment
          //so we have to check here which header to select.
          for (let i = 0; i < data["Copay"].length; i++) {
            if (data["Copay"][i]['is_default']) {
              defaultCopayExist = true;
              this.currCopayPayment = data['Copay'][i];
              this.currCopayPayment['copay_info'] = data['copay_info'];
              break;
            }
          }
          if (!defaultCopayExist) {
            //All copay entries are used and now we have to create a 
            //new copay header.
            this.currCopayPayment = {
              amount: 0,
              balance: 0,
              is_paid: (data['copay_info'] && data['copay_info']['is_paid'])?data['copay_info']['is_paid'] : false,
              //ledger_account_id: "15" that might be different for each practice so it would be set by backend
            }
          }
          if (this.currCopayPayment['PatientPaymentsDetail'] && this.currCopayPayment['PatientPaymentsDetail'].length > 0) {
            let copay_ = this.currCopayPayment['PatientPaymentsDetail'].filter(p => p.paid_amount_debit > 0);
            if (copay_.length > 0) {
              this.paymentDetail = copay_[0];
              this.currCopayPayment.amount_paid_debit = data['copay_info'] ? data['copay_info']['amount'] : '0';
              this.currCopayPayment.amount_paid_credit = this.paymentDetail.paid_amount_credit;
              this.currCopayPayment.paid_amount_debit = data['copay_info'] ? data['copay_info']['amount'] : '0';
              this.currCopayPayment.paid_amount_credit = this.paymentDetail.paid_amount_credit;
              this.currCopayPayment.amount = data['copay_info'] ? data['copay_info']['amount'] : '0'
            }
          }
        }
        this.advancePopupSettings['payment'] = this.currCopayPayment;
      } else {
        //In convert eSuperbill to Billing Charge If copay's paid is checked in eSuperbill then  
        //it should be checked during convert case too.
        if(this.bill_ID){
          
          //This below if check related CC-30481.
          if(data['Copay'] && data['Copay']['id']){
            this.isCopayViewOnly = true;
          }
          if(data['Copay'] && data['Copay']['paid'] && data['Copay']['paid']!="0"){
            if(data['Copay']['copay_info']){
              data['Copay']['copay_info']['is_paid'] = true;
            } else {
              data['Copay']['copay_info'] = {};
              data['Copay']['copay_info']['is_paid'] = true;
            }
          }else{
            // This below if check related CC-30481.
            // We don't need to empty the json here because according to our ticket
            // Copay json will automatically be empty before save for create charge
            // if it is taken at eSuperbill level.
            // data['Copay'] = null;
          }
        }
        this.currCopayPayment = data['Copay'];
        this.advancePopupSettings['payment'] = this.currCopayPayment;
      }


      this.billing_claimsList = data["billing_claims"] ? data["billing_claims"] : [];


      if (this.componentName == 'eSuperBill') {
        if(this.currCopayPayment){
          this.currCopayPayment["paid_amount_debit"] = this.currCopayPayment["amount"];
        }
        this.advancePopupSettings['payment'] = this.currCopayPayment;
        data.location = data.LocationData ? data.LocationData.name : data.location;
      }

    }

    // Incase when charge is created from eSuperBill
    if (this.bill_ID) {
      data.charge_id = this.bill_ID;
      data.id = "";
      if (data["FormEncounter"]) {
        //Here we are not using FormEncounter's appointment date because of tz issue
        if(data["encounter_date"]){
          data.appointment_date = data["encounter_date"];
        }else if(data["appointment_date"]){
          data.appointment_date = data["appointment_date"];
        }
        data.dos_date = data.appointment_date;
        data.dos_date_end = data.appointment_date;
        this.appointmentID = data["FormEncounter"].appointment_id ? data["FormEncounter"].appointment_id : this.appointmentID;
      }

      // if (!data.appointment_date && data.encounter_date) {
      //   data.appointment_date = data.encounter_date;
      //   data.dos_date = data.encounter_date;
      //   data.dos_date_end = data.encounter_date;
      // }

      this.appointmentID = !this.appointmentID && data.appointment_id ? data.appointment_id : this.appointmentID;
      data.appointment_id = this.appointmentID
      data.location = data.LocationData ? data.LocationData.name : data.location;

    }
    if (data["Advances"]) {
      var advancesArr = data["Advances"];
      var newAdvancesArr = [];
      var newAdancePayment = new AdvancePayment();
      newAdancePayment.payment_date = this.shareData.getToday();
      let defaultAdvancesExist: boolean = false;
      if (data["Advances"] && data["Advances"][0]) {
        this.advancesList = this.createCopayAndAdvancesLogs(data["Advances"], 'advances');
      }
      for(let i=0;i<advancesArr.length;i++){
        if(advancesArr[i]['is_default']){
          defaultAdvancesExist = true;
          newAdvancesArr.push(advancesArr[i]);
          break;
        }
      }
      if(!defaultAdvancesExist){
        newAdvancesArr = [];
      }
      if (newAdvancesArr.length == 0 && advancesArr["charge_id"] == this.chargeID) {
        // newAdvancesArr.push(advancesArr);
      }
      else if(this.bill_ID && !Array.isArray(advancesArr))
      {
        // typeof advancesArr == 'object'
        advancesArr["amount_paid_debit"] = advancesArr["amount"];
        advancesArr["is_active"] = 'true';
        newAdvancesArr.push(advancesArr);
      }


      this.currAdvancePayment = newAdvancesArr.length > 0 ? newAdvancesArr[0] : newAdancePayment;
      // this.currAdvancePayment.paid==true||
      if (this.currAdvancePayment['is_paid'] == true || this.currAdvancePayment['omni_paid']) {
        this.form.advance.disable();
        this.advancePaymentPopupSettings['isReadOnly'] = true;
      }
      if(this.bill_ID && this.currAdvancePayment['id']){
        this.form.advance.disable();
        this.advancePaymentPopupSettings['isReadOnly'] = true;
      }
      if(this.currAdvancePayment && this.currAdvancePayment['amount_paid_debit']){
        //This check is, If Advance amount changed from Advane Payment settings
        // Then updated amount should be displayed in charge level advance amount.
        data['advance'] = this.currAdvancePayment['amount_paid_debit'];
      }



    }
    this.isDental = data['appointment_type_id'] == '2' ? true : false;
    this.insuranceCtrlSettings.isDental = this.isDental;
    this.insuranceCtrlSettings.isInstitutional = (data['appointment_type_id'] == '4' && !this.institutionalChargeId) || this.professionalChargeId || (this.isInstitutionalCharge && this.bill_ID) ? true : false;
    this.status = data['status'] ? data['status'] : status;
    data["ChargeProcedure"] = data["BillingChargeProcedure"] ? data["BillingChargeProcedure"] : data["ChargeProcedure"];
    this.deletedGcodesItems = data["BillingChargeProcedure"] ? data["BillingChargeProcedure"] : data["ChargeProcedure"];
    data['insurance_name'] = data['BillingChargeInsurance'] ? data['BillingChargeInsurance'] : data['ChargeInsurances'];
    if (this.claimID) {
      data['insurance_name'] = data['BillingClaimInsurance'];
      data["ChargeProcedure"] = data['BillingClaimProcedure'];
    }
    if(data["ChargeProcedure"] && data["ChargeProcedure"].length > 0){
      data["ChargeProcedure"] = this.arrangeArrayByPPSCode(data["ChargeProcedure"]);
    }
    this.billingChargePayment = data["BillingChargePayments"] && data["BillingChargePayments"].length>0? data["BillingChargePayments"] : [];
    // GCODES COMBINATION
    if(!this.isDental){
      if(data["ChargeProcedure"] && data["ChargeProcedure"].length>0){
        if(this.charge_procedure  && data["ChargeProcedure"][0].cpt_code && data["ChargeProcedure"][0].cpt_code.gcodeCodeCombinations){
        this.charge_procedure.gcodePpsCombination=data["ChargeProcedure"][0].cpt_code.gcodeCodeCombinations;
        }
        this.setPpsGcodesIds(data["ChargeProcedure"]);
      }
    }
    data["claim_status"] = data["billing_claim_status"] ? data["billing_claim_status"] : data["claim_status"];
    if(data['billing_claims'] && data['billing_claims'].length>0){
      let max = parseInt(data['billing_claims'][0].id);
      this.claimStatusOptionID=data['billing_claims'][0]['billing_claim_status'];
      for (let i = 0; i < data['billing_claims'].length; i++) {
        if (parseInt(data['billing_claims'][i].id)>max) {
          max = parseInt(data['billing_claims'][i].id);
          this.claimStatusOptionID=data['billing_claims'][i]['billing_claim_status'];
        }
      }
    }else{
      this.claimStatusOptionID=data['billing_claim_status']?data['billing_claim_status']:"";
    }

    // set only selected Insurance or SelfPay
    let selected_insurance = [];
    if (data.responsible_party && data['insurance_name']) {
      selected_insurance = data.responsible_party == "PA" ?
        data['insurance_name'].filter(p => p.type == data.responsible_party)
        : data['insurance_name'].filter(p => p.type != "PA");
    }

    data['insurance_name'] = selected_insurance;

    //In create charge scenario if coming insurance from
    //eSuperbillis self pay and Patient Insurances 
    //also exist then set Patient Insurance ie. P,S,T than PA
    if (this.bill_ID) {
      let arr = [];
      if (data['Patient'] && data['Patient']['self_pay'] == "1") {
        arr.push({
          id: -1,
          insurance_type: "Patient",
          plan_id: -1,
          plan_name: "Patient",
          plan_type: "",
          self_pay: "1",
          type: "PA",
          insurance_id: "-1"
        });
        data['insurance_name'] = arr;
      } else if ((!data.responsible_party || data.responsible_party == "PA") && data['PatientInsurances']) {
        let count = 0;
        for (let insurance in data['PatientInsurances']) {
          //bind Ist responsible party
          if (count == 0) {
            data.responsible_party = data['PatientInsurances'][insurance]['type'];
          }
          let insuranceObj = data['PatientInsurances'][insurance];
          insuranceObj['insurance_id'] = insuranceObj['id'];
          insuranceObj['plan_id'] = insuranceObj['provider'];
          arr.push(insuranceObj);
          count++;
        }
        data['insurance_name'] = arr;
      }
    }
    // Esuperbill created from EMR or existing esuperbills those don't have insurance plan entries
    // in charge_insurances set Self Pay.
    // if(!this.IsViewOnly && data['insurance_name'].length<=0)
    // {
    //   data['insurance_name'].push({
    //     active: true,
    //     charge_id: data.charge_id,
    //     id: "",
    //     insurance_id: "-1",
    //     plan_id: "-1",
    //     plan_name: "Self Pay",
    //     responsible_party: "PA",
    //     type: "PA",
    //   });
    // }
    var chargeProcedureArr: Array<ChargeProcedure> = [];
    let ndcObservableList: Array<any> = [];
    for (let i = 0; i < data.ChargeProcedure.length; i++) {
      var cpt = data.ChargeProcedure[i];

      if (i == 0)
        this.advancePopupSettings["first_billing_charge_procedure_id"] = cpt.id;

      if (this.bill_ID) // Create Charge from eSuperbill
        cpt.id = "";

      //ordering_provider from charge object or ordering_provider_name from esuperbill object.
      cpt.ordering_provider = cpt.ordering_provider ? cpt.ordering_provider : cpt.ordering_provider_name;
     
      if (cpt.cpt_code && typeof cpt.cpt_code == "string")
        cpt.cpt_code = JSON.parse(cpt.cpt_code);
      var description =  cpt.pseudo_code?cpt.pseudo_code + '-' + cpt.cpt_code.CPT_DESC_SHORT :(cpt.cpt_code ? cpt.cpt_code.CPT_CODE + '-' + cpt.cpt_code.CPT_DESC_SHORT : '');
      cpt.rx_units = (!cpt.rx_units || cpt.rx_units == 0)? '1' : cpt.rx_units;
      cpt.rx_unit_type = (!cpt.rx_unit_type)? 'UN' : cpt.rx_unit_type;
      cpt.unit = (!cpt.unit || cpt.unit == 0)? '1' : cpt.unit;
      cpt.unit_type = (!cpt.unit_type)? 'UN' : cpt.unit_type;



      var cptObj = new ChargeProcedure(
        cpt.id,cpt.charge_id,cpt.billing_charge_id, cpt.cpt_code ? cpt.cpt_code.CPT_CODE : '',
        description, //Code + Description created
        cpt.cpt_code,cpt.diagnosis_pointer,cpt.dos_end,cpt.dos_start,
        cpt.charge_amount,cpt.is_emergency_procedure,cpt.is_self_pay,
        cpt.line_note,null,cpt.modifiers,cpt.ndc,cpt.non_specific_desc,cpt.ordering_provider_id,cpt.ordering_provider,
        cpt.print_in_claim,cpt.rx_date,cpt.rx_no,cpt.rx_unit_type,cpt.rx_units,cpt.unit,
        cpt.unit_type,cpt.cpt_code ? cpt.cpt_code.is_selected : false,
        cpt.dental_category_id,null,null,cpt.placement_date,cpt.prior_placement_date,cpt.prior_placement,
        cpt.treatment_start_date,cpt.treatment_completion_date,cpt.additional_tooth_number_n_surface,null,cpt.dos_start,cpt.placement_status
      );
      cptObj.ctn = cpt.ctn;
      //Set initial or DB order for a procedure.
      cptObj.adjust_balance=cpt.adjust_balance;
      cptObj.family_planning=cpt.family_planning;
      cptObj.order_index = cpt.order_index && cpt.order_index > 0 ? cpt.order_index : i+1;

      if(cptObj.ordering_provider_id=="0"){
        cptObj.ordering_provider_id = "";
        cptObj.ordering_provider_name = null;
      }
      if (!data["ordering_provider_id"] && cptObj.ordering_provider_id && cptObj.ordering_provider_id != "0") {
        data["ordering_provider_id"] = cptObj.ordering_provider_id;
        data["ordering_provider_name"] = cptObj.ordering_provider_name;
      }
      /****************************************************
              Returned value is string for ng-select
              to be patched it must be array
       ***************************************************/
      this.fillPointers(data, i, cptObj);

      /*****************************************************/
      if (cptObj.ndc == "") {
        cptObj.ndc = null;
      }else if(cptObj.ndc && /-/.test(cptObj.ndc)){
        cptObj.ndc = cptObj.ndc.replace(/-/g, "");
        cptObj.ndc = cptObj.ndc.substring(0, 5) + "-" + cptObj.ndc.substring(5, 9) + "-" + cptObj.ndc.substring(9);
      }else{
        cptObj.ndc = cptObj.ndc.substring(0, 5) + "-" + cptObj.ndc.substring(5, 9) + "-" + cptObj.ndc.substring(9);
      }
      if (cptObj.modifiersStr == "") {
        cptObj.modifiers = [];

      } else {
        cptObj.modifiers = cptObj.modifiersStr.split(',');

      }
      cptObj.dos_end = this.shareData.convertDate(cptObj.dos_end, true);
      cptObj.dos_start = this.shareData.convertDate(cptObj.dos_start, true);
      cptObj.rx_date = this.shareData.convertDate(cptObj.rx_date, true);

      cptObj.dos = this.shareData.convertDate(cptObj.dos, true);
      cptObj.placement_date = this.shareData.convertDate(cptObj.placement_date, true);
      cptObj.prior_placement_date = this.shareData.convertDate(cptObj.prior_placement_date, true);
      cptObj.treatment_start_date = this.shareData.convertDate(cptObj.treatment_start_date, true);
      cptObj.treatment_completion_date = this.shareData.convertDate(cptObj.treatment_completion_date, true);

      if (cpt.tooth_number_n_surfaces && cpt.tooth_number_n_surfaces.length > 0) {
        var tooth_surface = cpt.tooth_number_n_surfaces;

        if (tooth_surface[0]['tooth_number'])
          cptObj.tooth_number = this.ToothList.filter(p => p.option_id == tooth_surface[0]['tooth_number'])[0];// tooth_surface[0]['tooth_number'];
        cptObj.surface = tooth_surface[0]['surfaces'];

      }

      if (cpt.oral_cavity && cpt.oral_cavity.length > 0) {
        cptObj.oral_cavity = cpt.oral_cavity;
      }

      if (cpt.additional_tooth_number_n_surface && cpt.additional_tooth_number_n_surface.length > 0) {
        cptObj.additional_tooth_array = cpt.additional_tooth_number_n_surface;
      }
      // set from Encounter with secound prority
      if (!cptObj.dos_start && data.encounter_date) {
        cptObj.dos_start = this.shareData.convertDate(data.encounter_date, true);
      }
      if (!cptObj.dos_end && data.encounter_date) {
        cptObj.dos_end = this.shareData.convertDate(data.encounter_date, true);
      }
      // set from Appointment with first prority
      if (!cptObj.dos_start && data.appointment_date) {
        cptObj.dos_start = this.shareData.convertDate(data.appointment_date, true);
      }
      if (!cptObj.dos_end && data.appointment_date) {
        cptObj.dos_end = this.shareData.convertDate(data.appointment_date, true);
      }
      // Get ENM Code 
      if (cptObj.cpt_code_obj && cptObj.cpt_code_obj["is_selected"] == '1' && data.enm_category_id) {
        this.checked_enmCode = cptObj.cpt_code;
      }
      if (cpt['is_exclude_edi'] == "0" || !cpt['is_exclude_edi']) {
        cptObj.is_exclude_edi = false;
      } else if (cpt['is_exclude_edi'] == "1" || cpt['is_exclude_edi']) {
        cptObj.is_exclude_edi = true;
      }
      if((this.isInstitutionalCharge && !this.bill_ID) || this.institutionalChargeId) {
        cptObj['revenue_code'] = cpt['revenue_code'];
        cptObj['revenue_code_description'] = cpt['revenue_code_description'];
        cptObj['non_covered_charges'] = cpt['non_covered_charges'];
        if(cptObj.cpt_code_obj && cptObj.cpt_code_obj['CPT_DESC_SHORT']){
          cptObj['hipps_code_description'] = cptObj.cpt_code_obj['CPT_DESC_SHORT'];
        }else if(cptObj.cpt_code_obj && cptObj.cpt_code_obj['CPT_DESC_LONG']){
          cptObj['hipps_code_description'] = cptObj.cpt_code_obj['CPT_DESC_LONG'];
        }
      }
      let short_desc = '';
      if(cptObj.cpt_code_obj['CPT_DESC_SHORT']){
        short_desc = cptObj.cpt_code_obj['CPT_DESC_SHORT'];
      }else if(cptObj.cpt_code_obj['title']){
        short_desc = cptObj.cpt_code_obj['title'];
      }
      if(this.isInstitutionalCharge && !cptObj['hipps_code_description'] && short_desc){
        cptObj['hipps_code_description'] = short_desc.trim();
      }
      cptObj.expected_fee = cpt.expected_fee;
      if(cpt.cpt_code && cpt.cpt_code['hipaa_referral_code']){
        cptObj.hipaa_referral_code = cpt.cpt_code['hipaa_referral_code'];
      }
      cptObj.force_paper = cpt.force_paper;
      cptObj.pseudo_code = cpt.pseudo_code;
      if(this.componentName=='charge' && data['responsible_party']!='PA' && this.bill_ID && this.current_practice_id == '387' && this.shareData.checkCodeInLabCodes(cptObj.cpt_code)){
        cptObj.print_in_claim = false;
        cptObj.charge_amount = '0';
        cptObj.is_exclude_edi = true;
      }
      if(cpt['billing_claim_id']){
        cptObj['billing_claim_id'] = cpt['billing_claim_id'];
      }
      chargeProcedureArr.push(cptObj);
      var paramObj = { };
      if(this.componentName=='charge' && (this.bill_ID || this.professionalChargeId) && this.isInstitutionalCharge){
        paramObj = { params: { cpt_code: cptObj.cpt_code,plan_id:data['plan_id']} }
      }else{
        paramObj = { params: { cpt_code: cptObj.cpt_code,short_desc : short_desc,plan_id:data['plan_id'] } }
      }
      ndcObservableList.push(this.settingService.getProcedureListing(paramObj));
    }
    this.clearCPTFields();
    if (this.isDental) {
      this.charge_dental_procedure.createCPTFields(data.ChargeProcedure.length);
      this.charge_dental_procedure.patchCptNdcList(ndcObservableList);
    }
    else {
      this.charge_procedure.createCPTFields(data.ChargeProcedure.length);
      this.charge_procedure.patchCptNdcList(ndcObservableList);
    }

    if(typeof data['is_billing_provider_individual'] == 'boolean' && data['is_billing_provider_individual'] != undefined){
       data['is_billing_provider_individual']  = data['is_billing_provider_individual'] == true  ? "1" : "0";
    }


    if (data.misc_info) {
      if (typeof data.misc_info == "string")
        data.misc_info = JSON.parse(data.misc_info);

      data.misc_info.is_pay_to_provider_individual = data.misc_info.is_pay_to_provider_individual == true ? "1" : "0";
    }
    var chargeObj = new Charge(
      data.id, data.appointment_id, data.charge_id, data.dos_date, data.dos_date_end, data.admission_date, data.discharge_date,
      data.claim_status, data.place_of_service_id, data.copay_type, { 'id': data.location_id, 'name': data.location },
      data.pid, data.Patient.full_name, data.billing_provider_id, data.billing_provider,
      data.billing_provider_specialty_id, data.billing_provider_specialty_name, data.rendering_provider_id, data.rendering_provider,
      data.rendering_provider_specialty_id, data.rendering_provider_specialty_name, data.referring_provider, data.referring_provider_id,
      data.appointment_date, data.notes, data.print_note_in_claim, data.clia_no, data.insurance_name, data.referral_no, data.prior_approval_no,
      data.responsible_party, data.advance, data.copay, chargeProcedureArr, data.other_dates, data.misc_info, data.Advances,
      data.Copay, data.enm_category_id, data.encounter_date, data.encounter_id, data.visit_reason, data.accepts_assignment, data.submit_insurance_id, data.cob_claims, data.plan_balance, data.claim_amount, null, data.is_billing_provider_individual,
      data.rendering_as_assistance_surgeon, data['is_orthodontics_treatment'], data['orthodontics_treatment_placement_date'], data['orthodontics_treatment_total_months'], data['orthodontics_treatment_remaining_months'], null, null, (data.is_follow_up_notes ? data.is_follow_up_notes : 0),
      data.appointment_name, data.is_electronic_claim, data['ordering_provider_id'], data['ordering_provider_name'], data['servicing_provider_id'], data['servicing_provider'], data.admission_type, data.admission_source, data.admission_hour, data.discharge_hour, data.patient_status,
      data.bill_type, data.claim_frequency, data['operating_provider_id'],data['operating_provider'],data['other_operating_provider_id'],data['other_operating_provider'],data['conf_call'],data['service_category_id'],data['is_sliding_scale']
    );
    chargeObj.admission_date = this.shareData.convertDate(chargeObj.admission_date,true);
    chargeObj.discharge_date = this.shareData.convertDate(chargeObj.discharge_date,true);
    chargeObj.dos_date = this.shareData.convertDate(chargeObj.dos_date,true);
    chargeObj.dos_date_end = this.shareData.convertDate(chargeObj.dos_date_end,true);
    chargeObj.encounter_visit_type=data.encounter_visit_type;
    chargeObj.is_epsdt=data.is_epsdt;
    chargeObj.is_override_billing_group=data.is_override_billing_group;
    if(this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE){
      chargeObj.is_hold_claim=data.is_hold_claim;
      if(chargeObj.is_hold_claim){
        this.form.claim_status.disable();
      }else{
        this.form.claim_status.enable();
      }
    }
    chargeObj.hold_reason_id=data.hold_reason_id;
    if(chargeObj.service_category_id == "")
      chargeObj.service_category_id = null;

     // set from Encounter with secound prority
     if(!chargeObj.dos_date && chargeObj.encounter_date){
      chargeObj.dos_date = this.shareData.convertDate(chargeObj.encounter_date,true);
      chargeObj.dos_date_end = this.shareData.convertDate(chargeObj.encounter_date,true);
    }
    if(!chargeObj.dos_date_end && chargeObj.encounter_date){
      chargeObj.dos_date_end = this.shareData.convertDate(chargeObj.encounter_date,true);
    }

    // set from Appointment with first prority
    if(!chargeObj.dos_date && chargeObj.appointment_date)
    {
      chargeObj.dos_date = this.shareData.convertDate(chargeObj.appointment_date,true);
      chargeObj.dos_date_end = this.shareData.convertDate(chargeObj.appointment_date,true);
    }
    if(!chargeObj.dos_date_end && chargeObj.appointment_date)
    {
      chargeObj.dos_date_end = this.shareData.convertDate(chargeObj.appointment_date,true);
    }
   



    // In case of Dental eSuperbill set Appointment List Source because 
    // in this case this record will not be the avaliable in lookup.
    if (this.componentName == 'eSuperBill' && this.isDental && chargeObj.appointment_id) {
      //chargeObj.appointment_date = this.shareData.convertDate(chargeObj.appointment_date,true);
      this.form.appointment_id.disable();
      this.appointmentsList.push({
        id: chargeObj.appointment_id,
        appointment_date: chargeObj.appointment_date,
        name: chargeObj.appointment_name
      });
    }
    // else if(this.componentName=='eSuperBill' && this.isDental && !chargeObj.appointment_date)
    // {
    //   chargeObj.appointment_date = chargeObj.dos_date;
    // }
    // else
    //    chargeObj.appointment_date = new DatePipe('en-US').transform(chargeObj.appointment_date,'MM/dd/yyyy hh:mm a');

    chargeObj.orthodontics_treatment_placement_date = this.shareData.convertDate(chargeObj.orthodontics_treatment_placement_date, true);


    if (chargeObj.encounter_id == "0")
      chargeObj.encounter_id = "";

    /******************
     Other Dates Popup
    *******************/
    if (chargeObj.other_dates && typeof chargeObj.other_dates == "string")
      chargeObj.other_dates = JSON.parse(chargeObj.other_dates);

    for (let key in chargeObj.other_dates) {
      if ((key != "accident_state") && (key != "accident_type")) {
        if (chargeObj.other_dates[key]) {
          chargeObj.other_dates[key] = this.dateParser.parse(chargeObj.other_dates[key]);
          this.currOtherDateObj[key] = chargeObj.other_dates[key];
        } else {
          chargeObj.other_dates[key] = null;
          this.currOtherDateObj[key] = null;
        }
      } else {
        this.currOtherDateObj[key] = chargeObj.other_dates[key];
      }

    }
    
    if(typeof chargeObj.other_dates == "string" && !chargeObj.other_dates){
      chargeObj.other_dates = {};
    }
    if(data && data['Patient'] && !data['Patient']['is_active'] && 
      (data['Patient']['inactive_reason'].toLowerCase() == 'deceased') &&
      data['Patient']['deceased_date']){
      chargeObj.other_dates['deceased_date'] = this.shareData.convertDate(data['Patient']['deceased_date'],false,'Y-M-D','MM/DD/YYYY');
      this.currOtherDateObj['deceased_date'] = chargeObj.other_dates['deceased_date'];
    }

    if (this.isDental && data['tooth_statuses_n_numbers']) {
      var missing = [];
      var tobe = [];
      var m_ids = data['tooth_statuses_n_numbers']['M'].split(',');
      var e_ids = data['tooth_statuses_n_numbers']['E'].split(',');
      this.ToothList.forEach(element => {
        if (m_ids.indexOf(element['option_id']) >= 0)
          missing.push(element);
        if (e_ids.indexOf(element['option_id']) >= 0)
          tobe.push(element)
      });
      chargeObj.missing_tooths = missing;
      chargeObj.to_be_extracted_tooths = tobe;
    }
    this.currMiscObj = chargeObj.misc_info;
    this.renderingProviderSpTitle = chargeObj.rendering_provider_specialty_name;
    this.billingProviderSpTitle = chargeObj.billing_provider_specialty_name;

    if (data["FormEncounter"]) {
      if (chargeObj.encounter_id && data["FormEncounter"].encounter != "0") {
        chargeObj.encounter_id = data["FormEncounter"].encounter;
        chargeObj.encounter_detail = data["FormEncounter"].display_field;
      }

      if (chargeObj.encounter_id && !chargeObj.encounter_date)
        chargeObj.encounter_date = data["FormEncounter"].date;

      if (chargeObj.visit_reason)
        chargeObj.visit_reason = data["FormEncounter"].reason;
    }
    this.form.dos_date.setValue(chargeObj.dos_date);
    this.form.dos_date_end.setValue(chargeObj.dos_date_end);
    if (this.isInstitutionalCharge) {
      this.patchInstitutionalCodesArray(data);
    }else if(!this.diagnosisListViewEnabled){
      this.patchCodesArray(data);
    }
    this.renderingProviderID = chargeObj.rendering_provider_id;
    this.billingProviderID = chargeObj.billing_provider_id;
  
    if ((this.isInstitutionalCharge && !this.bill_ID) || this.institutionalChargeId) {
      this.BillingChargeConditionCode = data['BillingChargeConditionCode'];
      this.BillingChargeOccurrenceCode = data['BillingChargeOccurrenceCode'];
      if(this.BillingChargeOccurrenceCode) {
        this.BillingChargeOccurrenceCode.forEach(element => {
          element.code_date = new DatePipe('en-US').transform(element.code_date, 'MM/dd/yyyy');
        });
      }
      
      this.BillingChargeInPatientProcedureCode = data['BillingChargeInPatientProcedureCode'];
      if(this.BillingChargeInPatientProcedureCode) {
        this.BillingChargeInPatientProcedureCode.forEach(element => {
          element.code_date = new DatePipe('en-US').transform(element.code_date, 'MM/dd/yyyy');
        });
      }
      
      this.BillingChargeValueCode = data['BillingChargeValueCode'];
      this.BillingChargeOccurrenceSpanCode = data['BillingChargeOccurrenceSpanCode'];
      if(this.BillingChargeOccurrenceSpanCode) {
        this.BillingChargeOccurrenceSpanCode.forEach(element => {
          element.date_from = new DatePipe('en-US').transform(element.date_from, 'MM/dd/yyyy');
          element.date_to = new DatePipe('en-US').transform(element.date_to, 'MM/dd/yyyy');
        });
      }
      if(chargeObj['admission_hour'] == '00:00:00') {
        chargeObj['admission_hour'] = null;
      }else {
        chargeObj['admission_hour'] = this.shareData.convertTime(chargeObj['admission_hour'],true);
      }

      if(chargeObj['discharge_hour'] == '00:00:00') {
        chargeObj['discharge_hour'] = null;
      }else {
        chargeObj['discharge_hour'] = this.shareData.convertTime(chargeObj['discharge_hour'],true);
      }
      if(!chargeObj.admission_type){
        chargeObj.admission_type = null;
      }
      if(!chargeObj.admission_source){
        chargeObj.admission_source = null;
      }
      if(!chargeObj.patient_status){
        chargeObj.patient_status = null;
      }
      if(!chargeObj.claim_frequency){
        chargeObj.claim_frequency = '1';
      }
      
    }
    // Fill Tooths arrays from created fields.
    if (this.isDental) {
      chargeObj.ChargeProcedure.forEach(element => {
        element.tooth_array = this.CPTControlsArr.at(0).get('tooth_array').value;
        element.surface_array = this.CPTControlsArr.at(0).get('surface_array').value;
        element.additional_tooths = this.CPTControlsArr.at(0).get('additional_tooths').value;
        element.additional_surfaces = this.CPTControlsArr.at(0).get('additional_surfaces').value;
      });
    }
    if(data['Patient']){
      chargeObj.patient_name = data['Patient'];
    }
    this.chargeForm.patchValue(chargeObj, { emitEvent: false });
    //do this to filter Claims Status Lookup data on first load(edit case)
    this.form.claim_status.setValue(this.form.claim_status.value);

    if(this.chargeForm.get('bill_type')){
      //do this to filter Bill Type Lookup data on first load(edit case)
      this.form.bill_type.setValue(this.form.bill_type.value);
    }
    if(this.chargeForm.get('location_id')){
      //do this to filter place of service Lookup data against hospital locations on first load(edit case)
      this.form.location_id.setValue(this.form.location_id.value);
    }
    if(this.chargeForm.get('place_of_service_id')){
      //do this to filter place of service Lookup data on first load(edit case)
      this.setPlaceOfServiceCode(this.form.place_of_service_id.value,'edit-charge')
    }
    if(this.chargeForm.get('hold_reason_id')){
      //do this to filter Hold Claim Reason Lookup data on first load(edit case)
      this.form.hold_reason_id.setValue(this.form.hold_reason_id.value);
    }
    if(this.diagnosisListViewEnabled){
      this.patchListViewDiagnosisCodesArray(data['icd_10_codes']);
      //Only for summit because list view now also enabled for smc
      if(this.current_practice_id == '204' || this.current_practice_id == '108' || this.current_practice_id == '449'){
        this.checkDiagnosisCodeValidityFromIMO();
      }
    }
    this.setCPTDOSLimitWraper();
    if (this.isDental) {
      setTimeout(() => {
        this.form.missing_tooths.setValue(chargeObj.missing_tooths);
      }, 1500);
    } else {
      this.charge_procedure.setAllCptRowValidation();
    }
    this.form.patient_name.disable();
    this.patientValueChanges = true;
    // enable charge Procedure field for edit mode for Dental.
    if (this.isDental && !this.IsViewOnly) {
      this.form.ChargeProcedure['controls'].forEach(element => {
        element.get('procedure_name').enable();
      });
    }

    if (this.bill_ID) {
      if (data.location_id) {
        this.onLocationChange(data.location_id, false, false, data.rendering_provider_id);
      }
    }
    if (!this.billingProviderID)
      this.getDefaultBillingProvider();

    this.insuranceCtrlSettings.current_patient.rendering_id = chargeObj.rendering_provider_id;
    this.insuranceCtrlSettings.current_patient.rendering_name = chargeObj.rendering_provider_name;
    this.insuranceCtrlSettings.current_patient.MRN = data['Patient']['MRN'];
    this.insuranceCtrlSettings.current_patient.default_location = data['Patient']['default_location'];
    // Rander ENM Code checkboxs
    if (this.checked_enmCode && this.enmList.length > 0) {
      this.setENMCode(chargeObj.enm_category_id, this.checked_enmCode);
    }

    //set current charge
    this.currentCharge = {
      billing_provider_id: data.billing_provider_id,
      location_id: data.location_id,
      id: this.chargeID,
      appointment_type_id: data['appointment_type_id'],
      submit_insurance_id: data.submit_insurance_id,
      cob_claims: data.cob_claims,
      is_electronic_claim: data.is_electronic_claim,
      billing_claim_status: data["claim_status"],
      plan: data.responsible_party,
      is_rebilled : data['is_rebilled']?data['is_rebilled'] : false,
      dos_date:data['dos_date'],
      patient_name:data['Patient']['name'],
      total_charge_amount:data['total_charge_amount'],
      plan_id:data['plan_id'],
    }
    if (this.InputFields.length > 0 && this.InputFields[0].is_procedure) {
      for (let index = 0; index < this.CPTControlsArr.controls.length; index++) {
        const element = this.CPTControlsArr.controls[index];
        if(element && element.value && element.value['id'] == this.InputFields[0]['id']){
          var res_ = this.claimScrubberService.setForInputFields(this.InputFields, element['controls'], Validators,this.chargeForm.controls);
          this.cptCollapsible[index] = true;
          if (!this.formSubmitted)
            this.formSubmitted = res_;
        }
      }
    }else if (this.InputFields.length > 0 && this.InputFields[0].is_diagnosis) {
      if(this.diagnosisListViewEnabled){
        this.InputFields[0]['control_name'] = 'list_diagnosis';
        this.InputFields[0]['icd_10_codes'] = this.list_view_diagnosis_list;
      }else{
        this.InputFields[0]['icd_10_codes'] = data['icd_10_codes'];
      }
      this.InputFields[0]['diagnosisListViewEnabled'] = this.diagnosisListViewEnabled;
      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields, this.form, Validators,this.chargeForm.controls);
      this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    }else if (this.InputFields.length > 0 && this.InputFields[0].isMicInfo) {
      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields, this.misc_form, Validators,this.chargeForm.controls);
      this.misformSubmitted = this.formSubmitted;
      this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
      this.openMiscellaneousInfoPopup();
      if (this.InputFields.filter(p => p.control_name == 'is_pay_to_provider_individual').length > 0)
        this.setValidationForIndividualOrGroup('payto', "1");
    }else {
      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields, this.form, Validators,this.chargeForm.controls);
      this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    }
    // set POS and Note validation
    this.POSChange(chargeObj.place_of_service_id);
    this.NoteChange(chargeObj.notes);
    this.claimFrequencyChange(this.currMiscObj['claim_type']);
    // this.form.advance.disable();

    /* following lines of code is just a little trick to recall CPTControlsArr subscrition 
        to recalculate Total Charge Amount and other CPT subscritions.
     */
    if (this.CPTControlsArr.controls) {
      if (this.isDental && this.charge_dental_procedure) {
        this.charge_dental_procedure.setToothsSubscription();
      }
      this.CPTControlsArr.controls.forEach((element, index) => {
        var value = element.get('is_self_pay').value;
        element.get('is_self_pay').setValue('');
        element.get('is_self_pay').setValue(value);
        if (this.isDental && this.charge_dental_procedure) {
          var surface = element.get('surface').value;
          this.charge_dental_procedure.filterSurfaces(index);
          element.get('surface').setValue(surface);
        }

      });
    }
    if (this.componentName == 'charge') {
      if ((this.view == 'template' && this.router.url.indexOf('/billing/edit-charge') > -1) || this.view == 'popup') {
        let status = this.checkBillingChargeAndProcedureForInvalidIDs(chargeObj, true);
        if (status == -1) {
          this.closeCharge();
          return;
        }
      }
    }
    //This check is to link/unlink appointment with eSuperbill
    if(!this.isDental && this.componentName == 'eSuperBill' && chargeObj.appointment_id && chargeObj.appointment_id!='0'){
      let appointmentObj = {
        id : chargeObj.appointment_id,
        start_time : chargeObj.appointment_date,
        appointment_type_id : data['appointment_type_id']
      }
      this.selectAppointment(appointmentObj,false);
    }
    if((this.institutionalChargeId || this.professionalChargeId) && data.location_id){
      this.getLocationByID(data.location_id);
    }
    if(this.componentName == 'charge') {
      this.renderingProvider_effective_start_date = data.rendering_provider_effective_start_date;
      this.renderingProvider_effective_end_date = data.rendering_provider_effective_end_date;
    }
    this.coder_review_status = data['coder_review_status'];
    if(this.componentName == 'eSuperBill' && !this.isDental && data.pid){
      this.getProblemCodeUtility(data.pid);
    }
    if(this.componentName=='charge' && data['is_insurance_exist'] && data['responsible_party']=='PA'){
      this.modalService.open(this.insuranceAlert);
    }else if(this.componentName=='eSuperBill' && data['charge_insurance_count']>0 && data['responsible_party']=='PA'){
      this.modalService.open(this.insuranceAlert);
    }
    if(this.componentName=='charge' && (this.bill_ID || (this.professionalChargeId && data['appointment_type_id']=='1' && !this.institutionalChargeId)) && this.isInstitutionalCharge){
      this.form.admission_type.setValue('9');
      this.form.admission_source.setValue('9');
      if((environment.name == 'production' && this.current_practice_id == '165') || (environment.name == 'qa' && this.current_practice_id == '102')){
          this.form.patient_status.setValue('30');
      }else{
          this.form.patient_status.setValue('01');
      }
      if (this.form.dos_date.value) {
        this.form.admission_date.setValue(this.form.dos_date.value);
      }
      if(this.form.encounter_date.value){
        let encounter_date_time  = this.form.encounter_date.value;
        let encounter_time_arr = encounter_date_time.split(' ');
        if(encounter_time_arr && encounter_time_arr[1]){
          this.form.admission_hour.setValue(this.shareData.convertTime(encounter_time_arr[1],true));
        }
      }
    }
    if(this.isInstitutionalCharge){
      this.validateConditionalCode();
    }
    if(data.FormEncounter && data.FormEncounter.serial_number){
      this.encounterID = data.FormEncounter.serial_number;
    }
    if(this.componentName=='charge' && data['hasVisitOnSame']){
      this.modalService.open(this.hasVisitOnSameDayPopupRef);
    }
    this.chargeSavedResponsibleParty = chargeObj.responsible_party;
    if(data["claim_status"] && data["claim_status"]=='5'){
      this.chargeSaveAssignedUserID = data['assigned_user_id']=='0'?null:data['assigned_user_id'];
      this.updateBillingChargeStatusesForm.get('assigned_user_id').setValue(this.chargeSaveAssignedUserID);
      this.chargeSaveAssignedUserName = data['assigned_user']?data['assigned_user']:data['assigned_user'];
    }else{
      this.chargeSaveAssignedUserID=null;
      this.updateBillingChargeStatusesForm.reset();
      this.chargeSaveAssignedUserName='';
    }

    if(data['is_billing_provider_individual'] == '1' && this.billing_claimsList.length == 0){
      this.individual_billing_provider_name = data['billing_provider_name'] ? data['billing_provider_name'] : '';
      this.individual_billing_provider_npi = data['billing_provider_npi'] ? data['billing_provider_npi'] : '';
      this.individual_billing_provider_tax_id = data['billing_provider_tax_id'] ? data['billing_provider_tax_id'] : '';
    } else if((data['is_billing_provider_individual'] == '0') || (data['is_billing_provider_individual'] == '1' && this.billing_claimsList.length > 0)){
      this.billing_provider_name = data['billing_provider_name'] ? data['billing_provider_name'] : '';
      this.billing_provider_npi = data['billing_provider_npi'] ? data['billing_provider_npi'] : '';
      this.billing_provider_tax_id = data['billing_provider_tax_id'] ? data['billing_provider_tax_id'] : '';
      this.billing_provider_group_id = data['billing_provider_group_id'] ? data['billing_provider_group_id'] : '';
      if((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && data['is_override_billing_group']){
        this.onChangeOverrideBillingGroupFlag(true);
        const overrideBillingGroup = {
          id: this.billing_provider_group_id,
          name: this.billing_provider_name,
          npi: this.billing_provider_npi,
          tax_id: this.billing_provider_tax_id
        };
        this.form.override_billing_provider_group.setValue(overrideBillingGroup);
      }
      if(this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE){
        this.savedBillingProviderSpTitle = chargeObj.billing_provider_specialty_name;
        this.savedBillingProviderSpID = chargeObj.billing_provider_specialty_id;
      }
    }

    if(this.componentName == 'charge'){
      this.fillOriginalChargeData(data);
    }
  }

  fillPointers(data, i, cptObj) {
    if (typeof cptObj.diagnosis_pointer == "string") {
      if (cptObj.diagnosis_pointer) {
        var pointer_order: string = data.ChargeProcedure[i].diagnosis_pointer_order;
        var dp: Array<any> = JSON.parse(cptObj.diagnosis_pointer);
        var pointer_order_arr = pointer_order.split(',');

        var newDP: Array<any> = [];
        // var dp : Array<any> = cptObj.diagnosis_pointer.split(',');
        for (let k = 0; k < pointer_order_arr.length; k++) {
          if (pointer_order_arr[k] != '') {
            for (let index in dp) {
              if (dp[index] && dp[index].pointer && dp[index].pointer == pointer_order_arr[k]) {
                dp[index].pointer = dp[index].index;
                if (!dp[index]['icd10_code']) {
                  dp[index]['icd10_code'] = dp[index].id;

                }
                newDP[k] = dp[index];
                break;

              }

            }
          }
        }
        cptObj.diagnosis_pointer = newDP;

      } else {
        cptObj.diagnosis_pointer = [];
      }
    } else {

      if (cptObj.diagnosis_pointer) {
        var newDP: Array<any> = [];
        // var dp : Array<any> = cptObj.diagnosis_pointer.split(',');
        for (let i = 0; i < cptObj.diagnosis_pointer.length; i++) {
          cptObj.diagnosis_pointer[i]['pointer'] = cptObj.diagnosis_pointer[i].index;
          if (!cptObj.diagnosis_pointer[i]['icd10_code']) {
            cptObj.diagnosis_pointer[i]['icd10_code'] = cptObj.diagnosis_pointer[i].code;

          }
          newDP[i] = cptObj.diagnosis_pointer[i];

        }
        cptObj.diagnosis_pointer = newDP;

      } else {
        cptObj.diagnosis_pointer = [];
      }
    }
  }

  time = '';
  miscForm = this.fb.group({
    claim_type: ['1', [Validators.required]],
    delay_reason_code: ['', []],
    original_reference_no: ['', []],
    special_program_code: ['', []],
    supervising_provider: ['', []],
    supervising_provider_name: [null, []],

    payto_provider: ['', []],
    payto_provider_name: [null, []],
    is_pay_to_provider_individual: ['1', []],
  });
  otherDatesForm = this.fb.group({
    accident_date: [null, []],
    accident_state: [null, []],
    accident_type: ['', []],
    current_illness_onset: [null, []],
    hearing_vision_prescription: [null, []],
    initial_treatment: [null, []],
    last_menstrual_period: [null, []],
    last_seen: [null, []],
    last_xray: [null, []],
    deceased_date: [{value : null, disabled : true}, []],
  });
  chargeForm = this.fb.group({
    id: ['', []],
    appointment_id: ['', []],
    esuper_bill_id: ['', []],
    patient_name: [null, [Validators.required]],
    pid: ['', []],
    billing_provider_id: ['', []],
    is_billing_provider_individual: ['1', []],
    billing_provider_name: ['', [Validators.required]],
    billing_provider_specialty_id: [null, []],


    rendering_provider_id: ['', []],
    rendering_provider_name: ['', [Validators.required]],
    rendering_provider_specialty_id: [null, []],


    referring_provider_name: ['', []],
    referring_provider_id: ['', []],

    location_id: ['', [Validators.required]],
    appointment_date: ['', []],
    dos_date: ['', []],
    dos_date_end: ['', []],
    diagnosis: this.fb.array([]),
    ChargeProcedure: this.fb.array([]),
    admission_date: [this.getToday(), []],
    discharge_date: [null, []],
    other_dates: this.otherDatesForm,
    misc_info: this.miscForm,
    place_of_service_id: ['', [Validators.required]],
    notes: ['', []],
    print_note_in_claim: ['', []],
    claim_status: ['', []],
    clia_no: ['', []],
    insurance_name: ['', [Validators.required]],
    prior_approval_no: ['', []],
    referral_no: ['', []],
    responsible_party: ['', [Validators.required]],
    copay_type: ['', []],
    copay: ['', []],
    copay_values: this.fb.group({
      Emergency_Room: ['0', []],
      Other: ['0', []],
      Primary_Care: ['0', []],
      Procedure: ['0', []],
      Specialist: ['0', []],
      Urgent_Care: ['0', []]
    }),
    is_paid : [{value : false,disabled : true},[]],
    advance : ['',[]],
    enm_category_id:['',[]],
    encounter_date:['',[]],
    
    encounter_id:[null,[]],
    encounter_detail:[null,[]],
    visit_reason:[null,[]],
    encounter_visit_type:[null,[]],
    accepts_assignment :[true,[]],
    submit_insurance_id :['',[]],
    cob_claims:[true,[]],
    plan_balance:['',[]],
    claim_amount:['',[]],
    rendering_as_assistance_surgeon:[false,[]],
    is_orthodontics_treatment:[false,[]],
    orthodontics_treatment_placement_date:[this.getToday(),[]],
    orthodontics_treatment_total_months:[null,[]],
    orthodontics_treatment_remaining_months:[null,[]],
    missing_tooths:['',[]],
    to_be_extracted_tooths:[null,[]],
    is_follow_up_notes:['0',[]],
    is_electronic_claim:[false,[]],
    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    servicing_provider_id : ['' , []],
    servicing_provider : ['' , []],
    appointment_type_id : ['',[]],
    conf_call : [false,[]],
    service_category_id : [null,[]],
    is_sliding_scale : [false],
    problem_codes : [[],[]],
    is_epsdt : [false,[]],
    hold_reason_id: [null, []],
    is_hold_claim : [false,[]],
    is_override_billing_group : [false,[]],
    override_billing_provider_group: [null, []],
  });


  get form() {
    return this.chargeForm.controls;
  }
  get dateForm() {
    return this.otherDatesForm.controls;
  }
  get misc_form() {
    return this.miscForm.controls;
  }

  missingToothChange(event) {
    if (event && event.length > 0) {
      this.TobeExtractedToothList = [];
      this.form.to_be_extracted_tooths.setValue(this.filterValues(this.form.to_be_extracted_tooths.value, event));
      this.SrcToothList.forEach(element => {
        if (event.filter(p => p.option_id == element.option_id).length <= 0)
          this.TobeExtractedToothList.push(element);
      });
    }
    else
      this.TobeExtractedToothList = this.SrcToothList;
  }

  toBeExtractedToothChange(event) {

    if (event && event.length > 0) {
      this.ToothList = [];
      this.SrcToothList.forEach(element => {
        if (event.filter(p => p.option_id == element.option_id).length <= 0
          && this.Missing_Tooths.indexOf(element.option_id) < 0) {

          if (this.selected_tooths.filter(p => p.option_id == element.option_id).length > 0)
            element['isSelected'] = true;

          this.ToothList.push(element);
        }

      });
    }
    else {
      this.ToothList = [];
      this.SrcToothList.forEach(element => {
        if (this.Missing_Tooths.indexOf(element.option_id) < 0) {

          if (this.selected_tooths.filter(p => p.option_id == element.option_id).length > 0)
            element['isSelected'] = true;

          this.ToothList.push(element);

        }
      });

    }
  }

  filterValues(list, values) {

    var return_array = list;
    if (list && list.length > 0 && values && values.length > 0) {
      return_array = [];
      list.forEach(element => {
        if (values.filter(p => p.option_id == element.option_id).length <= 0)
          return_array.push(element);

      });
    }
    return return_array;

  }

  compareWithFn = (item, selected) => {
    if (item.option_id == selected.option_id) {
      return true;
    }
    return false;
  };

  compareWithFnMissing = (item, selected) => {
    if (item.option_id == selected.option_id || selected['isSelected'] == true) {
      return true;
    }
    return false;
  };

  setMissingToothSubscription() {

    this.missingToothSubscription = this.form.missing_tooths.valueChanges.subscribe(values => {

      if (values && values.length > 0) {
        this.resetTooth(values);
      }

    });
  }

  resetTooth(values) {

    if (values && values.length > 0) {
      var value = [];
      values.forEach(element => {
        if (!element['isSelected'])
          value.push(element);
      });

      this.form.missing_tooths.setValue(value, { emitEvent: false });
      this.missingToothChange(value);
    }

  }

  patientAdded(event) {
    console.log('Patient Added:;:', event);
    this.popupSettings.modal.close('patient_added');
    if (event) {
      this.updatedPatient = { 
        id: event.pid, 
        name:event.full_name?event.full_name: event.fname + " " + event.lname,
      }
      if (!this.chargeID) {
        if (event && event['CareProvider'] && event['CareProvider']['referring_care'] && event['CareProvider']['referring_care'] != "0") {
          let referring_provider_obj = { id: event['CareProvider']["referring_care"], name: event['CareProvider']["referring_care_name"] };
          this.chargeForm.get('referring_provider_name').setValue(referring_provider_obj);
        }
      }
      if(event['is_patient_alert'] && event['patient_alert']){
        this.patient_alerts = event['patient_alert'];
      }else{
        this.patient_alerts = null;
      }
    }

  }
  openPatientPopup(popupRef) {
    this.popupSettings.patient = this.chargeForm.get('pid').value;
    this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    this.popupSettings.modal.result.then(popupRes => {
    });
  }
  SetDefaultPointers() {
    for (let i = 0; i < this.CPTControlsArr.length; i++) {
      var dPointers = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;
      if (!dPointers || dPointers.length == 0) {
        if(!this.isInstitutionalCharge){
          if (this.dxPointerList.length > 0) {
            if ((environment.name == 'production' && (this.current_practice_id=='204' || this.current_practice_id == '449' || this.current_practice_id == '450')) || (environment.name!= 'production' && this.current_practice_id == '108')) {
              if (this.dxPointerList.length > 4){
                this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList.slice(0, 4), { emitEvent: false });
              }else{
                this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList, { emitEvent: false });
              }
            }else{
              this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]], { emitEvent: false });
            }
          }
        }else{
          let dgVal = this.chargeForm.get('institutional_diagnosis').value;
          if (dgVal['principal']['institutionalCode'].icd10_code) {
            let dObj = Object.assign({}, dgVal['principal']['institutionalCode']);
            dObj['pointer'] = dgVal['principal']['institutionalPointerIndex'];
            dObj['type'] = 'institutional';
            dObj['poa'] = dgVal['principal']['poa'];
            dObj['diagnosis_type'] = 'principal';
            let arr: Array<any> = [];
            arr.push(dObj);
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(arr, { emitEvent: false });

          } else if (dgVal['principal']['institutionalCode'].code) {
            let dObj = Object.assign({}, dgVal['principal']['institutionalCode']);
            dObj['icd10_code'] = dObj.code;
            dObj['pointer'] = dgVal['principal']['institutionalPointerIndex'];
            dObj['type'] = 'institutional';
            dObj['poa'] = dgVal['principal']['poa'];
            dObj['diagnosis_type'] = 'principal';
            let arr: Array<any> = [];
            arr.push(dObj);
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(arr, { emitEvent: false });
          }
        }
        
      }

    }
  }
  // get paymentDetail(){
  paymentDetail = {
    id: "",
    ledger_account_id: "",
    patient_advance_payment_id: "",
    amount_paid_credit: "0", //Temp
    amount_paid_debit: "",   //Temp
    paid_amount_debit: "", //Copay
    paid_amount_credit: "0",//Copay
    amount: "",
    balance: "0",
    comments: "",
    parent_id: "",
    allowed: "",
    billing_charge_procedure_id: "",
    co_insurance: null,
    copay: null,
    deductables: null,
    group_code: "",
    is_active: true,
    next_responsibility_id: "",
    omni_paid: false,
    other_pr_amount: null,
    other_transfers: null,
    other_wo_amount: null,
    patient_payment_id: "",
    plan_balance: null,
    reason_code: "",
    remaining_balance: null,
    remit_code_id: "",
    transfer_amount: null,
  }
  // }
  get newCopay() {
    return {
      id: "",
      bank: "",
      card_expiry_date: null,
      card_number: "",
      card_type_id: "",
      check_date: null,
      check_number: "",
      comments: "",
      expiry_date: "",
      is_active: "true",
      patient_name: "",
      pid: "",
      payment_date: this.getToday(),
      payment_type_id: "1",
      payment_type: "1",
      payment_detail: [],
      paid: false,
      created_by : "",
      updated_by : ""
    }
  }
  setPaymentDetail(payDetail) {
    payDetail.paid_amount_debit = this.currCopayPayment.amount_paid_debit;
    payDetail.paid_amount_credit = this.currCopayPayment.amount_paid_credit;
    payDetail.amount_paid_credit = this.currCopayPayment.amount_paid_credit;
    payDetail.amount_paid_debit = this.currCopayPayment.amount_paid_debit;
    payDetail.amount = this.currCopayPayment.amount ? this.currCopayPayment.amount : '';
    payDetail.comments = this.currCopayPayment.comments ? this.currCopayPayment.comments : '';
    payDetail.is_active = true;
    //In eSuperbill To Charge convert omni_paid exist in copay json instead of paydetail array  
    payDetail.omni_paid = this.currCopayPayment.omni_paid ? this.currCopayPayment.omni_paid : payDetail['omni_paid'];
    if (this.bill_ID || this.appointmentID) {
      //convert single eSuperbill to billing charge scenario
      payDetail['copay_and_advance_id'] = this.currCopayPayment['id'];
    }

    //payDetail.balance = this.currCopayPayment.balance?this.currCopayPayment.balance : '';
  }
  beforeSave(obj) {
    //This scenario is to create charge from edit eSuperbill with approved status
    if(this.enable_esuperbill_review && this.status == 'approved' && obj['id'] && this.closeAfterSave){
      this.componentName = 'charge';
      this.bill_ID = obj['id'];
      obj['esuper_bill_id'] = obj['id'];
      obj['id'] = "";
      this.type = "charge_sheet";
      this.status = "charged";
    }
    //This scenario is to create charge from eSuperbill from create-charge option with approved bill status
    if(this.componentName == 'charge' && this.status == 'approved' && this.closeAfterSave && this.bill_ID){
      this.status = "charged";
    }
    var icdArr: Array<any> = [];
    var counter = 0;
    
    // if(this.isInstitutionalCharge){
    //   obj['diagnosis'] = obj['institutional_diagnosis'];
    // }
  
    if (this.isInstitutionalCharge) {

     

      for (let index in obj['institutional_diagnosis']) {

        //for(let i in obj['institutional_diagnosis'][index]){
        if (obj['institutional_diagnosis'][index]['institutionalCode']['icd10_code']) {
          obj['institutional_diagnosis'][index]['institutionalCode']['code'] = obj['institutional_diagnosis'][index]['institutionalCode']['icd10_code'];
        }
        if (obj['institutional_diagnosis'][index]['institutionalCode'] &&
          !obj['institutional_diagnosis'][index]['institutionalCode']['short_desc'] &&
          !obj['institutional_diagnosis'][index]['institutionalCode']['long_desc']) {

          obj['institutional_diagnosis'][index]['institutionalCode']['short_desc'] = obj['institutional_diagnosis'][index]['institutionalCode']['icd10_short_description'];
          obj['institutional_diagnosis'][index]['institutionalCode']['long_desc'] = obj['institutional_diagnosis'][index]['institutionalCode']['icd10_long_description'];
        }

        if (obj['institutional_diagnosis'][index]['institutionalCode']['code']) {
          obj['institutional_diagnosis'][index]['institutionalCode']['description'] = obj['institutional_diagnosis'][index]['description'];
          obj['institutional_diagnosis'][index]['institutionalCode']['poa'] = obj['institutional_diagnosis'][index]['poa'];
          obj['institutional_diagnosis'][index]['institutionalCode']['institutionalPointerIndex'] = obj['institutional_diagnosis'][index]['institutionalPointerIndex'];
          obj['institutional_diagnosis'][index]['institutionalCode']['index'] = obj['institutional_diagnosis'][index]['institutionalPointerIndex'];
          obj['institutional_diagnosis'][index]['institutionalCode']['type'] = index;
          let settingsIdx = this.institutional_diagnosis_setings.findIndex(instDg=> instDg.formGroup == index);
          if(settingsIdx>-1){
            let limit = this.institutional_diagnosis_setings[settingsIdx].limit;
            let name = this.institutional_diagnosis_setings[settingsIdx].name;
            for(let i=0;i<limit;i++){
              let fgName = name + '_' + i;
              if(this.chargeForm.get('institutional_diagnosis').get(fgName)){
                let value = this.chargeForm.get('institutional_diagnosis').get(fgName).get('institutionalCode').value;
                if(!value){
                  let type : Array<any> = obj['institutional_diagnosis'][index]['institutionalCode']['type'].split('_');
                  if(i < type[type.length-1]){
                    obj['institutional_diagnosis'][index]['institutionalCode']['type'] = fgName;
                  }
                  break;
                }
              }
              
            }

          }
          // if (index.includes('visit_reason')) {
            
          //   let visitReason1Exist = false;
          //   let visitReason2Exist = false;
          //   let visitReason3Exist = false;
          //   for (let ii in icdArr) {

          //     if (icdArr[ii]["type"] == 'visit_reason_0') {
          //       visitReason1Exist = true;
          //     } else if (icdArr[ii]["type"] == 'visit_reason_1') {
          //       visitReason2Exist = true;
          //     } else if (icdArr[ii]["type"] == 'visit_reason_2') {
          //       visitReason3Exist = true;
          //     }

          //   }
          //   if (!visitReason1Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'visit_reason_0';
          //   } else if (!visitReason2Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'visit_reason_1';
          //   } else if (!visitReason3Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'visit_reason_2';
          //   }
          // }


          // if (index.includes('external_injury_cause')) {
          //   let externalInjury1Exist = false;
          //   let externalInjury2Exist = false;
          //   let externalInjury3Exist = false;
          //   for (let ii in icdArr) {

          //     if (icdArr[ii]["type"] == 'external_injury_cause_0') {
          //       externalInjury1Exist = true;
          //     } else if (icdArr[ii]["type"] == 'external_injury_cause_1') {
          //       externalInjury2Exist = true;
          //     } else if (icdArr[ii]["type"] == 'external_injury_cause_2') {
          //       externalInjury3Exist = true;
          //     }

          //   }
          //   if (!externalInjury1Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'external_injury_cause_0';
          //   } else if (!externalInjury2Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'external_injury_cause_1';
          //   } else if (!externalInjury3Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'external_injury_cause_2';
          //   }
          // }



          // if (index.includes('other_diagnosis')) {
          //   let otherDiagnosis1Exist = false;
          //   let otherDiagnosis2Exist = false;
          //   let otherDiagnosis3Exist = false;
          //   let otherDiagnosis4Exist = false;
          //   let otherDiagnosis5Exist = false;
          //   let otherDiagnosis6Exist = false;
          //   let otherDiagnosis7Exist = false;
          //   let otherDiagnosis8Exist = false;
          //   let otherDiagnosis9Exist = false;
          //   let otherDiagnosis10Exist = false;
          //   let otherDiagnosis11Exist = false;
          //   let otherDiagnosis12Exist = false;
          //   for (let ii in icdArr) {

          //     if (icdArr[ii]["type"] == 'other_diagnosis_0') {
          //       otherDiagnosis1Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_1') {
          //       otherDiagnosis2Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_2') {
          //       otherDiagnosis3Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_3') {
          //       otherDiagnosis4Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_4') {
          //       otherDiagnosis5Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_6') {
          //       otherDiagnosis7Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_8') {
          //       otherDiagnosis9Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_10') {
          //       otherDiagnosis11Exist = true;
          //     } else if (icdArr[ii]["type"] == 'other_diagnosis_11') {
          //       otherDiagnosis12Exist = true;
          //     }

          //   }
          //   if (!otherDiagnosis1Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_0';
          //   } else if (!otherDiagnosis2Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_1';
          //   } else if (!otherDiagnosis3Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_2';
          //   } else if (!otherDiagnosis4Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_3';
          //   } else if (!otherDiagnosis5Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_4';
          //   } else if (!otherDiagnosis6Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_5';
          //   } else if (!otherDiagnosis7Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_6';
          //   } else if (!otherDiagnosis8Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_7';
          //   } else if (!otherDiagnosis9Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_8';
          //   } else if (!otherDiagnosis10Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_9';
          //   } else if (!otherDiagnosis11Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_10';
          //   } else if (!otherDiagnosis12Exist) {
          //     obj['institutional_diagnosis'][index]['institutionalCode']['type'] = 'other_diagnosis_11';
          //   }
          // }

        }

        icdArr.push(obj['institutional_diagnosis'][index]['institutionalCode']);
        counter++;
        //}

      }

    }else if(this.diagnosisListViewEnabled){
      let listViewDiagnosisLength = this.list_view_diagnosis_list.length;
      if((this.enable_esuperbill_review && this.status == 'approved' && (obj['id'] || this.bill_ID) && this.closeAfterSave) || this.componentName == 'charge'){
        listViewDiagnosisLength = this.list_view_diagnosis_list.length <= 12? this.list_view_diagnosis_list.length : 12;
      }
      for(let i=0;i<listViewDiagnosisLength;i++){
        if (this.list_view_diagnosis_list[i]['icd10_code']) {
          this.list_view_diagnosis_list[i]['code'] = this.list_view_diagnosis_list[i]['icd10_code'];
        }
        if (this.list_view_diagnosis_list[i] &&
          !this.list_view_diagnosis_list[i]['short_desc'] &&
          !this.list_view_diagnosis_list[i]['long_desc']) {
  
          this.list_view_diagnosis_list[i]['short_desc'] = this.list_view_diagnosis_list[i]['icd10_short_description'];
          this.list_view_diagnosis_list[i]['long_desc'] = this.list_view_diagnosis_list[i]['icd10_long_description'];
        }
        icdArr.push(this.list_view_diagnosis_list[i]);
      }
    }else{
      for (let index in obj['diagnosis']) {
        for (let i in obj['diagnosis'][index]) {
          if (obj['diagnosis'][index][i]['icd10_code']) {
            obj['diagnosis'][index][i]['code'] = obj['diagnosis'][index][i]['icd10_code'];
          }
          // else if (obj['diagnosis'][index][i]['id']){
          //   obj['diagnosis'][index][i]['code'] = obj['diagnosis'][index][i]['id'];
          // }
          // obj['diagnosis'][index][i]['id'] = counter;

          if (obj['diagnosis'][index][i] &&
            !obj['diagnosis'][index][i]['short_desc'] &&
            !obj['diagnosis'][index][i]['long_desc']) {

            obj['diagnosis'][index][i]['short_desc'] = obj['diagnosis'][index][i]['icd10_short_description'];
            obj['diagnosis'][index][i]['long_desc'] = obj['diagnosis'][index][i]['icd10_long_description'];
          }

          icdArr.push(obj['diagnosis'][index][i]);
          counter++;
        }

      }
    }
    obj['icd_10_codes'] = icdArr;
          
    for (var i = 0; i < obj.ChargeProcedure.length; i++) {
      var modType = typeof obj.ChargeProcedure[i].modifiers;
      if (modType == 'object') {
        obj.ChargeProcedure[i].modifiers = obj.ChargeProcedure[i].modifiers ? obj.ChargeProcedure[i].modifiers.toString() : '';
      }
      if (obj.ChargeProcedure[i].procedure_name.id && obj.ChargeProcedure[i].procedure_name.name) {
        var cptDesc = '';
        if (this.isInstitutionalCharge) {
          delete obj.ChargeProcedure[i].procedure_name.isInstitutionalCharge;
          delete obj.ChargeProcedure[i].procedure_name.isSelectedFromList;
          delete obj.ChargeProcedure[i].procedure_name.is_revenue_code;
          delete obj.ChargeProcedure[i].procedure_name.isbindByRevenue;

          cptDesc = obj.ChargeProcedure[i]['hipps_code_description'];
        }else{
          cptDesc = this.shareData.extractDescFromCPTWithDescription(obj.ChargeProcedure[i].procedure_name.name);
        }
        
        obj.ChargeProcedure[i].cpt_code = {
          CPT_CODE: obj.ChargeProcedure[i].procedure_name.id,
          CPT_DESC_SHORT: cptDesc,
          CPT_DESC_LONG: cptDesc,
          is_selected: obj.ChargeProcedure[i].is_selected,
          is_pps_code : obj.ChargeProcedure[i].cpt_code_obj['is_pps_code']? obj.ChargeProcedure[i].cpt_code_obj['is_pps_code'] : false, 
          hipaa_referral_code : obj.ChargeProcedure[i].hipaa_referral_code? obj.ChargeProcedure[i].hipaa_referral_code : '',
          cptRelatedGcode : obj.ChargeProcedure[i].cpt_code_obj['cptRelatedGcode']? obj.ChargeProcedure[i].cpt_code_obj['cptRelatedGcode'] : '', 
          gcodeCodeCombinations: this.charge_procedure && this.charge_procedure.gcodePpsCombination ? this.charge_procedure.gcodePpsCombination : [],
        }
        if(obj.ChargeProcedure[i].procedure_name.effective_start_date){
          obj.ChargeProcedure[i].cpt_code['effective_start_date'] = obj.ChargeProcedure[i].procedure_name.effective_start_date;
        }
        if(obj.ChargeProcedure[i].procedure_name.effective_end_date){
          obj.ChargeProcedure[i].cpt_code['effective_end_date'] = obj.ChargeProcedure[i].procedure_name.effective_end_date;
        }
        if(obj.ChargeProcedure[i].cpt_code_obj){
          obj.ChargeProcedure[i].cpt_code_obj['hipaa_referral_code'] = obj.ChargeProcedure[i].hipaa_referral_code? obj.ChargeProcedure[i].hipaa_referral_code : '';
        }
      } else if (obj.ChargeProcedure[i].procedure_name) {
        var cptDesc: string = '';
        if(this.isInstitutionalCharge){
          cptDesc = obj.ChargeProcedure[i]['hipps_code_description']
        }else{
          cptDesc = this.shareData.extractDescFromCPTWithDescription(obj.ChargeProcedure[i].procedure_name);
        }
        let effective_start_date = obj.ChargeProcedure[i].cpt_code_obj['effective_start_date'] ? obj.ChargeProcedure[i].cpt_code_obj['effective_start_date'] : null;
        let effective_end_date = obj.ChargeProcedure[i].cpt_code_obj['effective_end_date'] ? obj.ChargeProcedure[i].cpt_code_obj['effective_end_date'] : null;
        obj.ChargeProcedure[i].cpt_code = {
          CPT_CODE: obj.ChargeProcedure[i].cpt_code,
          CPT_DESC_SHORT: cptDesc,
          CPT_DESC_LONG: cptDesc,
          is_selected: obj.ChargeProcedure[i].is_selected,
          is_pps_code : obj.ChargeProcedure[i].cpt_code_obj['is_pps_code']? obj.ChargeProcedure[i].cpt_code_obj['is_pps_code'] : false, 
          hipaa_referral_code : obj.ChargeProcedure[i].hipaa_referral_code? obj.ChargeProcedure[i].hipaa_referral_code : '', 
          cptRelatedGcode : obj.ChargeProcedure[i].cpt_code_obj['cptRelatedGcode']? obj.ChargeProcedure[i].cpt_code_obj['cptRelatedGcode'] : '', 
          gcodeCodeCombinations: this.charge_procedure && this.charge_procedure.gcodePpsCombination ? this.charge_procedure.gcodePpsCombination : [], 
        }
        if(effective_start_date){
          obj.ChargeProcedure[i].cpt_code['effective_start_date'] = effective_start_date;
        }
        if(effective_end_date){
          obj.ChargeProcedure[i].cpt_code['effective_end_date'] = effective_end_date;
        }
        if(obj.ChargeProcedure[i].cpt_code_obj){
          obj.ChargeProcedure[i].cpt_code_obj['hipaa_referral_code'] = obj.ChargeProcedure[i].hipaa_referral_code? obj.ChargeProcedure[i].hipaa_referral_code : '';
        }
      }
      if(this.isInstitutionalCharge) {
        if (obj.ChargeProcedure[i].revenue_code.id && obj.ChargeProcedure[i].revenue_code.revenue_code) {
          obj.ChargeProcedure[i].revenue_code = obj.ChargeProcedure[i].revenue_code.revenue_code;
        }
      }
      
      if (obj.ChargeProcedure[i].dos_start) {
        obj.ChargeProcedure[i].dos_start = this.dateParser.format(obj.ChargeProcedure[i].dos_start);
        obj.ChargeProcedure[i].dos_start = convertDate(obj.ChargeProcedure[i].dos_start);
      } else {
        obj.ChargeProcedure[i].dos_start = "";
      }
      if (obj.ChargeProcedure[i].dos_end) {
        obj.ChargeProcedure[i].dos_end = this.dateParser.format(obj.ChargeProcedure[i].dos_end);
        obj.ChargeProcedure[i].dos_end = convertDate(obj.ChargeProcedure[i].dos_end);
      } else {
        obj.ChargeProcedure[i].dos_end = "";
      }
      if (obj.ChargeProcedure[i].rx_date) {
        obj.ChargeProcedure[i].rx_date = this.dateParser.format(obj.ChargeProcedure[i].rx_date);
        obj.ChargeProcedure[i].rx_date = convertDate(obj.ChargeProcedure[i].rx_date);
      } else {
        obj.ChargeProcedure[i].rx_date = "";
      }
      if (obj.ChargeProcedure[i]['placement_date']) {
        obj.ChargeProcedure[i].placement_date = this.dateParser.format(obj.ChargeProcedure[i].placement_date);
        obj.ChargeProcedure[i].placement_date = convertDate(obj.ChargeProcedure[i].placement_date);
      } else {
        obj.ChargeProcedure[i].placement_date = "";
      }
      if (obj.ChargeProcedure[i]['prior_placement_date']) {
        obj.ChargeProcedure[i].prior_placement_date = this.dateParser.format(obj.ChargeProcedure[i].prior_placement_date);
        obj.ChargeProcedure[i].prior_placement_date = convertDate(obj.ChargeProcedure[i].prior_placement_date);
      } else {
        obj.ChargeProcedure[i].prior_placement_date = "";
      }
      if (obj.ChargeProcedure[i]['treatment_completion_date']) {
        obj.ChargeProcedure[i].treatment_completion_date = this.dateParser.format(obj.ChargeProcedure[i].treatment_completion_date);
        obj.ChargeProcedure[i].treatment_completion_date = convertDate(obj.ChargeProcedure[i].treatment_completion_date);
      } else {
        obj.ChargeProcedure[i].treatment_completion_date = "";
      }
      if (obj.ChargeProcedure[i]['treatment_start_date']) {
        obj.ChargeProcedure[i].treatment_start_date = this.dateParser.format(obj.ChargeProcedure[i].treatment_start_date);
        obj.ChargeProcedure[i].treatment_start_date = convertDate(obj.ChargeProcedure[i].treatment_start_date);
      } else {
        obj.ChargeProcedure[i].treatment_start_date = "";
      }

     
      if (!obj['appointment_type_id']) {
        if (this.isInstitutionalCharge) {
          obj['appointment_type_id'] = 4;
        } else if (this.isDental) {
          obj['appointment_type_id'] = 2;
        } else {
          obj['appointment_type_id'] = 1;
        }
      }
      var pointer_arr: Array<any> = [];
      if(obj.ChargeProcedure[i].diagnosis_pointer && obj.ChargeProcedure[i].diagnosis_pointer.length>4){
        obj.ChargeProcedure[i].diagnosis_pointer = obj.ChargeProcedure[i].diagnosis_pointer.slice(0, 4);
      }
      for (let key in obj.ChargeProcedure[i].diagnosis_pointer) {
        var dgPointer = obj.ChargeProcedure[i].diagnosis_pointer[key];

        dgPointer['id'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
        dgPointer['code'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
        dgPointer['short_desc'] = dgPointer['icd10_short_description'] ? dgPointer['icd10_short_description'] : (dgPointer['name'] ? dgPointer['name'].split('-')[1] : '');
        dgPointer['dx_code'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
        dgPointer['long_desc'] = "";
        dgPointer['snomed_code'] = "";
        dgPointer['chronic'] = false;
        dgPointer['favorite'] = 0;
        dgPointer['text'] = dgPointer['pointer'] + ":" + dgPointer['code'];
        dgPointer['position'] = dgPointer['pointer'];
        dgPointer['index'] = dgPointer['pointer'];

        pointer_arr.push(dgPointer);

      }

      obj.ChargeProcedure[i].diagnosis_pointer = pointer_arr;

      // Dental Case
      if (obj['appointment_type_id'] == '2') {

        // set dos Date for columns start date and end date
        if (obj.ChargeProcedure[i]['dos']) {
          obj.ChargeProcedure[i].dos_start = this.dateParser.format(obj.ChargeProcedure[i].dos);
          obj.ChargeProcedure[i].dos_start = convertDate(obj.ChargeProcedure[i].dos_start);
        } else {
          obj.ChargeProcedure[i].dos_start = "";
        }

        obj.ChargeProcedure[i].end_start = obj.ChargeProcedure[i].dos_start;

        // Tooths and Surfaces
        var surfaces_arr: Array<any> = [];
        for (let key in obj.ChargeProcedure[i].surface) {
          var obj_ = obj.ChargeProcedure[i].surface[key];
          surfaces_arr.push(obj_)
        }

        if (surfaces_arr.length > 0) {
          obj.ChargeProcedure[i]['tooth_number_n_surfaces'] = JSON.stringify([{
            tooth_number: obj.ChargeProcedure[i].tooth_number.option_id,
            surfaces: surfaces_arr
          }]);
        }


        var oc = [];
        if (obj.ChargeProcedure[i].oral_cavity) {
          obj.ChargeProcedure[i].oral_cavity.forEach(element => {
            oc.push({ option_id: element.option_id, title: element.title });
          });
        }
        obj.ChargeProcedure[i].oral_cavity = JSON.stringify(oc);
      }
      if (this.componentName == 'charge') {
        if (!this.bill_ID) {
          if (!obj.ChargeProcedure[i]['billing_charge_id']) {
            obj.ChargeProcedure[i]['billing_charge_id'] = obj['id'];
          }
        } else {
          obj.ChargeProcedure[i]['billing_charge_id'] = "";
        }
      }

      // Set Ordering Provider from Charge Level to Procedure Level CC-24869
      if (obj['ordering_provider_id']) {
        obj.ChargeProcedure[i]['ordering_provider_id'] = obj['ordering_provider_id'];
      }
      else {
        obj.ChargeProcedure[i]['ordering_provider_id'] = null
      }
      //This scenario is to create charge from approved review eBill
      if(this.enable_esuperbill_review && this.status == 'approved' && this.bill_ID && this.componentName == 'charge' && this.closeAfterSave){
        obj.ChargeProcedure[i]['id'] = "";
      }

      if( obj.ChargeProcedure[i]['ndc']){
        obj.ChargeProcedure[i]['ndc'] =  obj.ChargeProcedure[i]['ndc'].replace(/-/g, "");
      }
      if((this.IS_SMC_PRACTICE) && (this.professionalChargeId || (this.isInstitutionalCharge && this.bill_ID))){
        let cpt = obj.ChargeProcedure[i].cpt_code && obj.ChargeProcedure[i].cpt_code.CPT_CODE ? obj.ChargeProcedure[i].cpt_code.CPT_CODE : obj.ChargeProcedure[i].cpt_code;
          // Check if cpt key has a value match
          const isValueMatch = ['G8427', 'G8752', 'G8753', 'G8754', 'G8755'].includes(cpt);
        
          // Check if cpt key value ends with 'f' or 'F'
          const endsWithF = cpt.endsWith('f') || cpt.endsWith('F');
        
          if(isValueMatch || endsWithF){
            obj.ChargeProcedure[i].is_deleted = 1;
            obj.ChargeProcedure[i].is_active = 0;
          }
      }
    }



    obj['charge_id'] = obj.esuper_bill_id;
    obj['type'] = this.type;
    obj['status'] = this.status;
    obj['is_billing_provider_individual'] = obj['is_billing_provider_individual'] == "1" ? true : false;

    if (obj['misc_info'] && obj['misc_info'].is_pay_to_provider_individual)
      obj['misc_info'].is_pay_to_provider_individual = obj['misc_info'].is_pay_to_provider_individual == "1" ? true : false;

    if (obj.dos_date) {
      obj.dos_date = this.dateParser.format(obj.dos_date);
      obj.dos_date = convertDate(obj.dos_date);
    } else {
      obj.dos_date = "";
    }
    if (obj.dos_date_end) {
      obj.dos_date_end = this.dateParser.format(obj.dos_date_end);
      obj.dos_date_end = convertDate(obj.dos_date_end);
    } else {
      obj.dos_date_end = "";
    }
    if(this.isInstitutionalCharge){
      obj['statement_date_from'] =  obj.dos_date;
      obj['statement_date_to'] = obj.dos_date_end;
    }
    if (obj.admission_date) {
      obj.admission_date = this.dateParser.format(obj.admission_date);
      obj.admission_date = convertDate(obj.admission_date);
    } else {
      obj.admission_date = "";
    }
    if (obj.discharge_date) {
      obj.discharge_date = this.dateParser.format(obj.discharge_date);
      obj.discharge_date = convertDate(obj.discharge_date);
    } else {
      obj.discharge_date = "";
    }

    // Dental Charge or eSuperbill
    if (obj['appointment_type_id'] == '2') {
      if (obj['orthodontics_treatment_placement_date']) {
        obj['orthodontics_treatment_placement_date'] = this.dateParser.format(obj['orthodontics_treatment_placement_date']);
        obj['orthodontics_treatment_placement_date'] = convertDate(obj['orthodontics_treatment_placement_date']);
      } else {
        obj['orthodontics_treatment_placement_date'] = null;
      }


      obj['tooth_statuses_n_numbers'] = {
        'M': this.form.missing_tooths.value ? this.form.missing_tooths.value.map(p => p.option_id).join(',') : '',
        'E': this.form.to_be_extracted_tooths.value ? this.form.to_be_extracted_tooths.value.map(p => p.option_id).join(',') : ''
      }

    }



    if (obj.referral_no) {
      if (obj.referral_no.referral_no) {
        obj.referral_no = obj.referral_no.referral_no

      } else if (obj.referral_no.id) {
        obj.referral_no = obj.referral_no.id

      } else {
        obj.referral_no = obj.referral_no;

      }


    }

    if (obj.prior_approval_no) {
      // obj.prior_approval_no = obj.prior_approval_no.provider_auth_no?
      if (obj.prior_approval_no.provider_auth_no) {
        obj.prior_approval_no = obj.prior_approval_no.provider_auth_no

      } else if (obj.prior_approval_no.id) {
        obj.prior_approval_no = obj.prior_approval_no.id

      } else {
        obj.prior_approval_no = obj.prior_approval_no;

      }
    }
    if(obj.other_dates){
      delete obj.other_dates['deceased_date'];
    }
    for (let key in obj.other_dates) {
      if ((key != "accident_state") && (key != "accident_type")) {
        if (obj.other_dates[key]) {
          obj.other_dates[key] = this.dateParser.format(obj.other_dates[key]);
          obj.other_dates[key] = convertDate(obj.other_dates[key]);
        }
      }

    }
    // obj['misc_info'] = this.miscForm.value;
    if(this.currAdvancePayment && this.currAdvancePayment['charge_id'] && this.currAdvancePayment['charge_id']!='0'  && (this.bill_ID || this.isChargeCopay)){
      // This check is for CC-30481
      // If Advances is related to eSuperbill level then it will not be saved in billing charge.
      delete obj['Advances'];
      // delete this.currAdvancePayment;
      obj['advance'] = '';
    }
    let chargeCopay = false;
    if(this.currCopayPayment  && this.currCopayPayment['charge_id'] && this.currCopayPayment['charge_id']!='0' && (this.bill_ID || this.isChargeCopay)){
      // This check is for CC-30481
      // If Copay is related to eSuperbill level then it will not be saved in billing charge.
      // delete this.currCopayPayment;
      delete obj['Copay'];
      // obj['copay'] = "";
      chargeCopay = true;

    }
    //obj['advance']<=0 only recorded if someone is editing the advance;
    if((obj['advance'] && obj['advance']!='' && obj['advance']>0)||(obj['advance']<=0 && this.currAdvancePayment && this.currAdvancePayment['id'])){
      if(this.currAdvancePayment){
        if(this.currAdvancePayment['pid'] && this.currAdvancePayment['pid']!=""){
          if(this.currAdvancePayment['amount_paid_debit'] || this.currAdvancePayment['amount']||this.currAdvancePayment['id']){
            obj['Advances'] = this.currAdvancePayment
            obj['Advances']['payment_date'] = this.shareData.convertDate(obj['Advances']['payment_date']);
            obj['Advances']['check_date'] = this.shareData.convertDate(obj['Advances']['check_date']);
            obj['Advances']['card_expiry_date'] = this.shareData.convertDate(obj['Advances']['card_expiry_date']);

            // if (this.componentName == 'eSuperBill')
            // {
            obj['Advances']['amount_paid_debit'] = obj['advance'];
            obj['Advances']['amount'] = obj['Advances']['amount_paid_debit'];
            // }
            if(this.bill_ID){
              if(obj['Advances']['id']){
                // This check is for CC-30481
                 delete obj['Advances'];
                 obj['advance'] = '';
              }else{
                //convert single eSuperbill to billing charge scenario
                obj['Advances']['copay_and_advance_id'] = obj['Advances']['id'];
                obj['Advances']['id'] = '';
              }
            }
          }
        }

      }
      if (obj['advance'] && !obj['Advances']) {
        //By default save advance object as cash ..
        //if popup is not open in esuperbill ,billing charge and appointment.

        obj['Advances'] = {
          amount: obj['advance'],
          method: "Cash",
          payment_date: this.shareData.convertDate(this.getToday()),
          amount_paid_credit: "0",
          amount_paid_debit: obj['advance'],
          appointment_id: "0",
          bank: "",
          billing_charge_id: "",
          card_expiry_date: "",
          card_number: "",
          card_type_id: "0",
          charge_id: "",
          check_date: "",
          check_number: "",
          comments: "",
          copay_and_advance_id: "",
          expiry_date: "",
          id: "",
          is_active: true,
          is_default: true,
          is_paid: false,
          //ledger_account_id: "17", that might be different for each practice so it would be set by backend
          ledger_account_name: "Advance Payment",
          omni_paid: false,
          paid: false,
          patient_id: obj['pid'],
          payment_type_id: "1",
          pid: obj['pid']
        }
      }
    }
    if(obj['copay'] && obj['copay']!='' && obj['copay']>0 && !chargeCopay){
      if(this.currCopayPayment){
        if(this.currCopayPayment['pid'] && this.currCopayPayment['pid']!=""){
        if(this.currCopayPayment['amount']||this.currCopayPayment['id']){
          if (this.componentName == 'eSuperBill')
          {
            //Missing Fields & Lowercase method is required for paid checkbox to be true in add eSuperbill
            this.currCopayPayment['paid'] = this.currCopayPayment['paid']=="true"?true : this.currCopayPayment['paid'];
            this.currCopayPayment['method'] = this.currCopayPayment['method']=='cheque'?'check' : this.currCopayPayment['method'];
            this.currCopayPayment['method'] = this.currCopayPayment['method']?this.currCopayPayment['method'].toLowerCase() : '';
            this.currCopayPayment['cheque_number'] = this.currCopayPayment['check_number']?this.currCopayPayment['check_number'] : '';
            this.currCopayPayment['cheque_date'] = this.currCopayPayment['check_date']?this.currCopayPayment['check_date'] : '';

            obj['Copay'] = this.currCopayPayment;
            obj['Copay']['amount_paid_debit'] = obj['copay'];
            obj['Copay']['amount'] = obj['Copay']['amount_paid_debit'];
            obj['Copay']['amount'] = typeof( obj['Copay']['amount']) == "string"?parseFloat( obj['Copay']['amount']): obj['Copay']['amount'];

            obj['Copay']['is_paid'] = this.form.is_paid.value;
            obj['Copay']['copay_type'] = obj['copay_type']?obj['copay_type']:'1';
          }else if(this.componentName=='charge'){
            var payDetail = (this.currCopayPayment.payment_detail && this.currCopayPayment.payment_detail[0])?
                            Object.assign({},this.currCopayPayment.payment_detail[0]):
                            (this.currCopayPayment.PatientPaymentsDetail && this.currCopayPayment.PatientPaymentsDetail[0])?
                            Object.assign({},this.currCopayPayment.PatientPaymentsDetail[0]):
                            Object.assign({},this.paymentDetail);

            var newCopay = Object.assign({},this.newCopay);
            this.setPaymentDetail(payDetail);
           
            newCopay.payment_detail = [];
            newCopay.payment_detail.push(payDetail);
            newCopay.id = this.currCopayPayment.id;
            newCopay.bank = this.currCopayPayment.bank;
            newCopay.card_expiry_date = this.currCopayPayment.card_expiry_date;
            newCopay.card_number = this.currCopayPayment.card_number;
            newCopay.card_type_id = this.currCopayPayment.card_type_id;
            newCopay.check_date = this.currCopayPayment.check_date;
            newCopay.check_number = this.currCopayPayment.check_number;
            newCopay.comments = this.currCopayPayment.comments;
            newCopay.expiry_date = this.currCopayPayment.expiry_date;
            newCopay.id = this.currCopayPayment.id;
            newCopay.is_active = this.currCopayPayment.is_active ? this.currCopayPayment.is_active : true;
            newCopay.patient_name = this.currCopayPayment.patient_name;
            newCopay.payment_date = this.currCopayPayment.payment_date;
            newCopay.payment_type_id = this.currCopayPayment.payment_type_id;
            newCopay.pid = this.currCopayPayment.pid;
            newCopay.payment_type = 'copay';
            newCopay.paid = this.currCopayPayment.paid;
            newCopay['omni_paid'] = payDetail['omni_paid'];
            newCopay.created_by = this.currCopayPayment.created_by?this.currCopayPayment.created_by : "";
            obj['Copay'] = newCopay;
            
          }
          obj['Copay']['payment_date'] = this.shareData.convertDate(obj['Copay']['payment_date']);
          obj['Copay']['check_date'] = this.shareData.convertDate(obj['Copay']['check_date']);
          obj['Copay']['card_expiry_date'] = this.shareData.convertDate(obj['Copay']['card_expiry_date']);
          if(this.bill_ID){
            //convert single eSuperbill to billing charge scenario
            //Copay json will only be saved if paid=true came from eSuperbill
            if(obj['Copay']['paid']=="0" || !obj['Copay']['paid'] || obj['Copay']['id']){
              delete obj['Copay'];
              obj['copay'] = "";
            }else{
              obj['Copay']['copay_and_advance_id'] = this.currCopayPayment['id'];
              obj['Copay']['id'] = '';
            }
          }
        }
      }
    }
      if (obj['copay'] && !obj['Copay'] && this.componentName == 'eSuperBill') {
        //This check is because of EHR change in Advance & Copay.
        obj['Copay'] = {
          amount: obj['copay'],
          method: "cash",
          payment_date: this.shareData.convertDate(this.getToday()),
          copay_type: obj['copay_type'] ? obj['copay_type'] : '1',
          paid: this.form.is_paid.value
        }
      }

    }
    
    //Scenario is on edit eSuperbill if copay json is saved and not paid 
    //and if user empty field it will also be updated on json.
    if(this.componentName == 'eSuperBill' && (obj['copay'] == ''||obj['copay'] == '0') && (this.currCopayPayment && (!this.currCopayPayment['paid'] || this.currCopayPayment['paid']=='0'))){
        if(this.currCopayPayment['pid'] && this.currCopayPayment['pid']!="" && this.currCopayPayment['id']){
            obj['copay'] = obj['copay'] == ""? 0 : obj['copay'];
            //Missing Fields & Lowercase method is required for paid checkbox to be true in add eSuperbill
            this.currCopayPayment['paid'] = this.currCopayPayment['paid']=="true"?true : this.currCopayPayment['paid'];
            this.currCopayPayment['method'] = this.currCopayPayment['method']=='cheque'?'check' : this.currCopayPayment['method'];
            this.currCopayPayment['method'] = this.currCopayPayment['method']?this.currCopayPayment['method'].toLowerCase() : '';
            this.currCopayPayment['cheque_number'] = this.currCopayPayment['check_number']?this.currCopayPayment['check_number'] : '';
            this.currCopayPayment['cheque_date'] = this.currCopayPayment['check_date']?this.currCopayPayment['check_date'] : '';

            obj['Copay'] = this.currCopayPayment;
            obj['Copay']['amount_paid_debit'] = obj['copay'];
            obj['Copay']['amount'] = obj['Copay']['amount_paid_debit'];
            obj['Copay']['amount'] = typeof( obj['Copay']['amount']) == "string"?parseFloat( obj['Copay']['amount']): obj['Copay']['amount'];

            obj['Copay']['is_paid'] = this.form.is_paid.value;
            obj['Copay']['copay_type'] = obj['copay_type']?obj['copay_type']:'1';
            obj['Copay']['payment_date'] = this.shareData.convertDate(obj['Copay']['payment_date']);
            obj['Copay']['check_date'] = this.shareData.convertDate(obj['Copay']['check_date']);
            obj['Copay']['card_expiry_date'] = this.shareData.convertDate(obj['Copay']['card_expiry_date']);
        }
    }
    // else
    // {
    //   obj['copay'] = 0;
    // }

    // set Payment_type_id for Copay and Advance, Maping.
    this.setPaymentType(obj);

    //SET created_by & updated_by 
    if(obj['Advances']){
      if(!obj['Advances']['id'] || !obj['Advances']['created_by']){
        obj['Advances']['created_by'] = localStorage.getItem('user_id');
      }else if(obj['Advances']['id']){
        obj['Advances']['updated_by'] = localStorage.getItem('user_id');
      }
    }
    if(obj['Copay']){
      if(!obj['Copay']['id'] || !obj['Copay']['created_by']){
        obj['Copay']['created_by'] = localStorage.getItem('user_id');
      }else if(obj['Copay']['id']){
        obj['Copay']['updated_by'] = localStorage.getItem('user_id');
      }
    }
    var insIDArr: Array<any> = [];
    for (let key in obj.insurance_name) {
      //We are picking insurance_id because sometime insurance onchange
      //not called due to which in save charge it was using billingChargeInsurance id
      // instead of insurance id CC-42217
      if(obj.insurance_name[key].insurance_id){
        insIDArr.push(obj.insurance_name[key].insurance_id);
      }else{
        insIDArr.push(obj.insurance_name[key].id);
      }
    }
    obj['insurances'] = insIDArr.toString();
    // if(obj['responsible_party']!="PA"){
    //   var insIDArr : Array<any> = [];
    //   for(let key in obj.insurance_name){
    //     insIDArr.push(obj.insurance_name[key].id);
    //   }
    //   obj['insurances'] = insIDArr.toString();
    // }else{
    //   obj['insurances'] = "";

    // }
    if (this.componentName == "charge") {
      obj['billing_claim_status'] = obj['claim_status'] ? obj['claim_status'] : '';
      obj['BillingChargeProcedure'] = obj['ChargeProcedure'] ? obj['ChargeProcedure'] : '';
      // obj['BillingChargeInsurance'] = obj['BillingChargeInsurance']?obj['BillingChargeInsurance']:'';
    }
    if (obj.location_id) {
      obj.location_id = obj.location_id.id ? obj.location_id.id : obj.location_id;
    } else {
      obj.location_id = '';
    }
    //Don't update location id if advance is taken
    if (obj['Advances'] && !obj['Advances']['id']) {
      obj['Advances']['location_id'] = obj.location_id;
    }
    if (obj['Copay'] && !obj['Copay']['id']) {
      obj['Copay']['location_id'] = obj.location_id;
    }
    
    // if(obj['conf_call']){
    //   obj['encounter_type'] = 'telemedicine_visit';
    // }else{
    //   obj['encounter_type'] = 'office_visit';
    // }
    this.removeExtraKeys(obj);
   
    if (this.isInstitutionalCharge || this.institutionalChargeId) {
      if(this.BillingChargeInPatientProcedureCode.length > 0) {
        obj['BillingChargeInPatientProcedureCode'] = this.BillingChargeInPatientProcedureCode;

        obj['BillingChargeInPatientProcedureCode'].forEach(obj => {
          if(obj.isAddedFirstTime){
            obj['id'] = '';
          }
          delete obj.description;
          delete obj.isAddedFirstTime;
          obj.code_date = convertDate(obj.code_date);
        });

      }
      if (this.BillingChargeConditionCode.length > 0) {
        obj['BillingChargeConditionCode'] = this.BillingChargeConditionCode;

        obj['BillingChargeConditionCode'].forEach(obj => { 
          if(obj.isAddedFirstTime){
            obj['id'] = '';
          }
          delete obj.description;
          delete obj.isAddedFirstTime; 
        });

      }
      if (this.BillingChargeOccurrenceCode.length > 0) {
        obj['BillingChargeOccurrenceCode'] = this.BillingChargeOccurrenceCode;

        obj['BillingChargeOccurrenceCode'].forEach(obj => {
          if(obj.isAddedFirstTime){
            obj['id'] = '';
          }
          delete obj.description;
          delete obj.isAddedFirstTime;
          obj.code_date = convertDate(obj.code_date);
        });

      }
      if (this.BillingChargeOccurrenceSpanCode.length > 0) {
        obj['BillingChargeOccurrenceSpanCode'] = this.BillingChargeOccurrenceSpanCode;

        obj['BillingChargeOccurrenceSpanCode'].forEach(obj => {
          if(obj.isAddedFirstTime){
            obj['id'] = '';
          }
          delete obj.description;
          delete obj.isAddedFirstTime;
          obj.date_from = convertDate(obj.date_from);
          obj.date_to = convertDate(obj.date_to);
        });

      }
      if (this.BillingChargeValueCode.length > 0) {
        obj['BillingChargeValueCode'] = this.BillingChargeValueCode;

        obj['BillingChargeValueCode'].forEach(obj => { 
          if(obj.isAddedFirstTime){
            obj['id'] = '';
          }
          delete obj.description;
          delete obj.isAddedFirstTime; 
        });

      }
      
    }
    if(this.isInstitutionalCharge) {
      obj['admission_hour'] = this.formatTimeToStr(obj['admission_hour']);
      obj['discharge_hour'] = this.formatTimeToStr(obj['discharge_hour']);
    }
    if(this.institutionalChargeId) {
      obj['appointment_type_id'] = 1;
    }else if(this.professionalChargeId || (this.isInstitutionalCharge && this.bill_ID)) {
      obj['appointment_type_id'] = 4;
    }
    if(!this.isDental && this.deletedGcodesItems.length>0){
      for(let i=0;i<this.deletedGcodesItems.length;i++){
        let filteredArray=[];
        if (this.componentName == "charge"){
          filteredArray=obj.BillingChargeProcedure.filter(element=>element.id==this.deletedGcodesItems[i].id)
        }else{
          filteredArray=obj.ChargeProcedure.filter(element=>element.id==this.deletedGcodesItems[i].id)
        }
        if(filteredArray.length<=0 && this.deletedGcodesItems[i].cpt_code.is_pps_code){
          let isIdExistInPayment=false;
          if(this.deletedGcodesItems[i].id){
            for (const payment of this.billingChargePayment) {
              const procedureIDs = payment.BillingChargePaymentsDetails.map(proc => proc.billing_charge_procedure_id);
                if (procedureIDs.includes(this.deletedGcodesItems[i].id)) {
                    isIdExistInPayment=true;
                    break;
                }
              }
          }
          if(!isIdExistInPayment){
            this.deletedGcodesItems[i]['is_active']=false;
            if (this.componentName == "charge"){
              obj.BillingChargeProcedure.push(this.deletedGcodesItems[i]);
            }else{
              obj.ChargeProcedure.push(this.deletedGcodesItems[i]);
            }
          }
          
        }
      }
    }

    console.log('test procedure',obj.ChargeProcedure);
    delete obj['problem_codes'];
    if(obj.is_billing_provider_individual == '1' && this.billing_claimsList.length == 0){
      obj['billing_provider_name'] = this.individual_billing_provider_name;
      obj['billing_provider_npi'] = this.individual_billing_provider_npi;
      obj['billing_provider_tax_id'] = this.individual_billing_provider_tax_id;
      obj['billing_provider_group_id'] = '';
    }else if((obj.is_billing_provider_individual == '0') || (obj.is_billing_provider_individual == '1' && this.billing_claimsList.length > 0)){
      if((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && (obj.is_override_billing_group && obj.override_billing_provider_group)){
        const overrideGroup = obj.override_billing_provider_group;
        obj['billing_provider_name'] = overrideGroup.name;
        obj['billing_provider_npi'] = overrideGroup.npi;
        obj['billing_provider_tax_id'] = overrideGroup.tax_id;
        obj['billing_provider_group_id'] = overrideGroup.id;
      }else{
        obj['billing_provider_name'] = this.billing_provider_name;
        obj['billing_provider_npi'] = this.billing_provider_npi;
        obj['billing_provider_tax_id'] = this.billing_provider_tax_id;
        obj['billing_provider_group_id'] = this.billing_provider_group_id;
      }
    }
    if(!this.IS_DNG_PRACTICE && !this.IS_BANGALI_PRACTICE){
      delete obj['is_hold_claim'];
    } 
  }

  removeExtraKeys(obj) {
    for (var i = 0; i < obj.ChargeProcedure.length; i++) {

      delete obj.ChargeProcedure[i]['surface'];
      delete obj.ChargeProcedure[i]['additional_surface_number'];

      delete obj.ChargeProcedure[i]['tooth_array'];
      delete obj.ChargeProcedure[i]['surface_array'];
      delete obj.ChargeProcedure[i]['additional_tooths'];
      delete obj.ChargeProcedure[i]['additional_surfaces'];
      delete obj.ChargeProcedure[i]['additional_tooth_array'];

      delete obj.ChargeProcedure[i]['tooth_number'];
      delete obj.ChargeProcedure[i]['dos'];
      delete obj.ChargeProcedure[i]['additional_tooth_array'];


    }

    delete obj["missing_tooths"];
    delete obj["to_be_extracted_tooths"];


  }

  saveCharge(closeAfterSave,saveChargeWithFollupNote=false) {
    console.log("List View:",this.list_view_diagnosis_list);
    console.log("Charge Form:",this.chargeForm.value)
    this.closeAfterSave = closeAfterSave;
    this.saveChargeWithFollowupButtonClicked = saveChargeWithFollupNote;
    this.SetDefaultPointers();
    this.formSubmitted = true;
    this.clearExtraValidators();
    this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    //this.validateProceduresAndSaveChange();
    let err = this.checkProfToInstChargePayerAlertError(true);
    if(err){
      return;
    }
    // for claim status hold.... user must select assign user
    let claim_status = this.chargeForm.get('claim_status').value;
    if((claim_status && this.isHoldClaimEnabled && ((this.componentName=='charge' && (claim_status=='5' || (this.form.is_hold_claim.value && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE))) && !this.chargeID) || (this.componentName=='charge' && (claim_status=='5' || (this.form.is_hold_claim.value && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE))) && this.chargeID && (!this.updateBillingChargeStatusesForm.get('assigned_user_id').value  || this.chargeSaveAssignedUserID!=this.updateBillingChargeStatusesForm.get('assigned_user_id').value))))){
      let assign_user = this.updateBillingChargeStatusesForm.get('assigned_user_id').value;
      let reason = this.updateBillingChargeStatusesForm.get('reason').value;
      if(!assign_user || !reason){
        this.isAssignUserErrorExist=true;
        let status = assign_user?'Assign Reason':'Assign User ID'
        this.toasterService.info(`Please select ${status} for hold claim status`)
        return;
      }
    }else{
        this.isAssignUserErrorExist=false;
    }
    if(this.isInstitutionalCharge && this.componentName=='charge' && ((this.chargeID) || (!this.chargeID && this.bill_ID))){
      let existingVal = this.chargeForm.get('institutional_diagnosis')['controls'];
      for (let index in existingVal) {
        if (index.includes('external_injury_cause')) {
          this.chargeForm.get('institutional_diagnosis').get(index)['controls'].institutionalCode.setValidators([externalCauseOfInjuryDiagnosisValidation()]);
          this.chargeForm.get('institutional_diagnosis').get(index)['controls'].institutionalCode.updateValueAndValidity({ emitEvent: false });
        }
      }
    }
    if((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && this.form.is_billing_provider_individual.value == '0' && !this.form.is_override_billing_group.value){ 
      if(!this.billing_provider_npi || !this.billing_provider_tax_id){
        this.form.is_billing_provider_individual.setErrors({ 'primaryGroupSetup': true });  
        return;
      }
    }
    if(this.isDental)
    {
      this.validateAndSaveCharge();
    }
    else
    {
      this.validateProceduresAndSaveChange();
    }



  }

  validateProceduresAndSaveChange() {
    var codes = [];
    this.chargeForm.controls.ChargeProcedure['controls'].forEach(cpts => {
      if (cpts.controls['cpt_code'].value && (!cpts.controls['modifiers'].value || (cpts.controls['modifiers'].value && cpts.controls['modifiers'].value.length <= 1))) {
        codes.push({
          cpt_code: cpts.controls['cpt_code'].value,
          modifier: (cpts.controls['modifiers'].value && cpts.controls['modifiers'].value[0]) ? cpts.controls['modifiers'].value[0] : ''
        });
      }
    });
    if (codes.length > 0) {
      var paramsObj = {
        type: 'clia,non_specific_procedure',
        code: codes
      }
      this.shareData.showHideLoader('show');
      this.billingService.getBillingValidationCode(paramsObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.setValidate(response);
            this.validateAndSaveCharge();
          }
        } else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    else {
      this.validateAndSaveCharge();
    }
  }
  validateAndSaveCharge() {
    if (this.isDiagnosisListValid() && this.validateConditionalCode()  && this.chargeForm.valid) {
      if(this.componentName == 'eSuperBill' && (this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449') && this.current_review_tab == 'resolved' && this.closeAfterSave && !this.form.billing_provider_id.value && !this.form.billing_provider_name.value){
        this.getDefaultBillingProviderForEsuperbillApprovedTabCase();
      }else if(this.saveChargeWithFollowupButtonClicked){
        this.openFollowUpNotes(this.followUpPopupRef);
      }else{
        this.saveChargeWraper();
      }
    }
    else {
      console.log('Charge Form:', this.chargeForm)
      for(let i=0; i<this.CPTControlsArr.length;i++){
        if(this.CPTControlsArr.at(i).status=='INVALID'){
          this.cptCollapsible[i]=true;
          break;
        }else{
          this.cptCollapsible[i]=false;
        }
      }
    }
    this.scrollToInvalid.onSubmit();
  }

  setValidate(response) {
    var isclia_required = false;

    //var data = [{ code:78013, clia:1, non_specific_procedure: 0 },  { code:78075, clia:0, non_specific_procedure: 1 }];
    response.data.forEach(element => {

      if (element['clia'] > 0)
        isclia_required = true;

      this.CPTControlsArr.controls.forEach(cpt => {
        if (cpt.get("cpt_code").value == element['code']) {
          if (element['non_specific_procedure'] > 0) {
            cpt.get("non_specific_desc").setValidators([Validators.required]);
            cpt.get("non_specific_desc").setErrors({ required: true });
          }
          else
            cpt.get("non_specific_desc").clearValidators();
        }
        else
          cpt.get("non_specific_desc").clearValidators();

        cpt.get("non_specific_desc").updateValueAndValidity();
      });
    });

    if (isclia_required) {
      this.form.clia_no.setValidators([Validators.required]);
      this.form.clia_no.setErrors({ required: true });
    }
    else
      this.form.clia_no.clearValidators();

    this.form.clia_no.updateValueAndValidity();
  }
  saveChargeWraper() {
    this.syncBillingChargeInsurance().subscribe(res=>{
    var chargeObj = Object.assign({}, this.chargeForm.getRawValue());
    this.beforeSave(chargeObj);
    console.log('Charge Form:', chargeObj);
    this.renderingProvider_effective_start_date = this.shareData.convertDate(this.renderingProvider_effective_start_date);
    this.renderingProvider_effective_end_date = this.shareData.convertDate(this.renderingProvider_effective_end_date);
    if(this.componentName == 'charge' && this.renderingProvider_effective_start_date && this.renderingProvider_effective_end_date
    && (formatDate(chargeObj.dos_date,'yyyy-MM-dd','en_US') < formatDate(this.renderingProvider_effective_start_date,'yyyy-MM-dd','en_US')
    || formatDate(chargeObj.dos_date_end,'yyyy-MM-dd','en_US') > formatDate(this.renderingProvider_effective_end_date,'yyyy-MM-dd','en_US'))){
        this.modalService.open(this.renderingProviderAlertPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
          if(res=='yes') {
            if (chargeObj.id || this.componentName == "eSuperBill")
              this.save_charge(chargeObj);
           else
              this.checkStatusAndSaveCharge(chargeObj);
          }
      });
    }else {
      if (chargeObj.id || this.componentName == "eSuperBill")
        this.save_charge(chargeObj);
      else
        this.checkStatusAndSaveCharge(chargeObj);
    }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.error.message);
    })
  }

  checkStatusAndSaveCharge(chargeObj) {

    var dos = chargeObj.dos_date;
    dos = new DatePipe('en-US').transform(dos, 'yyyy-MM-dd');

    var paramsObj = {
      params: {
        date_of_service: dos,
        pid: chargeObj.pid,
        appointment_id: chargeObj.appointment_id,
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getChargeStatus(paramsObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data == true) {
          this.modalService.open(this.chargeStatusPopupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false }).result.then(chargeStatusRes => {
            if (chargeStatusRes == 'yes') {
              //create
              this.save_charge(chargeObj);
            }
          });
        } else {
          //create
          this.save_charge(chargeObj);
        }
      } else if (response.code == 1) {
        this.toasterService.info(response.msg);
      } else if (response.code == -1) {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });

  }

  save_charge(chargeObj)
  {
    if(this.bill_ID){
      // Only When Create Charge from eSuperbill.
      this.IsChargeExistsForESuperbill(chargeObj);
    }
    else{
        this.callSaveWrapper(chargeObj);
    }
     
  }

  IsChargeExistsForESuperbill(chargeObj){

    var params = {
      charge_id : this.bill_ID
    }
    this.shareData.showHideLoader('show');
    this.billingService.isBillingChargeExists(params).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data['is_existing']==false){
            this.callSaveWrapper(chargeObj);
          }
          else{
            this.toasterService.error(response.msg);
          }
        }
        else{
            this.toasterService.error(response.msg);
        }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });

  }
  enmCodeWarningMessage = '';
  callSaveWrapper(chargeObj){
    let selfObj = this;
    this.shareData.showHideLoader('show');
    this.saveWrapper(chargeObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.shareData.setUpdatedPatientPID(this.form.pid.value);
        this.toasterService.success(response.msg);
        let chargeProcedure = [];
        if(!this.isDental){
          if(this.componentName=='charge'){
              chargeProcedure = response.data && response.data['BillingChargeProcedure']?response.data['BillingChargeProcedure']:[];
          }else if (this.componentName == 'eSuperBill'){
            chargeProcedure = response.data && response.data['ChargeProcedure']?response.data['ChargeProcedure']:[];
          }
          if(!this.closeAfterSave){
            if(chargeProcedure.length>0){
              chargeProcedure.forEach(item=>{
                item['cpt_code'] = JSON.parse(item['cpt_code']);
              });
              this.deletedGcodesItems = chargeProcedure;
              this.setPpsGcodesIds(chargeProcedure,true);
            }
            if(this.isInstitutionalCharge){
                this.BillingChargeConditionCode = response.data['BillingChargeConditionCode']?response.data['BillingChargeConditionCode']:[];
                this.BillingChargeOccurrenceCode = response.data['BillingChargeOccurrenceCode']?response.data['BillingChargeOccurrenceCode']:[];
                if(this.BillingChargeOccurrenceCode) {
                  this.BillingChargeOccurrenceCode.forEach(element => {
                    element.code_date = new DatePipe('en-US').transform(element.code_date, 'MM/dd/yyyy');
                  });
                }
                
                this.BillingChargeInPatientProcedureCode = response.data['BillingChargeInPatientProcedureCode']?response.data['BillingChargeInPatientProcedureCode']:[];
                if(this.BillingChargeInPatientProcedureCode) {
                  this.BillingChargeInPatientProcedureCode.forEach(element => {
                    element.code_date = new DatePipe('en-US').transform(element.code_date, 'MM/dd/yyyy');
                  });
                }
                
                this.BillingChargeValueCode = response.data['BillingChargeValueCode']?response.data['BillingChargeValueCode']:[];
                this.BillingChargeOccurrenceSpanCode = response.data['BillingChargeOccurrenceSpanCode']?response.data['BillingChargeOccurrenceSpanCode']:[];
                if(this.BillingChargeOccurrenceSpanCode) {
                  this.BillingChargeOccurrenceSpanCode.forEach(element => {
                    element.date_from = new DatePipe('en-US').transform(element.date_from, 'MM/dd/yyyy');
                    element.date_to = new DatePipe('en-US').transform(element.date_to, 'MM/dd/yyyy');
                  });
                }
            }
            response.data['is_electronic_claim'] = response.data['is_electronic_claim'] ? response.data['is_electronic_claim'] : chargeObj['is_electronic_claim'];
            this.claimStatusOptionID= response.data['billing_claim_status']? response.data['billing_claim_status']:"";
            if(this.componentName == 'charge'){
              this.fillOriginalChargeData(response.data);
            }
          }
        }
        if(this.view=='popup'){
          this.chargeUpdated.emit({
              InputFields:this.InputFields
          });
        }
        //This check is to check if assign user exist hold charges
        if(selfObj.isHoldClaimEnabled &&  ((!selfObj.chargeID && selfObj.componentName=='charge' && response.data && (selfObj.form.claim_status.value=='5' || (selfObj.form.is_hold_claim.value && (selfObj.IS_DNG_PRACTICE || selfObj.IS_BANGALI_PRACTICE)))) ||(selfObj.chargeID && response.data && selfObj.componentName=='charge' &&  (selfObj.form.claim_status.value=='5' || (selfObj.form.is_hold_claim.value && (selfObj.IS_DNG_PRACTICE || selfObj.IS_BANGALI_PRACTICE))) && selfObj.updateBillingChargeStatusesForm.get('assigned_user_id').value && selfObj.chargeSaveAssignedUserID!=selfObj.updateBillingChargeStatusesForm.get('assigned_user_id').value))){
          let charge_id = chargeObj && chargeObj.id ? response.data['id']: (typeof response.data=='string'?response.data.trim():'');
          if(charge_id){
            this.updateChargeStatus(charge_id).then(() => {
              if(selfObj.chargeID && response.data){
                selfObj.chargeSaveAssignedUserID = selfObj.updateBillingChargeStatusesForm.get('assigned_user_id').value;
              }
            })
          }
        }

        //This check is to shift bill from in_progress to in_review tab
        if(this.enable_esuperbill_review && this.componentName == 'eSuperBill' && this.chargeID && this.closeAfterSave){
          //D&G Practice does not want this auto update
          if(this.current_practice_id != '450'){
            this.updateBillStatus();
          }else{
            this.closeCharge(true,this.closeAfterSave);
          }
        }else{
          if(selfObj.router.url.includes('scrub_charge')){
            selfObj.is_generate_claim_enabled = true;
          }
          if ( selfObj.router.url.includes('scrub_charge') && selfObj.componentName == 'charge' && selfObj.is_generate_claim_enabled) {       
              setTimeout(() => { //settime out is used fr hold claims bcz generate claim selector is not initialized yet
                selfObj.GenerateClaimComponent.generateClaimAction('E',true).subscribe((scrubERes)=>{
                  console.log("scrubERes:",scrubERes);
                  selfObj.is_generate_claim_enabled = false;
                  selfObj.closeCharge(true,selfObj.closeAfterSave);
                },err=>{
                  selfObj.is_generate_claim_enabled = false;
                  selfObj.closeCharge(true,selfObj.closeAfterSave);
                });
              }, 1200);
          }else{
            selfObj.closeCharge(true,selfObj.closeAfterSave);
          }
        }
        
        //CC-40135
        selfObj.chargeForm.markAsPristine();
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }else if(response.code==-20 && this.componentName== "eSuperBill"){
        this.enmCodeWarningMessage=response.msg;
        this.modalService.open(this.EnmCodeWarningPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=>{
          if(popRes == 'yes'){
            chargeObj.save_anyway=1;
            this.callSaveWrapper(chargeObj);
          }
        })
      }else if(response.code==-22 && this.componentName== "eSuperBill"){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

  saveWrapper(Obj) {
    if (this.componentName == "eSuperBill")
      return this.billingService.saveESuperBill(Obj);
    else {
      if (this.componentName == 'charge') {
        if ((this.view == 'template' && this.router.url.indexOf('/billing/edit-charge') > -1) || this.view == 'popup') {
          let status = this.checkBillingChargeAndProcedureForInvalidIDs(Obj);
          if (status == -1) {
            return;
          }
        }
      }
      return this.billingService.saveCharge(Obj);
    }
  }

  copyCharge()
  {
      var data_ = this.shareData.getData();
      if(data_ && data_["bill"] )
      {
        this.fillChargeObject(data_["bill"]);
      }
  }
  getCharge(Obj, from: string = "") {
    if (from == "eSuperBill") {
      let localESuperbillData = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
      this.current_review_tab = localESuperbillData['current_tab'];
      this.shareData.showHideLoader('show');
      this.billingService.getESuperBillListing(Obj).subscribe(res => {
        var response = res['response'];
        response.data["claim_status"] = response.data["claim_status"] ? response.data["claim_status"] : "6"; // set status to New Charge
        if (response.data["claim_status"] && this.claimStatusOriginalList.length > 0) {
          //From EHR we get ready_to_bill status which not exist in IPMS 
          //so we will check from our cached claim list if valid status exist
          let claimStatusID = this.claimStatusOriginalList.findIndex(claim => claim.option_id == response.data["claim_status"]);
          if (claimStatusID < 0) {
            response.data["claim_status"] = "6";
          }
        }
        //Confusion About these lines don't know why these lines are added here
        // if(response.data['Copay'] && !response.data['Copay']['omni_paid']){
        //     response.data['Copay'].id = ""; // To add copay not to update
        // }
        // if(response.data['Advances'] && !response.data['Advances']['omni_paid']){

        //   response.data['Advances'].id = ""; // To add Advance not to update
        // }
          this.coder_review_assigned_user_id = response.data["coder_review_assigned_user_id"];
          if(response.data["pid"] && !this.isFromPatientModule){
            this.patientHeaderInfo['Patient'] = response.data["Patient"] ? response.data["Patient"] : null;
            this.getPatientLatestAdmissionInfo(response.data["pid"]);
          }
          this.done(response);
        }, err => {
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
    }
    else {
      this.shareData.showHideLoader('show');
      this.billingService.getChargeListing(Obj).subscribe(res => {
        var response = res['response'];
        this.done(response);
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }

  done(response) {
    if (response.code == 0) {
      if (response.data) {
        this.fillChargeObject(response.data);
      }
      this.shareData.showHideLoader('hide');
    } else {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(response.msg);
    }
  }
  /*****************************Rendering Provider Control Functionality*****************************/
  detectProviderChanges() {

    this.billingProviderSubscription = this.chargeForm.get('billing_provider_name').valueChanges.subscribe(change => {
      this.checkProviderModel(change, 'billing_provider_id');
      if (change && change.User) {
        let specialtyObj = { specialty_id: change.User.specialty_id, specialty_name: change.User.specialty };
        this.setBillingProviderSpecialty(specialtyObj, 'individual');
      } else if (change) {

      } else {
        this.setBillingProviderSpecialty(null, 'individual');
      }
    });

    this.renderingProviderSubscription = this.chargeForm.get('rendering_provider_name').valueChanges.subscribe(change => {
      this.checkProviderModel(change, 'rendering_provider_id');
      if (change && change.User) {
        this.chargeForm.get('rendering_provider_specialty_id').setValue(change.User.specialty_id);
        this.renderingProviderSpTitle = change.User.specialty;
        this.renderingProvider_effective_start_date = change.User.effective_start_date;
        this.renderingProvider_effective_end_date = change.User.effective_end_date;
        if(this.current_practice_id=='720' && environment.name == 'production'){
          this.excellencePracticeSupervisingProviderCheck();
        }
      } else if (change) {

      } else {
        this.chargeForm.get('rendering_provider_specialty_id').setValue(null);
        this.renderingProviderSpTitle = "";
        this.renderingProvider_effective_start_date = null;
        this.renderingProvider_effective_end_date = null;
      }


        if (this.isDental && this.charge_dental_procedure)
          this.charge_dental_procedure.getCptFeeScheduleList(change && change.User?true:false);
        else if (!this.isDental && this.charge_procedure)
          this.charge_procedure.getCptFeeScheduleList(change && change.User?true:false);


    });
    this.renderingProviderSubscription = this.chargeForm.get('referring_provider_name').valueChanges.subscribe(change => {
      this.checkProviderModel(change, 'referring_provider_id');
    });
    this.orderingProviderSubscription = this.chargeForm.get('ordering_provider_name').valueChanges.subscribe(change => {
      this.checkProviderModel(change, 'ordering_provider_id');
    });
    this.servicingProviderSubscription = this.chargeForm.get('servicing_provider').valueChanges.subscribe(change => {
      this.checkProviderModel(change, 'servicing_provider_id');
    });
    if (this.isInstitutionalCharge) {
      this.operatingProviderSubscription = this.chargeForm.get('operating_provider').valueChanges.subscribe(change => {
        this.checkProviderModel(change, 'operating_provider_id');
      });
      this.otherOperatingProviderSubscription = this.chargeForm.get('other_operating_provider').valueChanges.subscribe(change => {
        this.checkProviderModel(change, 'other_operating_provider_id');
      });
    }
  }
  detectUb04CodeChanges() {
    this.Ub04CodeSubscription = this.chargeForm.get('code').valueChanges.subscribe(change => {
     console.log(change);
     if(change && change.hasOwnProperty('amount')) {
      this.chargeForm.get('amount').setValue(change.amount);
     }
     else if(this.form.amount.value) {
      this.chargeForm.get('amount').setValue('');
     }
    })
  }
  getDentalToothUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getDentalToothList(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.SrcToothList = [];
        response.data.forEach(tooth => {
          if (tooth.title.split('-').length > 0)
            tooth.title = tooth.title.split('-')[0].replace(' ', '');

          tooth['isSelected'] = false;
          this.SrcToothList.push(tooth);
        });
        this.ToothList = this.SrcToothList;
        this.TobeExtractedToothList = this.SrcToothList;

      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  procedureChanged(event) {
    if (event['key'] == "BillingProvider")
      this.billingProviderID = event['value'];
    else if (event['key'] == "RenderingProvider")
      this.billingProviderID = event['value'];
    else if (event['key'] == "selected_tooths") {
      if (JSON.stringify(this.selected_tooths) != JSON.stringify(event['value'])) {
        this.selected_tooths = event['value'];
        this.filterTooths();
      }
    }

  }

  filterTooths() {

    this.ToothList.forEach(element => {
      if (this.selected_tooths.length > 0 && this.selected_tooths.filter(p => p.option_id == element.option_id).length > 0)
        element['isSelected'] = true;
      else
        element['isSelected'] = false;
    });

    this.resetTooth(this.form.missing_tooths.value);

  }

  checkProviderModel(change, type) {
    if (!change || change == '') {
      if (this.chargeForm.controls[type].value)
        this.chargeForm.controls[type].reset('');
      if (type == 'billing_provider_id') {
        this.billingProviderID = '';
      } else if (type == 'rendering_provider_id') {
        this.renderingProviderID = '';
      }
    } else {
      let id, name;
      if (change.id) {
        id = change.id;
      } else if (change.User) {

        id = change.User.id;
      }
      if (id) {
        this.chargeForm.controls[type].setValue(id);
        if (type == 'billing_provider_id') {
          this.billingProviderID = id;
        } else if (type == 'rendering_provider_id') {
          this.renderingProviderID = id;
        }
      }
    }
    if (type == 'rendering_provider_id') {
      this.getDefaultBillingProvider();
    }
  }
  openEditRefProvider(content, name) {
    let id = this.chargeForm.controls[name].value;
    this.popupSettings.user = id;
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  openEditOrderingProvider(content,ctrlID,name,type,formGroup=''){
    this.provider_Type_For_Ordering = type;
    let id = formGroup['controls'][ctrlID].value;
    this.popupSettings.user = id;
    this.popupSettings.input = ctrlID;
    this.popupSettings.name = name;
    this.popupSettings.form = formGroup;
    this.popupSettings['type'] = type;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  openEditProvider(content, ctrlID, name, type, formGroup = '') {
    let id = formGroup['controls'][ctrlID].value;

    // if(formGroup == ""){
    //   id = this.chargeForm.controls[name].value;
    // }else if(formGroup){


    // }else{
    //   id = this.miscForm.controls[name].value
    // }
    this.popupSettings['type'] = type;
    this.popupSettings.user = id;
    this.popupSettings.input = ctrlID;
    this.popupSettings.name = name;
    this.popupSettings.form = formGroup;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  popupReferringAdded(evt) {
    // console.log('event:',evt);
    if (evt.data.userObj) {
      if (evt.data.userObj.ExternalProvider) {
        var obj = evt.data.userObj.ExternalProvider;

      } else {
        var obj = evt.data.userObj;
      }
      this.form.referring_provider_id.setValue(obj.id);
      this.form.referring_provider_name.setValue(obj.name);
    }

  }
  popupOrderingAdded(event) {
    // console.log('event:',evt);
    // if (evt.data.userObj) {
    //   if (evt.data.userObj.OrderingProvider) {
    //     var obj = evt.data.userObj.OrderingProvider;

    //   } else {
    //     var obj = evt.data.userObj;
    //   }
    //   this.form.ordering_provider_id.setValue(obj.id);
    //   this.form.ordering_provider_name.setValue(obj.name);
    // }
    if(event.data && event.data.input){
      let input = event.data.input;
      var ctrlName =  event.data.name;
      event.data.form.controls[input].setValue(event.data.userObj.id);
      event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
    }

  }
  updateSpecialtyList(evt) {
    if (evt && evt.type == 'rendering') {
      this.renderingProviderID = Object.assign({}, { id: evt.provider_id });
    } else if (evt && evt.type == 'billing') {
      this.billingProviderID = Object.assign({}, { id: evt.provider_id });
    }
    // this.renderingProviderID = Object.assign({}, {id : event.data.userObj.id});
  }

  popupUserAdded(event) {
    // console.log('PopUserAdd:',event);
    if (event.data.input) {
      let input = event.data.input;
      // var ctrlName = event.data.type + '_provider_name' //Either Blling or Rendering
      var ctrlName = event.data.name //Either Blling or Rendering
      event.data.form.controls[input].setValue(event.data.userObj.id);
      event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
      // if(event.data.type=="rendering" && this.chargeID!=''){
      //   this.renderingProviderID = Object.assign({}, {id : event.data.userObj.id});
      // }else{
      //   this.renderingProviderID = Object.assign({}, {id : event.data.userObj.id});
      //   event.data.form.controls['rendering_provider_specialty_id'].setValue(event.data.userObj.speciality_id);
      //   this.renderingProviderSpTitle = event.data.userObj.specialty_title;
      // }
      // if(event.data.type=="billing" && this.chargeID!=''){
      //   this.billingProviderID = Object.assign({}, {id : event.data.userObj.id});
      // }else{
      //   event.data.form.controls['billing_provider_specialty_id'].setValue(event.data.userObj.speciality_id);
      //   this.billingProviderSpTitle = event.data.userObj.specialty_title;
      //   this.billingProviderID = Object.assign({}, {id : event.data.userObj.id}); 
      // }
    }
  }
  /**************************************************************************************************** */

  getProviderData(providerId) {

    if (providerId > 0) {
      //Show Loader
      this.shareData.showHideLoader('show');
      var paramsObj = {
        params: {
          referrer: 'pms',
          user_id: providerId
        }
      };
      // console.log('Params:',paramsObj);
      this.settingService.getProviderProfile(paramsObj).subscribe(res => {
        // console.log('Profile:',res);
        var response = res['response'];
        //Show Loader
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            let providerObj = response.data;
            if (providerObj.specialty_id) {
              this.chargeForm.get('rendering_provider_specialty_id').setValue(providerObj.specialty_id);
              this.renderingProviderSpTitle = providerObj.specialty_title;
            }

          }
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }

  }
  selectedPatient(obj) {
    // console.log('Selected Patient:-',obj);
    if (this.chargeForm.controls['patient_name'].status != 'DISABLED') {
      //This reset will only be called if anyone changes patient
      // manually from control to avoid ripple effects on edit 
      // charge/eSuperbill case.
      this.resetPatientDependantControlsOnChange();
    }
    var patient = { pid: '', name: '' };
    if (obj != "") {
      localStorage.setItem('institutional_payer_alert_patient',JSON.stringify(obj));
      this.getPatientAdmissionDateList(obj.pid);
      Object.keys(obj).forEach(key => {
        if (key == 'is_hospice') {
          if(obj[key] != "0" && obj['hospice_organization']){
            this.is_hospice_enabled = true;
          }else{
            this.is_hospice_enabled = false;
          }
        }
        if (key == 'mrn') {
          this.insuranceCtrlSettings.current_patient.MRN = obj.mrn;
        }
        if (key == 'provider_id') {
          this.insuranceCtrlSettings.current_patient.rendering_id = obj.provider_id;
        }
        if (key == 'provider_name') {
          this.insuranceCtrlSettings.current_patient.rendering_name = obj.provider_name;
        }
        if (key == 'default_location' || key == 'patient_location_id' || key == 'location_id') {
          this.insuranceCtrlSettings.current_patient.default_location = obj.default_location ? obj.default_location : (obj.patient_location_id ? obj.patient_location_id : obj.location_id);
        }
      });
      this.insuranceCtrlSettings.pid = obj.pid;

      this.insuranceCtrlSettings.current_patient.pid = obj.pid;
      this.insuranceCtrlSettings.current_patient.name = obj.full_name?obj.full_name:obj.name;

      this.insuranceCtrlSettings = Object.assign({}, this.insuranceCtrlSettings);
      patient.pid = obj.pid;
      patient.name = obj.name;
      this.advancePopupSettings.patient = patient;
      this.advancePaymentPopupSettings.patient = patient;
      this.advancePopupSettings = Object.assign({}, this.advancePopupSettings);
      this.advancePaymentPopupSettings = Object.assign({},this.advancePaymentPopupSettings);
      if (this.currCopayPayment) {
        if (this.currCopayPayment['pid'] || this.currCopayPayment['pid'] == "") {
          this.currCopayPayment['pid'] = obj.pid;
          this.currCopayPayment['patient_id'] = obj.pid;
          this.currCopayPayment['patient_name'] = obj.name;

        }
      }

      if (this.currAdvancePayment) {
        if (this.currAdvancePayment['pid'] || this.currAdvancePayment['pid'] == "") {
          this.currAdvancePayment['pid'] = obj.pid;
          this.currAdvancePayment['patient_id'] = obj.pid;
          this.currAdvancePayment['patient_name'] = obj.name;

        }
      }

      if (this.componentName == "eSuperBill" && obj.pid) {
        if (this.isDental)
          this.getAppointmentsUtility(obj.pid);
        else{
          if(!this.chargeID){
            this.getEncounterUtility(obj.pid);
            this.getProblemCodeUtility(obj.pid);
          }
        }
      }

      if (obj.provider_id) {
        this.chargeForm.controls['rendering_provider_id'].setValue(obj.provider_id);
        this.chargeForm.controls['rendering_provider_name'].setValue(obj.provider_name);
        this.renderingProviderID = obj.provider_id;

      }

      if (obj.provider_specialty_id) {
        this.chargeForm.get('rendering_provider_specialty_id').setValue(obj.provider_specialty_id);
        this.renderingProviderSpTitle = obj.provider_specialty_name;
      } else {
        if ((!this.form.id.value && obj.provider_id)) {
          this.getProviderData(obj.provider_id);
        } else if (!this.form.id.value && this.renderingProviderID && this.renderingProviderID != '') {
          let proID = this.renderingProviderID.id ? this.renderingProviderID.id : this.renderingProviderID;
          this.getProviderData(proID);
        }
      }
      
      var location_id = obj.default_location ? obj.default_location : (obj.patient_location_id ? obj.patient_location_id : obj.location_id);
      var location_name = obj.location_name ? obj.location_name : (obj.patient_location ? obj.patient_location : '');
      var locObj = { id: location_id, name: location_name };
      if (!this.form.id.value && (!this.bill_ID || (this.bill_ID && !this.form.location_id.value))) {
        if (locObj && locObj.id) {
          this.chargeForm.controls['location_id'].setValue(locObj);
          this.onLocationChange(locObj.id, true);

        } else if (this.form.location_id.value) {

        } else {
          this.chargeForm.controls['location_id'].setValue(null);

        }

      }else{
        if(this.form.location_id.value && this.form.location_id.value.id && !this.form.clia_no.value){
          this.onLocationChange(this.form.location_id.value.id,false,false,null,true);
        }
      }

      if (!this.chargeID) {
        if(this.componentName == 'charge'){
          if (obj.referring_id && obj.referring_id != "0" && obj.referring_name) {
            let referring_provider_obj = { id: obj.referring_id, name: obj.referring_name };
            this.chargeForm.get('referring_provider_name').setValue(referring_provider_obj);
          } else if (!obj.referring_id || !obj.referring_name) {
            this.getPatientDemographics(obj.pid);
          }
        }
        this.getLevelOfCarePOSCode();
      }
      if(!obj['is_active'] && obj['inactive_reason'] && (obj['inactive_reason'].toLowerCase() == 'deceased') && obj['deceased_date']){
        this.otherDatesForm.get('deceased_date').setValue(this.shareData.convertDate(obj['deceased_date'],false,'Y-M-D','MM/DD/YYYY'));
      }
    } else {
      this.level_of_care_pos_code = null;
      this.is_hospice_enabled = false;
      this.insuranceCtrlSettings.pid = '';

      this.insuranceCtrlSettings.current_patient.pid = '';
      this.insuranceCtrlSettings.current_patient.name = '';
      this.insuranceCtrlSettings.current_patient.MRN = '';
      this.insuranceCtrlSettings.current_patient.rendering_id = '';
      this.insuranceCtrlSettings.current_patient.rendering_name = '';
      this.insuranceCtrlSettings.current_patient.default_location = '';

      this.insuranceCtrlSettings = Object.assign({}, this.insuranceCtrlSettings);
      this.insuranceRelationList = [];
      this.form.responsible_party.setValue('');
      this.advancePopupSettings.patient = patient;
      this.advancePopupSettings = Object.assign({}, this.advancePopupSettings);
      this.advancePaymentPopupSettings = Object.assign({},this.advancePaymentPopupSettings);

      this.encounterList = [];
      this.appointmentsList = [];
      this.form.encounter_id.setValue('');
      this.form.appointment_id.setValue('');
      this.setCurrentDate();
      if (this.currCopayPayment) {
        if (this.currCopayPayment['pid']) {
          this.currCopayPayment['pid'] = '';
          this.currCopayPayment['patient_id'] = '';
          this.currCopayPayment['patient_name'] = '';
        }
      }
      if (this.currAdvancePayment) {
        if (this.currAdvancePayment['pid']) {
          this.currAdvancePayment['pid'] = '';
          this.currAdvancePayment['patient_id'] = '';
          this.currAdvancePayment['patient_name'] = '';
        }
      }
      if (this.componentName == 'charge') {
        this.chargeForm.get('referring_provider_name').setValue('');
      }
      this.problemCodesList = [];
    }
    if(!this.chargeID){
       if(obj != "" && obj.pid){
       this.patchOtherDates(obj.pid);
      }else{
        this.otherDatesForm.reset();
      }
    }
    if(this.current_practice_id=='720' && environment.name == 'production'){
      this.excellencePracticeSupervisingProviderCheck();
    }
  }
  getDefaultBillingProvider(loc_id = null, rendering_id = null) {
    var is_to_search = true;
    // if (this.chargeID && !this.form.billing_provider_id.value) // edit charge with no billing provider
    //   is_to_search = true;
    // if (!this.chargeID && (!this.bill_ID || !this.form.billing_provider_id.value)) // add charge and from esuperbill to create charge
    //   is_to_search = true;

    if (is_to_search) {
      let location_id = loc_id ? loc_id : (this.form.location_id.value ? (this.form.location_id.value['id'] ?
        (this.form.location_id.value['id']) : this.form.location_id.value) : '');
      let rendering_provider_id = rendering_id ? rendering_id : this.form.rendering_provider_id.value;
      if (location_id && location_id!='0' && rendering_provider_id) {
        let paramObj = {
          params: {
            location_id: location_id,
            rendering_provider_id: rendering_provider_id
          }
        }
        this.billingService.getDefaultBillingProvider(paramObj).subscribe(res => {
          let response = res['response'];
          if (response.code == 0) {
            if (response.data && response.data.default_billing_provider_id) {
              this.billingProviderID = Object.assign({}, { id: response.data.default_billing_provider_id });
              this.form.billing_provider_id.setValue(response.data.default_billing_provider_id, { emitEvent: false });
              this.form.billing_provider_name.setValue(response.data.default_billing_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_billing_provider_id, field: 'billing_provider_name' });
              let specialtyObj = {
                specialty_id: response.data.default_billing_provider_specialty_id ? response.data.default_billing_provider_specialty_id : '',
                specialty_name: response.data.default_billing_provider_specialty_name ? response.data.default_billing_provider_specialty_name : '',
              }
              this.setBillingProviderSpecialty(specialtyObj, 'individual');
              this.individual_billing_provider_name = response.data['default_billing_provider_name'] ? response.data['default_billing_provider_name'] : '';
              this.individual_billing_provider_npi = response.data['default_billing_provider_npi'] ? response.data['default_billing_provider_npi'] : '';
              this.individual_billing_provider_tax_id = response.data['default_billing_provider_tax_id'] ? response.data['default_billing_provider_tax_id'] : '';
            } else {
              this.form.billing_provider_id.setValue('', { emitEvent: false });
              this.form.billing_provider_name.setValue(null, { emitEvent: false });
              this.billingProviderID = Object.assign({}, { id: "" });
              this.setBillingProviderSpecialty(null, 'individual');
              this.individual_billing_provider_name = '';
              this.individual_billing_provider_npi = '';
              this.individual_billing_provider_tax_id = '';
            }

            if (response.data && response.data.default_payto_provider_id) {
              this.miscForm.get('payto_provider').setValue(response.data.default_payto_provider_id, { emitEvent: false });
              this.miscForm.get('payto_provider_name').setValue(response.data.default_payto_provider_name, { emitEvent: false });
              //This func is called because we have to check if payto provider exist by
              //in that combiation because payto control is not initialized its in popup
              //thats why we have to call this func manually here.
              this.selectedProvider({ id: response.data.default_payto_provider_id, field: 'payto_provider_name' });

            } else {
              this.miscForm.get('payto_provider').setValue('', { emitEvent: false });
              this.miscForm.get('payto_provider_name').setValue(null, { emitEvent: false });
            }

            if (response.data && response.data.default_ordering_provider_id) {
              this.form.ordering_provider_id.setValue(response.data.default_ordering_provider_id, { emitEvent: false });
              this.form.ordering_provider_name.setValue(response.data.default_ordering_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_ordering_provider_id, field: 'ordering_provider_name' });
            } else {
              this.form.ordering_provider_id.setValue('', { emitEvent: false });
              this.form.ordering_provider_name.setValue(null, { emitEvent: false });
            }
            
            if(response.data && response.data.default_supervising_provider_id){
              this.miscForm.get('supervising_provider').setValue(response.data.default_supervising_provider_id,{emitEvent : false});
              this.miscForm.get('supervising_provider_name').setValue(response.data.default_supervising_provider_name,{emitEvent : false});
              //This func is called because we have to check if supervising provider exist by
              //in that combiation because payto control is not initialized its in popup
              //thats why we have to call this func manually here.
              this.selectedProvider({id:response.data.default_supervising_provider_id,field:'supervising_provider_name'});

            }else{
              this.miscForm.get('supervising_provider').setValue('',{emitEvent : false});
              this.miscForm.get('supervising_provider_name').setValue(null,{emitEvent : false});
              if(this.current_practice_id=='720' && environment.name == 'production'){
                this.excellencePracticeSupervisingProviderCheck();
              }
            }
            //If individual/group is empty then check for group
            if(typeof this.form.is_billing_provider_individual.value == 'string' && this.form.is_billing_provider_individual.value == ""){
              this.getProviderGroup('billing')
            }

            if (response.data && response.data.default_referring_provider_id) {
              this.form.referring_provider_id.setValue(response.data.default_referring_provider_id, { emitEvent: false });
              this.form.referring_provider_name.setValue(response.data.default_referring_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_referring_provider_id, field: 'referring_provider_name' });
            } else {
              this.form.referring_provider_id.setValue('', { emitEvent: false });
              this.form.referring_provider_name.setValue(null, { emitEvent: false });
            }

          } else if (response.code == -1) {
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.toasterService.error(err.message);
        });
      } else {
        this.form.billing_provider_id.setValue('', { emitEvent: false });
        this.form.billing_provider_name.setValue(null, { emitEvent: false });

        this.miscForm.get('payto_provider').setValue('', { emitEvent: false });
        this.miscForm.get('payto_provider_name').setValue(null, { emitEvent: false });
        this.individual_billing_provider_name = '';
        this.individual_billing_provider_npi = '';
        this.individual_billing_provider_tax_id = '';
      }
    }
    
  }

  // ************************ associated items functions **********************
  getCount(n) {
    return new Array(n);
  }
  addRemoveAssociatedItemRow(type, action, removedIndex = 0, totalItems = 4) {
    if(this.associated.diagnosis.total <= 0){
      this.toasterService.error('You cannot add more than 12 ICD’s.');
      return;
    }
    this.associated[type].setLimit = (this.associated[type].total) / totalItems;
    this.associated[type].itemPerSet = totalItems;

    if (action == 'add') {
      this.associated[type].setCount++;
    } else {
      this.associated[type].setCount--;
    }
    this.addRemoveAssociatedControls(type, action, false, removedIndex, totalItems);
  }
  addRemoveAssociatedControls(type, action, setValidation = false, removedIndex = 0, totalItems = 4) {
    let controlList = <FormArray>this.chargeForm.controls[type];
    if (action == 'add') {
      let set: FormArray = new FormArray([]);
      for (let i = 0; i < totalItems; i++) {
        set.push(new FormControl(''));
      }

      if (this.IsViewOnly)
        set.disable();
      controlList.push(set);
      this.associated[type].total = (this.associated[type].total - totalItems);

    } else {
      let index = removedIndex;
      controlList.removeAt(index);
      // console.log(this.CPTControlsArr);
      // controlList.controls.splice(index,1);
      // var dxValList : Array<any> = [];
      // dxValList = controlList.value;
      // dxValList = dxValList.splice(index,1);
      this.setDxDiagnosisList(controlList.value);

      this.associated[type].total = this.getICDsControlCount() == this.total_icd_limit ? this.total_icd_limit : (this.total_icd_limit - this.getICDsControlCount());
    }
    if (setValidation == true) {
      controlList.at(0).get('0').setValidators([Validators.required]);
      controlList.at(0).get('0').setErrors({ required: true });

    }
    // console.log("controlList.controls ====",controlList.controls);
  }
  patchCodesArray(data) {
    let groups = [
      { name: 'diagnosis', field: 'icd_10_codes' },
    ];
    let parsedValue: any, item: any, itemStack: any, groupStack: any;
    let groupCount: any, itemCount: any;
    groups.forEach(type => {
      // parsedValue = JSON.parse(data[type.field]);
      parsedValue = data[type.field];
      if (parsedValue) {
        if (typeof parsedValue == "string")
          parsedValue = JSON.parse(parsedValue);
        // console.log('parsed code data ---',type,'---',parsedValue);
        groupCount = 1; itemCount = 0;
        groupStack = <FormArray>this.chargeForm.controls[type.name];
        itemStack = <FormArray>groupStack.controls[0];

        //Create Form Groups according to the pointer
        parsedValue.forEach(element => {
          if (element['index'] && element['index'] <= 12) {
            var pointer_index = parseInt(element['index']);
            let divisor = 0;

            if (!element['icd10_code']) {
              element['icd10_code'] = element.code ? element.code : element.dx_code ? element.dx_code : null;
              // element['icd10_code'] = element.code ? element.code : element.dx_code ? element.dx_code : element.id;
            }

            if (pointer_index <= 4) {
              divisor = 4;
            } else {
              divisor = 2;
            }
            if (pointer_index > 4 && pointer_index <= 6) { //Create New Form Array for Diagnosis

              if (this.diagnosisArr.at(1)) {

              } else {
                this.addRemoveAssociatedItemRow(type.name, 'add', 0, 2);
              }
            } else if (pointer_index > 6 && pointer_index <= 8) {
              if (this.diagnosisArr.at(2)) {

              } else {
                this.addRemoveAssociatedItemRow(type.name, 'add', 0, 2);
              }

            } else if (pointer_index > 8 && pointer_index <= 10) {
              if (this.diagnosisArr.at(3)) {

              } else {
                this.addRemoveAssociatedItemRow(type.name, 'add', 0, 2);
              }

            } else if (pointer_index > 10 && pointer_index <= 12) {
              if (this.diagnosisArr.at(4)) {

              } else {
                this.addRemoveAssociatedItemRow(type.name, 'add', 0, 2);
              }

            }
            var remIndex = pointer_index % divisor;
            var divIndex = pointer_index / divisor;
            if (remIndex == 0) {
              if (divisor == 4) {
                divIndex = divIndex - 1;
                this.diagnosisArr.at(divIndex).get("3").setValue(element);
              } else if (divisor == 2) {
                divIndex = divIndex - 2;
                this.diagnosisArr.at(divIndex).get("1").setValue(element);
              }

            } else {
              if (divisor == 4) {
                remIndex = remIndex - 1;
              } else if (divisor == 2) {
                remIndex = remIndex - 1;
                divIndex = divIndex - 1;
              }
              var index = remIndex.toString();
              var pIndex: any = parseInt(divIndex.toString());
              this.diagnosisArr.at(pIndex).get(index).setValue(element);
            }

          }
        })
      }
    });
  }
  // *****************************

  getICDsControlCount() {

    let count = 0;
    this.diagnosisArr.controls.forEach(element => {
      element["controls"].forEach(ct => {
        count++;
      });
    });
    return count;

  }
  /*******************************
    ChargeProcedure Controls
    Functionality
  /*******************************/

  removeCPTControl(index: number = 0) {
    this.CPTControlsArr.removeAt(index);
  }
  private get CPTControlsArr(): FormArray {
    return this.chargeForm.get('ChargeProcedure') as FormArray;
  };
  private get diagnosisArr(): FormArray {
    return this.chargeForm.get('diagnosis') as FormArray;
  };


  reSetCPTFields(index: number, IsResetAll: boolean = false) {

    IsResetAll ? this.CPTControlsArr.controls.forEach(x => x.reset()) : this.CPTControlsArr.controls[index].reset();
  }

  clearCPTFields() {
    let i = 1;
    while (i < this.CPTControlsArr.length) {
      this.CPTControlsArr.removeAt(i);
      i = 1;

    }
    // for(let i=1;i<this.CPTControlsArr.length;i++){
    //   this.CPTControlsArr.removeAt(i);
    // }
    //this.CPTControlsArr.reset();

  }

  setCPTValidaterForScruber(ctr, item) {
    if (item.validation['isRequired']) {
      ctr.setValidators([Validators.required]);
      ctr.setErrors({ required: true });
    }
    else if (item.validation['minlength'] > 0) {
      ctr.setValidators([Validators.minLength(item.validation['minlength'])]);
      ctr.setErrors({ minlength: true });
    }
    else if (item.validation['maxlength'] > 0) {
      ctr.setValidators([Validators.maxLength(item.validation['maxlength'])]);
      ctr.setErrors({ maxlength: true });
    }

    ctr.updateValueAndValidity({ emitEvent: false });
    this.formSubmitted = true;
  }
  getPlaceOfServiceUtilities() {
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getPosCodeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.posCodeOriginalList = this.posCodeFullList = response.data;
        this.posCodeFilteredList = [...this.posCodeOriginalList];
        //do this to filter Place Of Service Lookup data on first load
        this.form.place_of_service_id.setValue(this.form.place_of_service_id.value);
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getClaimStatusUtilities() {
    var paramObj = { params : {is_ipms : true}};

    this.settingService.getClaimStatusUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimStatusOriginalList = response.data;
        this.claimStatusFilteredList = [...this.claimStatusOriginalList];
        //do this to filter Claims Status Lookup data on first load(add case)
        this.form.claim_status.setValue(this.form.claim_status.value);
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getLocationUtility() {
    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.commonService.getLocationListing(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.locationList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getClaimRelationshipUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getClaimRelationshipUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.insuranceRelationshipList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getInsuranceTypeUtilities() {
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimInsuranceList = response.data;
        for (let index in this.claimInsuranceList) {
          this.insuranceTypeKeyList[this.claimInsuranceList[index].title] = this.claimInsuranceList[index];

          // if(this.insuranceTypeKeyList[this.claimInsuranceList[index].title]){

          // }else{
          //   var arr : Array<any> = [];
          //   this.insuranceTypeKeyList[this.claim [index].title] = arr;
          //   this.insuranceTypeKeyList[this.claimInsuranceList[index].title].push(this.insuranceTypeKeyList[this.claimInsuranceList[index]])
          // }
        }

      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getStateUtilities() {
    var paramObj = { params: { cache: true } };
    this.commonService.getStateList(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.stateList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getAccidentTypeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getAccidentTypeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.accidentTypeList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getSpecialProgramCodeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getSpecialProgramCodeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.programCodeList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getDelayReasonCodeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getDelayReasonCodeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.delayReasonCodeList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getClaimTypeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getClaimTypeUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimTypeList = response.data;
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
  getCurrentDateTimeString() {
    var d = new Date();
    var newDate = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + ' ' + d.getHours() + ':' + d.getMinutes();
    return newDate;
  }
  /********************************************
   * Other Date Popup Functionality
  /*******************************************/
  currOtherDateObj = {
    accident_date: null,
    accident_state: null,
    accident_type: "",
    current_illness_onset: null,
    hearing_vision_prescription: null,
    initial_treatment: null,
    last_menstrual_period: null,
    last_seen: null,
    last_xray: null
  }
  openOtherDatePopup(popupRef) {
    this.getAccidentTypeUtilities();
    this.getStateUtilities();
    this.popRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', windowClass: 'md-modal-window', keyboard: false, size: "lg" });
    this.popRef.result.then(resp => {
      // if (resp == "close") {
      //   this.otherDatesForm.reset();
      //   this.otherDatesForm.patchValue(this.currOtherDateObj);

      // }
      this.otherDateFormSubmitted = false;


    });
  }
  saveOtherDates() {
    this.otherDateFormSubmitted = true;
    if (this.otherDatesForm.valid) {
      this.popRef.close('success');
    }


  }
  /********************************************* */

  /********************************************
   Miscellaneous Information Popup Functionality
  /*******************************************/
  currMiscObj: object = {
    claim_type: '1',
    delay_reason_code: '',
    original_reference_no: "",
    special_program_code: '',
    supervising_provider: '',
    supervising_provider_name: null,
    payto_provider: '',
    payto_provider_name: null,
    is_pay_to_provider_individual : "1"
  }
  isMicSaveClicked = false;
  openMiscellaneousInfoPopup() {
    this.getSpecialProgramCodeUtilities();
    this.getDelayReasonCodeUtilities();
    this.getClaimTypeUtilities();
    this.claimFrequencyChange(this.misc_form.claim_type.value);
    this.currMiscObj = Object.assign({},this.miscForm.value);
    this.popRef = this.modalService.open(this.miscInfoPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window' , keyboard : false,size:"lg"});
    this.popRef.result.then(resp=>{
      if(resp=="close"){
        
        if(!this.isMicSaveClicked){
          this.miscForm.reset();
          this.miscForm.patchValue(this.currMiscObj);
          this.misformSubmitted = false;
        }

      }
      else if (resp == "success") {
        this.isMicSaveClicked = true;
      }

    });
  }
  selectedProvider(event) {
    // console.log('Selected Provider:',event);
    if(event.field == "supervising_provider_name"){
      this.miscForm.get('supervising_provider').setValue(event.id);
      if(this.current_practice_id=='720' && environment.name == 'production'){
        this.excellencePracticeSupervisingProviderCheck();
      }

    }
    else if (event.field == "payto_provider_name") {
      this.miscForm.get('payto_provider').setValue(event.id);
      this.getProviderGroup("payto");
    }
    else if (event.field == "ordering_provider_name") {
      //FormGroup is needed here becuase Ordering provider 
      //belongs to array form group and we don't know from which form group
      //It belongs to, To set the id value
      if (event.form) {
        event.form.get('ordering_provider_id').setValue(event.id);
      }
    }
    else if (event.field == "billing_provider_name") {
      this.getProviderGroup();
    }

  }
  saveMiscForm() {
    this.misformSubmitted = true;
    if (this.miscForm.valid) {
      this.misformSubmitted = false;
      this.popRef.close('success');
    }

  }

  selectedInsuranceFn = (item, selected) => {
    if (selected.insurance_type && item.insurance_type) {
      return item.insurance_type === selected.insurance_type;
    }
    if (item.plan_name && selected.plan_name) {
      return item.plan_name === selected.plan_name;
    }
    return false;
  };
  removedInsurance(insurance){
    // console.log('Removed Insurance:',insurance);
    // console.log('Insurance Arr:',this.insuranceLookupList);
    // var oldInsurance : Array<any> = this.insuranceLookupList;
    // this.insuranceLookupList = [];
    // if(insurance.parent){
    //   if(insurance.parent.children){
    //     for(let key in insurance.parent.children){
    //       this.insuranceLookupList.push(insurance.parent.children[key].value)
    //     }

    //   }

    // }
    // for(let key in oldInsurance){
    //   this.insuranceLookupList.push(oldInsurance[key])
    // }

  }
  getReferralResults(event) {
    if (event && event.id != '' && !event.referral_flag) {
      let ref_referring_provider = { id: '', name: '' };

      if (event.referral_type == 'incoming') {
        ref_referring_provider.id = event.referring_by_id;
        ref_referring_provider.name = event.referring_by_name;
        this.chargeForm.get('referring_provider_name').setValue(ref_referring_provider, { emitEvent: false });

      } else if (event.referral_type == 'outgoing') {
        ref_referring_provider.id = event.referring_to_id;
        ref_referring_provider.name = event.referring_to_name;
        this.chargeForm.get('referring_provider_name').setValue(ref_referring_provider, { emitEvent: false });

      } else if (event.referring_by_id && event.referring_by_name) {
        ref_referring_provider.id = event.referring_by_id;
        ref_referring_provider.name = event.referring_by_name;
        this.chargeForm.get('referring_provider_name').setValue(ref_referring_provider, { emitEvent: false });
      }
      //if referral# exist then referring provider for summit will not be mandatory
      if(this.current_practice_id!= '102' && this.current_practice_id!='204' && this.current_practice_id != '449'){
        this.chargeForm.get('referring_provider_name').setValidators([Validators.required]);
        this.chargeForm.get('referring_provider_name').setErrors({ required: true });
      }
    } else if (event && event.referral_flag == 'updated_referral') {
      if (this.referralSettings.inputControl.value && this.referralSettings.inputControl.value['id'] == event.data.id) {
        let ref_referring_provider = { id: '', name: '' };
        if (event.data.referral_type == 'incoming') {
          ref_referring_provider.id = event.data.referring_by_id;
          ref_referring_provider.name = event.data.referring_by_name;
          this.chargeForm.get('referring_provider_name').setValue(ref_referring_provider, { emitEvent: false });

        } else if (event.data.referral_type == 'outgoing') {
          ref_referring_provider.id = event.data.referring_to_id;
          ref_referring_provider.name = event.data.referring_to_name;
          this.chargeForm.get('referring_provider_name').setValue(ref_referring_provider, { emitEvent: false });
        }
      }
    } else {
      this.chargeForm.get('referring_provider_name').clearValidators();
      this.chargeForm.get('referring_provider_name').setValue('', { emitEvent: false });
    }
    this.chargeForm.get('referring_provider_name').updateValueAndValidity();


  }
  checkReferralNoExpiration(referral) {
    if (referral) {
      let referral_from_date: NgbDateStruct = typeof referral['from_date'] == 'string' ? this.shareData.convertDate(referral['from_date'], true) : referral['from_date'];
      let referral_to_date: NgbDateStruct = typeof referral['to_date'] == 'string' ? this.shareData.convertDate(referral['to_date'], true) : referral['to_date'];

      let d1: NgbDate = this.chargeForm.get('dos_date').value;
      let d2: NgbDate = this.chargeForm.get('dos_date_end').value;
      const dos_form: NgbDate = new NgbDate(d1.year, d1.month, d1.day);
      const dos_to: NgbDate = new NgbDate(d2.year, d2.month, d2.day);

      if (referral_from_date && referral_to_date) {
        if ((dos_form.equals(referral_from_date) || dos_form.after(referral_from_date)) &&
          (dos_form.equals(referral_to_date) || dos_form.before(referral_to_date))
        ) {
          if (dos_to) {
            if ((dos_to.equals(referral_from_date) || dos_to.after(referral_from_date)) &&
              (dos_to.equals(referral_to_date) || dos_to.before(referral_to_date))
            ) {
              this.referralSettings.inputControl.clearValidators();
              this.referralSettings.inputControl.updateValueAndValidity();
            } else {
              this.referralSettings.inputControl.setValidators([Validators.pattern('expired')]);
              this.referralSettings.inputControl.setErrors({ pattern: true });
              this.referralSettings.inputControl.updateValueAndValidity();
            }
          }
        } else {
          //Referral# is expired 
          this.referralSettings.inputControl.setValidators([Validators.pattern('expired')]);
          this.referralSettings.inputControl.setErrors({ pattern: true });
          this.referralSettings.inputControl.updateValueAndValidity();
        }
      } else if (referral_from_date) {
        if ((dos_form.equals(referral_from_date) || dos_form.after(referral_from_date))
        ) {
          this.referralSettings.inputControl.clearValidators();
          this.referralSettings.inputControl.updateValueAndValidity();
        } else {
          //Referral# is expired 
          this.referralSettings.inputControl.setValidators([Validators.pattern('expired')]);
          this.referralSettings.inputControl.setErrors({ pattern: true });
          this.referralSettings.inputControl.updateValueAndValidity();
        }
      } else {
        this.referralSettings.inputControl.clearValidators();
        this.referralSettings.inputControl.updateValueAndValidity();
      }
    }

  }
  getPriorApprovalResults(event) {
    console.log('event search referral ---', event, ',', this.form.prior_approval_no.value);
  }
  encounterBillAlreadyCreatedMsg = '';
  onChangeEncounter(event) {
    let paramObj = {
      params : {
        pid : this.form.pid.value,
        encounter : event
      }
    }
    this.encounterBillAlreadyCreatedMsg = '';
    this.billingService.getEncounterESuperbillData(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code == 0){
        
        var Item = this.encounterList.find(p => p.encounter == event);
        this.setEncounterDates(Item);
        this.getClinicalData(Item);
        if(Item && Item['serial_number']){
           this.serial_number=Item['serial_number'];
        }
        //This check is to link/unlink appointment with eSuperbill
        if(!this.isDental && this.componentName == 'eSuperBill' && Item && Item.appointment_id && Item.appointment_id!='0'){
          let appointmentObj = {
            id : Item.appointment_id,
            start_time : Item.appointment_date,
            appointment_type_id : Item['appointment_type_id']?Item['appointment_type_id'] : ''
          }
          this.selectAppointment(appointmentObj);
        }
        // if(Item && Item['encounter_type'] == 'telemedicine_visit'){
        //   this.chargeForm.get('conf_call').setValue(true);
        // }else{
        //   this.chargeForm.get('conf_call').setValue(false);
        // }
        if(Item && Item['encounter_type']){
          this.chargeForm.get('encounter_visit_type').setValue(Item['encounter_type']);
        }else{
          this.chargeForm.get('encounter_visit_type').setValue(null);
        }
        this.getLevelOfCarePOSCode();
      }else{
        this.encounterBillAlreadyCreatedMsg = response.msg;
        this.modalService.open(this.encounterBillExistPopupRef);
        this.form.encounter_id.setValue('');
        this.serial_number='';
      }
    },err=>{
      this.toasterService.error(err.message);
    })
  }

  onChangeAppointment(event) {
    if (event) {
      var appointment = this.appointmentsList.filter(p => p.id == event);
      if (appointment && appointment.length > 0) {
        appointment = appointment[0];
        this.form.appointment_date.setValue(appointment['appointment_date'], true);
        this.CPTControlsArr.controls.forEach(element => {
          element.get("dos_end").setValue(this.shareData.convertDate(appointment['appointment_date'], true));
          element.get("dos_start").setValue(this.shareData.convertDate(appointment['appointment_date'], true));
          element.get("dos").setValue(this.shareData.convertDate(appointment['appointment_date'], true));
        });

        this.form.dos_date.setValue(this.shareData.convertDate(appointment['appointment_date'], true));
        this.form.dos_date_end.setValue(this.shareData.convertDate(appointment['appointment_date'], true));
      }

    }
    else {
      // set current Date.
      this.setCurrentDate();
    }
  }

  onAppointmentDateSelect(event) {
    if (this.form.appointment_date.value) {
      var date_ = this.shareData.convertDate(this.form.appointment_date.value, true);
      this.form.dos_date.setValue(date_);
      this.form.dos_date_end.setValue(date_);
      this.CPTControlsArr.controls.forEach(element => {
        element.get("dos_end").setValue(date_);
        element.get("dos_start").setValue(date_);
        element.get("dos").setValue(date_);
      });
    }
    else {
      this.setCurrentDate();
    }
    this.checkCptIcdEffectivateDatesOnDateSelect();
  }
  setCurrentDate() {
    //this.form.appointment_date.setValue(this.getCurrentDateTimeString());
    this.form.dos_date.setValue(this.getToday());
    this.form.dos_date_end.setValue(this.getToday());
    this.CPTControlsArr.controls.forEach(element => {
      element.get("dos_end") ? element.get("dos_end").setValue(this.getToday()) : null;
      element.get("dos_start") ? element.get("dos_start").setValue(this.getToday()) : null;
      element.get("dos") ? element.get("dos").setValue(this.getToday()) : null;
    });
  }

  getClinicalData(Item) {
    
    if (Item) {
      var paramObj = {
        params: {
          id: Item.encounter,
          pid: this.form.pid.value,
          encounter: Item.encounter,
        }
      }

      this.shareData.showHideLoader('show');
      this.billingService.getNote(paramObj).
      pipe(mergeMap((note) => {
              return this.billingService.getProcedures(paramObj).pipe(map(procedures => {
                  return { note: note, procedures: procedures }
              }));
          }),
      ).subscribe((res) =>{
        
        this.shareData.showHideLoader('hide');
 
        var Icds = [];
        var procedures = [];

        if(res.note['response']['data']['clinical_data'])
        {
          Icds = res.note['response']['data']['clinical_data'].health_conditions ? res.note['response']['data']['clinical_data'].health_conditions : [];
          this.fillEncounterICD(Icds);
          
        }
        if(res.procedures['response']['data'].length>0)
        {
          res.procedures['response']['data'].forEach(element => {
            if(element.procedure_items.length>0)
             {
                element.procedure_items.forEach(procedure => {
                  procedures.push(procedure);
                });
             }
          });
          this.fillEncounterProcedures(procedures)
        }
      });
    }
    else
    {
      if(!this.chargeID){
        // reset ICDs
        for (let index = 0; index < this.diagnosisArr.controls.length; index++) {
          if(index > 0)
              this.diagnosisArr.removeAt(index);
        }
        
        this.diagnosisArr.controls.forEach(element => {
          element["controls"].forEach(ct => {
            ct.setValue({});
          }); 
        });

        // reset Procedures
        this.clearCPTFields();
        this.reSetCPTFields(0,true);
      }
    }
  }

  fillEncounterICD(icds) {
    for (let index = 0; index < icds.length; index++) {
      //const element = icds[index];
      icds[index]["index"] = index;
      icds[index]["pointer"] = index;
      icds[index]["id"] = icds[index]["icd10_id"];
    }
    if (this.isInstitutionalCharge) {
      this.patchInstitutionalCodesArray({ icd_10_codes: icds });
    } else {
      this.patchCodesArray({ icd_10_codes: icds });
    }

  }

  fillEncounterProcedures(procedures) {
    
    var chargeProcedureArr: Array<ChargeProcedure> = [];

    procedures.forEach(cpt => {

      var dos = this.shareData.convertDate(this.form.encounter_date.value, true);
      var description = cpt.cpt_code ? cpt.cpt_code + '-' + cpt.cpt_desc_short : '';
      var cptObj = new ChargeProcedure("", "", "", cpt.cpt_code,
        description, //Code + Descripton created
        null, null, dos, dos, "0", "", "",
        cpt.procedure_instructions, cpt.modifier ? cpt.modifier.split(',') : [], "", "", "", "", null,
        true, null,"", "UN", "1", cpt.unit
      );

      delete cptObj.cpt_code_obj;
      delete cptObj.modifiersStr;
      chargeProcedureArr.push(cptObj);

    });

    this.clearCPTFields();

    if (chargeProcedureArr.length > 0) {
      if (this.isDental) {
        this.charge_dental_procedure.createCPTFields(chargeProcedureArr.length);
      }
      else {
        this.charge_procedure.createCPTFields(chargeProcedureArr.length);
      }
      this.form.ChargeProcedure.setValue(chargeProcedureArr);
    }
    else
      this.reSetCPTFields(0, true);

  }

  setEncounterDates(Item) {
    if (Item) {
      var reason = this.visitReasonList.find(p => typeof p.key === 'string' ? p.key.toLowerCase() === Item.reason.toLowerCase() : p.key === Item.reason);
      this.form.encounter_date.patchValue(Item.date);

      if (Item.appointment_date) {
        this.CPTControlsArr.controls.forEach(element => {
          element.get("dos_end").setValue(this.shareData.convertDate(Item.appointment_date, true));
          element.get("dos_start").setValue(this.shareData.convertDate(Item.appointment_date, true));
        });
      }
      if (reason)
        this.form.visit_reason.patchValue(reason.key);
        
      this.form.appointment_date.patchValue(Item.appointment_date);
      this.form.appointment_id.patchValue(Item.appointment_id);
    }
    else {
      this.form.appointment_date.patchValue('');
      this.form.appointment_id.patchValue('');
    }
  }
  // to set Billing provider is individual or group
  getProviderGroup(type = "billing",isCreateChargefromESuperbillsApprovedTab=false) {
    var insurance = this.form.insurance_name.value
      && this.form.insurance_name.value.length > 0
      && this.form.responsible_party.value
      ? this.form.insurance_name.value.filter(p => p.type == this.form.responsible_party.value)
      : [];

    if (this.form.location_id.value && this.form.location_id.value.id
      && insurance.length > 0
      && ((type == "billing" && this.form.billing_provider_id.value) ||
        (type == "payto" && this.misc_form.payto_provider.value))
    ) {
      if(!((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && this.form.responsible_party.value && this.form.responsible_party.value.toLowerCase() != 'p')){
      var paramObj = {
        params: {
          location_id: this.form.location_id.value.id,
          plan_id: insurance[0].plan_id,
          provider_id: type == "billing" ? this.form.billing_provider_id.value : this.misc_form.payto_provider.value,
          provider_group_type: type,
          pid : this.form.pid.value,
          dos_date : this.form.dos_date.value?this.shareData.convertDate(this.form.dos_date.value) : null,
          billing_charge_id : this.chargeID ? this.chargeID : '',
        }
      }
      this.settingService.getProviderGroup(paramObj).subscribe(res => {
        var response = res['response'];
        if (response.code == 0) {
          if (type == "payto")
            this.misc_form.is_pay_to_provider_individual.setValue(response.data ? "0" : "1");
          else
            this.form.is_billing_provider_individual.setValue(response.data ? "0" : "1");
          this.setValidationForIndividualOrGroup(type, response.data ? "0" : "1");
          if (type == 'billing') {
            if (response.data) {
              let specialtyObj = {
                specialty_id: response.data['specialty_id'] ? response.data['specialty_id'] : '',
                specialty_name: response.data['specialty_name'] ? response.data['specialty_name'] : '',
              }
              this.setBillingProviderSpecialty(specialtyObj, 'group');
              this.billing_provider_name = response.data['name'] ? response.data['name'] : '';
              this.billing_provider_npi = response.data['npi'] ? response.data['npi'] : '';
              this.billing_provider_tax_id = response.data['tax_id'] ? response.data['tax_id'] : '';
              this.billing_provider_group_id = response.data['id'] ? response.data['id'] : '';
              if(this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE){
                this.form.is_billing_provider_individual.setErrors(null); 
              }
            } else {
              this.setBillingProviderSpecialty(null, 'group');
              if(this.billing_claimsList.length==0){
                this.billing_provider_name = '';
                this.billing_provider_npi = '';
                this.billing_provider_tax_id = '';
                this.billing_provider_group_id = '';
              }
              this.onChangingBillingProviderCategory();
            }
          }
        
          if(isCreateChargefromESuperbillsApprovedTab){
            this.saveChargeWraper();
          }

        } else if (response.code == 1) {
          this.setValidationForIndividualOrGroup(type, "1");
          this.toasterService.info(response.msg);

        } else if (response.code == -1) {
          this.setValidationForIndividualOrGroup(type, "1");
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.setValidationForIndividualOrGroup(type, "1");
        this.toasterService.error(err.message);
      });
      }else if(((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && this.form.responsible_party.value && this.form.responsible_party.value.toLowerCase() != 'p')){
        let specialtyObj = {
          specialty_id:this.savedBillingProviderSpID?this.savedBillingProviderSpID : '',
          specialty_name: this.savedBillingProviderSpTitle ? this.savedBillingProviderSpTitle : '',
        }
        this.setBillingProviderSpecialty(specialtyObj, 'group');
     }
    }
  }

  setValidationForIndividualOrGroup(type = "billing", value = null) {

    if (value) {

      var pattern = value == '0' ? '(0|1)' : '(1)';
      if (type == "payto") {

        this.misc_form.is_pay_to_provider_individual['custom_message'] = "Provider is not associated to any group.";
        this.misc_form.is_pay_to_provider_individual.setValidators(Validators.pattern(pattern));
        this.misc_form.is_pay_to_provider_individual.setErrors({ pattern: true });
        this.misc_form.is_pay_to_provider_individual.updateValueAndValidity({ emitEvent: false });

      }
      else {
        this.form.is_billing_provider_individual['custom_message'] = "Provider is not associated to any group.";
        this.form.is_billing_provider_individual.setValidators(Validators.pattern(pattern));
        this.form.is_billing_provider_individual.setErrors({ pattern: true });
        this.form.is_billing_provider_individual.updateValueAndValidity({ emitEvent: false });
      }
    }
    else {

      if (type == "payto")
        this.misc_form.is_pay_to_provider_individual.clearValidators();
      else
        this.form.is_billing_provider_individual.clearValidators();

    }

  }

  onLocationChange(obj,use_pos_id = false,is_set_pos=true,rendering_provider_id=null,is_set_only_clia=false,isManualChange : boolean = false){
    var id = obj.id?obj.id : obj;
    let self = this;
    this.hospital_location_pos = null;
    if(this.isDental)
        this.charge_dental_procedure.getCptFeeScheduleList(isManualChange); // To update FS list in CPT Charge List
    else
        this.charge_procedure.getCptFeeScheduleList(isManualChange).then(()=>{
        if(isManualChange){
            this.charge_procedure.callPpsGcodes(this.pps_rate);     
        }
      }) // To update FS list in CPT Charge List

    
    if(!is_set_only_clia){
      this.getProviderGroup('billing');
      this.getProviderGroup('payto');
    }
    this.setPlaceOfServiceCode(null,'on-location-change',is_set_pos);
    

    if(id!='' && id!='0'){

      if(!is_set_only_clia){
        this.getDefaultBillingProvider(id,rendering_provider_id);
      }
      var paramObj = {params : {id : id}}
      this.settingService.getLocationByID(paramObj).subscribe(res=>{
        var response = res['response'];
        if (response.code == 0) {
          var data = response.data['Location'];
          let pos_code = "";
          if(data['pos_code_option_id']){
            pos_code = data['pos_code_option_id'];
            use_pos_id = false;
          }else{
            pos_code = data['pos_code'];
          }
          this.setPlaceOfServiceCode(pos_code,'on-location-change-api-response',is_set_pos,use_pos_id);
          this.form.clia_no.setValue(data.clia);
          if(this.isInstitutionalCharge && !is_set_only_clia) {
            this.form.bill_type.setValue(data.bill_type);
          }
          
          //For Hospital Locations give priority to Hospital POS Code.
          this.setPlaceOfServiceCode(pos_code,'on-hospital-location-change',null,use_pos_id,id);
          this.checkProfToInstChargePayerAlertError();
        } else if (response.code == 1) {
          this.toasterService.info(response.msg);

        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.toasterService.error(err.message);

      });

    } else {
      this.form.clia_no.setValue('');
      this.POSChange(null);
    }
  }
 
  //This id will only be used for insurance popup to select the responsible insurance from list in popup
  selectedInsuranceID = '';
  pps_rate = '';
  planAdjustBalance:boolean=false;
  selectedInsuranceObject=[];
  isSelfPaySelectedOnce:boolean=false;
  onChangeInsuranceRelationship(responsible,isManualChange : boolean = false){
    this.selectedInsuranceID = '';
    this.pps_rate = '';
    this.planAdjustBalance=false;
    this.selectedInsuranceObject=[];
    //To Update FS List in CPT Charge List

     


    if (this.form.id.value && this.is_editOnLoad) {
      this.is_editOnLoad = false;
    }
    else {
      this.getProviderGroup('billing');
      this.getProviderGroup('payto');
    }

    // console.log('Responsible Insurnace:',this.form.insurance_name.value);
    var selectedValues = this.form.insurance_name.value;
    let itemFound: boolean = false;
    for (let i in selectedValues) {
      if (selectedValues[i].type == responsible) {
         this.selectedInsuranceObject.push(selectedValues[i]);
        if (this.form.is_paid.value != true && this.form.id.value == '' && !this.bill_ID && !this.appointmentID) {
          // if(selectedValues[i]['copay'] || selectedValues[i]['copay']==""){
          if (responsible != "PA") { //Self Patient 
            if (selectedValues[i].copay == "") {
              selectedValues[i].copay = null;
            }
            this.form.copay_type.setValue(selectedValues[i].copay);
            this.form.copay.setValue(selectedValues[i].copay_amount);
            if (selectedValues[i].copay_values) {
              let copay_value = JSON.parse(selectedValues[i].copay_values);
              if (copay_value) {
                if (!copay_value['Emergency_Room']) {
                  copay_value['Emergency_Room'] = 0;
                }
                if (!copay_value['Other']) {
                  copay_value['Other'] = 0;
                }
                if (!copay_value['Primary_Care']) {
                  copay_value['Primary_Care'] = 0;
                }
                if (!copay_value['Procedure']) {
                  copay_value['Procedure'] = 0;
                }
                if (!copay_value['Specialist']) {
                  copay_value['Specialist'] = 0;
                }
                if (!copay_value['Urgent_Care']) {
                  copay_value['Urgent_Care'] = 0;
                }
              }
              this.form.copay_values.setValue(copay_value);

            }
            // else{
            //   if(this.form.copay_values){
            //     this.form.copay_values.setValue(null);
            //   }
            // }
          } else {
            this.form.copay_type.setValue(null);
            this.form.copay.setValue('');
            this.form.copay_values.reset();
          }
          // }
        }
        itemFound = true;
        this.selectedInsuranceID = selectedValues[i].id;
        if(responsible=='P' && selectedValues[i].type =='P'){
          this.pps_rate = selectedValues[i].pps_rates;
        }
        if(!this.chargeID){
          this.setPlaceOfServiceCode(null,'on-insurance-relation-change')
          this.planAdjustBalance=selectedValues[i].adjust_balance;
          if(!this.isDental){
              this.charge_procedure.updateProcedureAdjustBalanceCheck(this.planAdjustBalance);
          }
        }

        break;
      }

    }
    if (itemFound == false) {
      if (this.form.is_paid.value != true && this.currCopayPayment && !this.currCopayPayment['omni_paid']) {
        this.form.copay_type.setValue(null);
        this.form.copay.setValue('');
        this.form.copay_values.reset();
      }
    }
    this.checkProfToInstChargePayerAlertError();
    if(this.componentName == 'charge' || (this.componentName == "eSuperBill" && (this.current_practice_id != '102' && this.current_practice_id != '204' && this.current_practice_id != '449'))){
      if (responsible != "PA") {
        let isValidPlanOrder = this.arePreviousPrioritiesPresent();
        if(isValidPlanOrder && !isValidPlanOrder['isValid']){
          /*** Previous Insurance Must Exist in
               Responsible dropdown **/
          this.form.responsible_party.setValidators([Validators.required, Validators.pattern('primary-insurance')]);
          this.form.responsible_party.setErrors({ pattern: true, required: true});
          this.form.responsible_party['custom_message'] = `${isValidPlanOrder['title']} Insurance must exist.`
          this.form.responsible_party.updateValueAndValidity();
        }else{
          this.form.responsible_party.clearValidators();
          this.form.responsible_party.setValidators([Validators.required]);
          this.form.responsible_party.setErrors({ required: true });
          this.form.responsible_party.updateValueAndValidity();
        }
        // var primaryInsuranceFound: boolean = false;
        // for (let index in this.insuranceRelationList) {
        //   console.log(this.insuranceRelationList[index]);
        //   if (this.insuranceRelationList[index].option_id == 'P') {
        //     primaryInsuranceFound = true;
        //     break;
        //   }
        // }
      

    } else {
      this.form.responsible_party.clearValidators();
      this.form.responsible_party.setValidators([Validators.required]);
      this.form.responsible_party.setErrors({ required: true });
      this.form.responsible_party.updateValueAndValidity();
    }
  }
    if(this.componentName=='charge' && isManualChange){
       if(responsible=='PA'){
        this.form.claim_status.setValue("1");
        if(this.isDental){
          this.charge_dental_procedure.updateChargeProcedureSelfPayCheck(true);
        }else{
          this.charge_procedure.updateChargeProcedureSelfPayCheck(true);
        }
    }else{
       if(this.isDental){
          this.charge_dental_procedure.updateChargeProcedureSelfPayCheck(false);
       }else{
          this.charge_procedure.updateChargeProcedureSelfPayCheck(false);
       }
       if(!this.chargeID){
        this.form.claim_status.setValue("6");
       }else{
        this.form.claim_status.setValue(this.claimStatusOptionID);
        // let insurance_plan_claim_status = this.insurancePlanBasedClaimStatus();
        // if(insurance_plan_claim_status){
        //   this.form.claim_status.setValue(insurance_plan_claim_status);
        // }else{
        //   this.form.claim_status.setValue(this.claimStatusOptionID);
        // }
       }
    }
   }

   if(isManualChange){
    this.charge_procedure.insuranceChangeEffect();     
   }
    if(this.isDental)
      this.charge_dental_procedure.getCptFeeScheduleList(isManualChange);
    else
      this.charge_procedure.getCptFeeScheduleList(isManualChange).then(()=>{
      if(isManualChange){
          this.charge_procedure.callPpsGcodes(this.pps_rate);     
      }
    }) // To update FS list in CPT Charge List
    let sortedArray=this.sortArrayByType(this.form.insurance_name.value);
    this.form.insurance_name.setValue(sortedArray);
    if(this.current_practice_id=='720' && environment.name == 'production'){
      this.excellencePracticeSupervisingProviderCheck();
    }
  }
  /****************************************************************************
                      Procedure Search Functionality

  /****************************************************************************/

  /************************************************************************************************** */

  diagnosisSelected(diagnosis,fg) {
    if (this.isInstitutionalCharge) {
        console.log('Selected Diagnosis:', diagnosis);
        this.chargeForm.get('institutional_diagnosis').get(fg).get('institutionalCode').setValue(diagnosis);
        this.chargeForm.get('institutional_diagnosis').updateValueAndValidity();
  
        let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
        let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
        let validatorsArr = [];
        let dateValidator = effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'));
        if(fg == 'principal'){
          validatorsArr.push(Validators.required);
          validatorsArr.push(dateValidator);
          validatorsArr.push(checkPrimaryICDCodeValidity(this.nonPrimaryICDList));
        }
        if(fg == 'admitting'){
          if(this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE){
            validatorsArr.push(dateValidator);
          }else{
            validatorsArr.push(Validators.required);
            validatorsArr.push(dateValidator);
          }
        }
        if(fg.includes('external_injury_cause')){
          validatorsArr.push(dateValidator);
          validatorsArr.push(externalCauseOfInjuryDiagnosisValidation());
        }
        if(fg != 'principal' && fg != 'admitting' && !fg.includes('external_injury_cause')){
          validatorsArr.push(dateValidator);
        }
        this.chargeForm.get('institutional_diagnosis').get(fg).get('institutionalCode').setValidators(validatorsArr);
        this.chargeForm.get('institutional_diagnosis').get(fg).get('institutionalCode').updateValueAndValidity({emitEvent:false});

        
    }else if(this.diagnosisListViewEnabled && diagnosis){
        this.addListViewDiagnosisCode(diagnosis);
    }
    
  }
  selectedInsurance(result){
    let insuranceList : any = '';
    let isManualChange : boolean = (result && result['isManualChange'])? result['isManualChange'] : false;
    if(result && result.data){
      insuranceList = result.data;
    }
    console.log('Selected Insurance:',insuranceList);
    // console.log('Claim Insurance:',this.claimInsuranceList);
    if (insuranceList) {
      if (insuranceList.length == 0) {
        this.form.responsible_party.setValue('');
        if(this.componentName=='charge' && isManualChange){
          if(!this.chargeID){
            this.form.claim_status.setValue("6");
          }else{
            this.form.claim_status.setValue(this.claimStatusOptionID);
          }
          if(this.isDental){
            this.charge_dental_procedure.updateChargeProcedureSelfPayCheck(false);
          }else{
            this.charge_procedure.updateChargeProcedureSelfPayCheck(false);
          }
         }
        this.selectedInsuranceObject=[];
      } else {
        /**************************************
         To patch the responsible value in edit case 
        but if that insurnce is removed then
        the value must be removed from responsible 
        dropdown too.
        *************************************/
        var patchedResInsurance: boolean = false;
        if (this.form.responsible_party.value) {
          var resValue = this.form.responsible_party.value
          for (let i = 0; i < insuranceList.length; i++) {
            if (insuranceList[i].type == resValue) {
              patchedResInsurance = true;
              break;

            }

          }
          if (patchedResInsurance == false) {
            this.form.responsible_party.setValue('');
          }
        }
      }
      /*****************************************/
      let relation: Array<any> = [];
      this.insuranceRelationList = [];
      for (let index in insuranceList) {
        if (relation[insuranceList[index].type]) {
          continue;
        } else {
          for (let i in this.claimInsuranceList) {
            if (this.claimInsuranceList[i].option_id == insuranceList[index].type) {
              this.addInsurancePriorityOrder(this.claimInsuranceList[i]);
              relation[insuranceList[index].type] = this.claimInsuranceList[i];

              break;
            }
          }
        }
      }
      for (let i in relation) {
        this.insuranceRelationList.push(relation[i]);

      }
      this.sortInsuranceRelationByPriorityOrder();
      // Ist relation will be selected By Default 
      if (this.insuranceRelationList.length > 0) {
        let next_responsible_plan = this.getNextResponsiblePlan();
        if (this.form.responsible_party.value == "") {
          if(next_responsible_plan && next_responsible_plan['type']){
            this.form.responsible_party.setValue(next_responsible_plan['type']);
          }else{
            this.form.responsible_party.setValue(this.insuranceRelationList[0].option_id);
          }
          this.onChangeInsuranceRelationship(this.insuranceRelationList[0].option_id,isManualChange);
        }else{
          if(next_responsible_plan && next_responsible_plan['type']){
            this.form.responsible_party.setValue(next_responsible_plan['type']);
          }
          this.onChangeInsuranceRelationship(this.form.responsible_party.value,isManualChange);
        }


      }

    } else {
      console.log(this.currCopayPayment);
      this.form.responsible_party.setValue('');
      if(this.componentName=='charge' && isManualChange){
        if(!this.chargeID){
          this.form.claim_status.setValue("6");
        }else{
          this.form.claim_status.setValue(this.claimStatusOptionID);
        }
        if(this.isDental){
          this.charge_dental_procedure.updateChargeProcedureSelfPayCheck(false);
        }else{
          this.charge_procedure.updateChargeProcedureSelfPayCheck(false);
        }
       }
      this.selectedInsuranceObject=[];
      if (this.form.id.value == '' && this.currCopayPayment && !this.currCopayPayment['omni_paid']) {
        this.form.copay.setValue('');
        this.form.copay_type.setValue(null);
        this.form.copay.enable();
        this.form.copay_type.enable();
      }

    }
  }
  addInsurancePriorityOrder(insurance) {
    if (insurance.option_id == "PA") {
      insurance['priority_order'] = 0;
    } else if (insurance.option_id == "P") {
      insurance['priority_order'] = 1;

    } else if (insurance.option_id == "S") {
      insurance['priority_order'] = 2;

    } else if (insurance.option_id == "T") {
      insurance['priority_order'] = 3;

    } else if (insurance.option_id == "A") {
      insurance['priority_order'] = 4;

    } else if (insurance.option_id == "B") {
      insurance['priority_order'] = 5;

    } else if (insurance.option_id == "C") {
      insurance['priority_order'] = 6;

    } else if (insurance.option_id == "D") {
      insurance['priority_order'] = 7;

    } else if (insurance.option_id == "E") {
      insurance['priority_order'] = 8;

    } else if (insurance.option_id == "F") {
      insurance['priority_order'] = 9;

    } else if (insurance.option_id == "G") {
      insurance['priority_order'] = 10;

    } else if (insurance.option_id == "H") {
      insurance['priority_order'] = 11;
    }else if (insurance.option_id == "U") {
      insurance['priority_order'] = 12;
    }
  }
  sortInsuranceRelationByPriorityOrder() {
    var path = ['priority_order'];
    var order = 1;
    this.insuranceRelationList = this.insuranceRelationList.sort((a, b) => {
      // We go for each property followed by path
      path.forEach(property => {
        a = a[property];
        b = b[property];
      })

      // Order * (-1): We change our order
      return a > b ? order : order * (- 1);
    })

  }
  /***********************************************************
         Advance Payment Popup Functionality
  /***********************************************************/
  currAdvancePayment: any = {
    id: "",
    ledger_account_id: "",
    amount_paid_credit: "0",
    amount_paid_debit: "",
    amount: "",
    balance: "0",
    bank: "",
    // billing_charge_id: "",
    card_expiry_date: null,
    card_number: "",
    card_type_id: "",
    // charge_id: "0",
    check_date: null,
    check_number: "",
    comments: "",
    expiry_date: "",
    is_active: "true",
    paid: false,
    paid_payments: "0",
    parent_id: "",
    patient_name: "",
    patient_payments: [],
    payment_date: this.getToday(),
    payment_type_id: "1",
    pid: "",
  }

  getNewAdvanceObj() {
    return {
      id: "",
      amount_paid_credit: "0",
      amount_paid_debit: "",
      pid: "",
      bank: "",
      ledger_account_id: "",
      amount: "",
      balance: "0",
      billing_charge_id: "",
      card_expiry_date: null,
      card_number: "",
      card_type_id: "",
      charge_id: "",
      check_date: null,
      check_number: "",
      comments: "",
      expiry_date: "",
      is_active: "true",
      paid: false,
      paid_payments: "0",
      parent_id: "",
      patient_name: "",
      patient_payments: [],
      payment_date: this.getToday(),
      payment_type_id: "1",
      omni_paid: false,
      copay_and_advance_id: '',
      is_default: true,
      is_paid: false,
    }
  }

  openAdvancePaymentPopup(popupRef) {
    if (this.form.patient_name.value) {
      this.showPatientErrorForAdvancePopup = false;

      //if(this.form.advance.value){
        this.advancePaymentPopupSettings['popup_type'] = "";
        this.advancePaymentPopupSettings.payment = {};
        Object.assign(this.advancePaymentPopupSettings.payment,this.currAdvancePayment);
        this.advancePaymentPopupSettings.payment.amount_paid_debit = this.form.advance.value;
        this.advancePaymentPopupSettings.payment.amount = this.form.advance.value;
        if(!this.advancePaymentPopupSettings.payment.is_paid){
          // this.advancePaymentPopupSettings.payment.balance = '0';
        }

      // if(this.currAdvancePayment.paid==false){
      //   this.currAdvancePayment.balance = '0';

        // }
        this.advancePaymentPopupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
      // }else{
      //   this.chargeForm.get('advance').setValidators([Validators.required]);
      //   this.chargeForm.get('advance').setErrors({required:true});
      //   this.chargeForm.get('advance').updateValueAndValidity();
      // }
    } else {
      this.showPatientErrorForAdvancePopup = true;

    }
  }
  advancePaymentAdded(obj) {
    console.log('Advance Payment Added:', obj);
    if (obj['omni_paid']) {
      this.form.advance.disable();
      if (this.currAdvancePayment['id'] == obj['id']) {
        this.getPaymentLogData = true;
      }
    }
    this.currAdvancePayment = obj;
    if (this.currAdvancePayment.payment_date) {

      var date: any = this.currAdvancePayment.payment_date;
      date = this.dateParser.parse(date);
      this.currAdvancePayment.payment_date = date;
    }
    this.form.advance.setValue(this.currAdvancePayment.amount_paid_debit);


  }
  getPaymentLogData: boolean = false;
  transactionReverted(evt) {
    if (evt && evt['updated_object']) {
      this.getPaymentLogData = false; //Initialize the variable again so when next time online payment paid we can trigger this change to get payment log.
      let updatedObj = Object.assign({}, evt['updated_object']);
      // if(this.componentName=='eSuperBill'){
      //   this.form.advance.setValue(evt['updated_object']['amount']);
      // }else if(this.componentName=='charge'){
      this.form.advance.setValue(evt['updated_object']['balance']);
      if (evt['updated_object']['balance'] == 0) {
        updatedObj = Object.assign({}, this.getNewAdvanceObj());
        updatedObj['billing_charge_id'] = evt['updated_object']['billing_charge_id'] ? evt['updated_object']['billing_charge_id'] : '';
        updatedObj['charge_id'] = evt['updated_object']['charge_id'] ? evt['updated_object']['charge_id'] : '';
        updatedObj['pid'] = evt['updated_object']['pid'];
        updatedObj['patient_id'] = evt['updated_object']['pid'];
        updatedObj['patient_name'] = evt['updated_object']['patient_name'];
      }
      updatedObj['amount_paid_debit'] = evt['updated_object']['amount_paid_debit'];
      // }
      if (!evt['updated_object']['omni_paid']) {
        this.form.advance.enable();
      }
      this.currAdvancePayment= updatedObj;
      this.advancePaymentPopupSettings['payment'] = updatedObj;
    }
  }
  showAdvancePaymentStatus(){
    if(this.currAdvancePayment && this.currAdvancePayment['omni_paid']){
      return "Omni Paid";
    }
    return false;
  }
  /*************************************************************/

  closeCharge(isCalledAfterSaveCharge = false,closeAfterSave = true) {
    if (this.view == 'popup' && closeAfterSave) {
      this.popupSettings.modal.close();
      return;
    }

    this.listSettingFlag = true;
    var data = this.chargeOpenFrom == 'clean-claims' ? this.shareData.getLocalData('clean-list-setting') : this.shareData.getLocalData('charge-list-setting');
    let listSetting = data ? data : {};

    if (this.isFromPatientModule) // When Charge/eSuperBill Open from Patient Module.
    {
      if (this.componentName == 'eSuperBill' && closeAfterSave) {
        listSetting['id'] = this.chargeID;
        this.router.navigate(['/patient/' + this.form.pid.value + '/billing/esuperbills']);
      }
      else if (this.bill_ID && closeAfterSave) {
        listSetting['id'] = this.bill_ID
        this.router.navigate(['/patient/' + this.form.pid.value + '/billing/esuperbills']);
      }
      else if ((this.institutionalChargeId && !isCalledAfterSaveCharge) || (this.professionalChargeId && !isCalledAfterSaveCharge)) {
        listSetting['id'] = this.institutionalChargeId ? this.institutionalChargeId : this.professionalChargeId;
        this._location.back();
      }
      else if (this.router.url.indexOf('uncharged-appointment') >-1 && closeAfterSave) {
        this.router.navigate(['/patient/' + this.form.pid.value + '/billing/uncharged-appointments']);
      }
      else {
        if(closeAfterSave) {
          listSetting['id'] = this.chargeID;
          if(this.chargeOpenFrom == 'patient-batches-claims-search'){
            this.router.navigate(['/patient/' + this.form.pid.value + '/batch/claims-search']);
          }else{
            this.router.navigate(['/patient/' + this.form.pid.value + '/billing/charges']);
          }
        }
      }
    }
    else if ((this.institutionalChargeId && !isCalledAfterSaveCharge) || (this.professionalChargeId && !isCalledAfterSaveCharge)) {
      listSetting['id'] = this.institutionalChargeId ? this.institutionalChargeId : this.professionalChargeId;
      this._location.back();
    }
    else if (this.chargeOpenFrom == 'clean-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      if (this.isDental)
        this.router.navigate(['/billing/electronic-claims/dental/clean']);
      else
        this.router.navigate(['/billing/electronic-claims/professional/clean']);
    }


    else if(this.chargeOpenFrom == 'incomplete-claims-institutional' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/electronic-claims/institutional/incomplete']);
    }
    else if(this.chargeOpenFrom == 'clean-claims-institutional' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/electronic-claims/institutional/clean']);
    }



    else if(this.chargeOpenFrom == 'paper-clean-claims' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      if (this.isDental)
        this.router.navigate(['/billing/paper-claims/dental']);
      else
        this.router.navigate(['/billing/paper-claims/professional']);
    }
    else if(this.chargeOpenFrom == 'paper-clean-claims-institutional' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/paper-claims/institutional']);
    }
    else if (this.chargeOpenFrom == 'rejected-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/rejected-claims']);
    }
    else if (this.chargeOpenFrom == 'claims-search' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/batch/claims-search']);
    }
    else if (this.chargeOpenFrom == 'rebill-required-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/rebill-required-claims']);
    }
    else if (this.chargeOpenFrom == 'rebill-professional-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/rebill-required-claims/professional']);
    }
    else if (this.chargeOpenFrom == 'rebill-institutional-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/rebill-required-claims/institutional']);
    }
    else if (this.chargeOpenFrom == 'rebill-dental-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/rebill-required-claims/dental']);
    }
    else if (this.chargeOpenFrom == 'payment-overdue-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/payment-overdue-claims']);
    } else if (this.chargeOpenFrom == 'missing-responses-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/missing-responses-claims']);
    }
    else if (this.chargeOpenFrom == 'missing-dental-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/missing-responses-claims/dental']);
    }
    else if (this.chargeOpenFrom == 'missing-institutional-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/missing-responses-claims/institutional']);
    }
    else if (this.chargeOpenFrom == 'missing-professional-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/missing-responses-claims/professional']);
    } else if (this.chargeOpenFrom == 'accepted-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/accepted-claims']);
    }else if (this.chargeOpenFrom == 'hold-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/hold-claims']);
    }
    else if (this.chargeOpenFrom == 'overpayment-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/overpayment-claims']);
    }
    else if (this.componentName == "eSuperBill" && closeAfterSave) {
      listSetting['id'] = this.chargeID
      this.router.navigate(['/billing/esuperbills']);
    }
    else if ((this.isCreateChargeForm == true || this.chargeOpenFrom == 'uncharged-appointments') && closeAfterSave) {
      listSetting['id'] = this.appointmentID
      this.router.navigate(['billing/uncharged-appointments']);
    } else if (this.bill_ID && closeAfterSave) {
      listSetting['id'] = this.bill_ID
      this.router.navigate(['/billing/esuperbills']);
    }
    else if (this.chargeOpenFrom == 'incomplete-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      if (this.isDental)
        this.router.navigate(['/billing/electronic-claims/dental/incomplete']);
      else
         this.router.navigate(['/billing/electronic-claims/professional/incomplete']);
    }else if(this.chargeOpenFrom && this.chargeOpenFrom['screenName'] && this.chargeOpenFrom['screenName'] == 'submitted-batch-detail' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/submitted-batch-detail'], { queryParams: { id: this.chargeOpenFrom['screenID'],from : this.chargeOpenFrom['parentScreenName'] } });
    }else if (this.chargeOpenFrom == 'ccm-clean-claims' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/electronic-claims/ccm-claims/clean']);
    }
    else if(this.chargeOpenFrom == 'ccm-incomplete-claims' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/electronic-claims/ccm-claims/incomplete']);
    } else if(this.chargeOpenFrom == 'payment-batch' && closeAfterSave){
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/billing/edit-payment-batch'],{ queryParams: { id : this.record_id}});
    }
    else if (this.chargeOpenFrom == 'patients-insurance-coverage' && closeAfterSave) {
      listSetting['id'] = this.chargeID;
      this.router.navigate(['/batch/patients-insurance-coverage'],{queryParams : {component : 'patients-insurance-coverage'}});
    }
    else {
      // this.listSettingFlag = true;
      // var data = this.shareData.getLocalData('charge-list-setting');
      // let listSetting = data?data : {};
      // listSetting['id'] = this.chargeID
      // this.shareData.setLocalData('charge-list-setting',listSetting);
      if(closeAfterSave) {
        listSetting['id'] = this.chargeID
        this.router.navigate(['/billing/charges']);
      }
      
    }

    this.chargeOpenFrom == 'clean-claims' ? this.shareData.setLocalData('clean-list-setting', listSetting) : this.shareData.setLocalData('charge-list-setting', listSetting);
  }


  copayPaymentAdded($event) {
    console.log('Copay Payment Added::', $event);
    this.currCopayPayment = $event;
    if (this.componentName == 'eSuperBill') {
      this.form.copay.setValue(this.currCopayPayment.amount_paid_debit);
      // if($event['notEmitControlEvent']){
      //   this.form.copay.setValue(this.currCopayPayment.amount_paid_debit,{emitEvent : false});
      // }else{
      //   this.form.copay.setValue(this.currCopayPayment.amount_paid_debit);
      // }
    }

  }
  copayTransactionRevertedEvt(evt) {
    if (evt) {
      this.currCopayPayment['paid'] = evt['paid'];
      this.currCopayPayment['omni_paid'] = evt['omni_paid'];
    }
  }
  clearExtraValidators() {
    this.form.advance.clearValidators();
    this.form.copay.clearValidators();
    this.form.advance.updateValueAndValidity();
    this.form.copay.updateValueAndValidity();

    this.showPatientErrorForAdvancePopup = false;
    this.showPatientErrorForCopayPopup = false;

  }
  /*********************************************
    On Changing Location, Plan, Provider the 
    Fee Schedule List will be updated for ever
    CPT Charge
   *********************************************/

  clearCptFeeScheduleList() {
    for (let i = 0; i < this.CPTControlsArr.length; i++) {
      if (this.CPTControlsArr.at(i).get('id').value == '') {
        this.CPTControlsArr.at(i).get('charge_amount').setValue('0');
      }
      if (this.currentFeeScheduleList.length > 0) {
        this.currentFeeScheduleList[i] = [];
      }

    }
  }

  setupCharge() {

    // DOS not required for eSuperbill
    this.form.dos_date.setValidators([Validators.required]);
    this.form.dos_date.updateValueAndValidity();

    this.form.dos_date_end.setValidators([Validators.required]);
    this.form.dos_date_end.updateValueAndValidity();

    this.form.appointment_date.clearValidators();
    this.form.appointment_date.updateValueAndValidity();

    this.form.claim_status.setValidators([Validators.required]);
    this.form.claim_status.updateValueAndValidity();
  }

  //#endregion " Charges End's " 

  //#region " eSuperBill Start's "

  setupSuperBill(is_afterInit = false) {
    if (is_afterInit) {
      this.getENMCodesUtility();
      this.setControlsValidationForESuperBill();
    }
    else {
      // Properties
      this.type = "e_super_bill";
      this.status = "draft";
      this.IsShowPaid = true;
      this.IsShowCopayType = true;
      this.form.is_paid.setValue(false);
      if (!this.IsViewOnly) {
        this.form.is_paid.enable();
      }

      //Lookups
      
    }
  }


  setControlsValidationForESuperBill() {

    // Only required from Professional ESuperBill
    if (!this.isDental && this.componentName == 'eSuperBill') {
      this.form.encounter_date.setValidators([Validators.required]);
      this.form.encounter_date.updateValueAndValidity();
    }

    // Only required for Dental ESuperBilles
    if (this.isDental && this.componentName == 'eSuperBill') {
      var validators_arr = [];
      if (this.form.appointment_date.validator) {
        validators_arr.push(this.form.appointment_date.validator);
      }
      validators_arr.push(Validators.required);
      this.form.appointment_date.setValidators(validators_arr);
      this.form.appointment_date.updateValueAndValidity();
      this.is_appointment_date_required = true;
    }

    // DOS not required for eSuperbill
    this.form.dos_date.clearValidators();
    this.form.dos_date.updateValueAndValidity();

    this.form.dos_date_end.clearValidators();
    this.form.dos_date_end.updateValueAndValidity();

    // not required fields
    // this.form.billing_provider_name.clearValidators();
    // this.form.billing_provider_name.updateValueAndValidity();
    // this.form.responsible_party.clearValidators();
    // this.form.responsible_party.updateValueAndValidity();
    // this.form.insurance_name.clearValidators();
    // this.form.insurance_name.updateValueAndValidity();
    if (!this.form.encounter_date.value)
      this.form.encounter_date.patchValue(this.getCurrentDateTimeString());

  }
/************************************************************************
                            ENM CODES FUNCTIONALITY
 ***********************************************************************/
  setENMCode(id, cpt_code: any = "") {
    if (this.isDental)
      return false;

    console.log('enm code load....');
    this.selected_enmCode = this.enmList.filter(x => x.id == id).length > 0 ?
      this.enmList.filter(x => x.id == id)[0] : null;
    if (this.selected_enmCode) {
      this.selected_enmCode["subcodes_objects"].map(x => x["is_selected"] = "");

      // Mark Checked if Procedure Row have a selected ENM Code
      if (!cpt_code) {
        cpt_code = this.IsAlreadyAdded();
        cpt_code = cpt_code.length > 0 ? cpt_code : "";
      }
      if(typeof cpt_code == 'string'){
        if (cpt_code && this.selected_enmCode) {
          this.selected_enmCode["subcodes_objects"].map((item, i) => {
            if (item.CPT_CODE == cpt_code)
              this.selected_enmCode["subcodes_objects"][i]["is_selected"] = "1";
          });
        }
      }else if(isArray(cpt_code) && cpt_code.length>0){
        for(let c=0;c<cpt_code.length;c++){
          let cptCode = cpt_code[c]['cpt_code'];
          if (cptCode && this.selected_enmCode) {
            this.selected_enmCode["subcodes_objects"].map((item, i) => {
              if (item.CPT_CODE == cptCode)
                this.selected_enmCode["subcodes_objects"][i]["is_selected"] = "1";
            });
          }
        }
      }
     
    }
  }

  AddCPTCode(code) {
    // Add ENM as a CPT Code in Procedure Grid
    // Only One ENM at a time
    // ENM CPT Code should have is_selected = 1

    // Select, Unselect checkboxs.
    if (code["is_selected"] == "1") {
      // Control is Unchecked
      // Alert to remove enm
      this.enmCodePopup(code, "remove");
    }
    else {
      // Control is Checked

      //Find Already existed ENM.
      let alreadyAddedENMCodes = this.IsAlreadyAdded();
      if (alreadyAddedENMCodes.length > 0) {
        // Show User Alert, In case Yes replace enm with existing else do noting.
        this.enmCodePopup(code, "replace",alreadyAddedENMCodes);
      }
      else {

        this.setCheckBoxsState(code);

        // If their is Only Procedure Row and it is empty then place enm their.
        // else create new Procedure row and then place enm their.
        
        if (this.CPTControlsArr.controls.length == 1
          && this.CPTControlsArr.controls[0].get("cpt_code").value == "") {
          if (this.isDental)
            this.charge_dental_procedure.fillCPTRow(0, code);
          else
            this.charge_procedure.fillCPTRow(0, code,false);
        }
        else {
          let short_desc = code.CPT_DESC_SHORT? code.CPT_DESC_SHORT : '';
          if (this.isDental)
            this.charge_dental_procedure.addCPTControl(code.CPT_CODE, { id: code.CPT_CODE, name: code.CPT_CODE + " - " + code.CPT_DESC_SHORT }, '1', true,short_desc);
          else
            this.charge_procedure.addCPTControl(code.CPT_CODE, { id: code.CPT_CODE, name: code.CPT_CODE + " - " + code.CPT_DESC_SHORT }, '1', false,short_desc);
        }
      }
    }

  }

  addCPTControlWraper() {
    if (this.isDental)
      this.charge_dental_procedure.addCPTControl();
    else
      this.charge_procedure.addCPTControl();

  }

  IsAlreadyAdded() {
    const filteredElements = [];
    this.CPTControlsArr.controls.forEach((element, index) => {
      let isSelected = element.get("is_selected").value;
      let cpt_code = element.get("cpt_code").value;
      if (isSelected == "1" && this.selected_enmCode.subcodes.indexOf(cpt_code) > -1) {
        filteredElements.push({ cpt_code: cpt_code, index: index });
      }
    });
    return filteredElements;
  }



  setCheckBoxsState(code) {
    if (this.selected_enmCode && this.selected_enmCode["subcodes_objects"]) {
      this.selected_enmCode["subcodes_objects"].map((item, i) => {
        if (item.CPT_CODE == code.CPT_CODE)
          code["is_selected"] == "1" ? item["is_selected"] = "" : item["is_selected"] = "1";
        else
          item["is_selected"] = "";
      });
    }
  }

  enmCodePopup(code, action,alreadyAddedENMCodes=[]) {
    if (action == "remove"){
      this.enmPopUpMessage = "Are you sure you want to remove this ENM Code?";
    }else if(alreadyAddedENMCodes && alreadyAddedENMCodes.length>0){
      this.enmPopUpMessage = `${alreadyAddedENMCodes[0]['cpt_code']} is already selected from E&M Codes category range ${this.selected_enmCode.code_range} Are you sure you want to select ${code.CPT_CODE} from same E&M Codes category`;
    }else{
      this.enmPopUpMessage = "Are you sure you want to replace the previous selected ENM Code?";
    }

    this.modalService.open(this.enmCodePopupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false }).result.then(res => {
      if (res == 'yes') {
        this.setCheckBoxsState(code);
        let alreadyAddedCodes = this.IsAlreadyAdded();
        var index = alreadyAddedCodes.length>0?alreadyAddedCodes[0]['index'] : -1;
        if(index>=0){
          if (action == "remove") {
            // Remove Row
            if (this.isDental){
              let i = this.CPTControlsArr.controls.findIndex(element=>element.get('cpt_code').value==code.CPT_CODE)
              this.charge_dental_procedure.removeCPTControl(i);
            }else{
              this.charge_procedure.removeGcodes(code.CPT_CODE,true).then(()=>{
              let i = this.CPTControlsArr.controls.findIndex(element=>element.get('cpt_code').value==code.CPT_CODE)
                if (this.CPTControlsArr.controls.length == 1){
                  this.CPTControlsArr.controls[i].get('cpt_code').setValue('');
                  this.CPTControlsArr.controls[i].get('procedure_name').setValue('');
                  this.CPTControlsArr.controls[i].get('cpt_code_obj').setValue('');
                  this.CPTControlsArr.controls[i].get('is_selected').setValue('');
                }else{
                  this.charge_procedure.removeCPTControl(i);
                }
              })
            }

            //this.removeCPTControl(index);

            // If there is only One Row Add Empty Row Again.
            if (this.CPTControlsArr.controls.length == 0) {
              if (this.isDental)
                this.charge_dental_procedure.addCPTControl();
              else
                this.charge_procedure.addCPTControl();
            }
          }else if (action == "replace") {
            //Reset Row and fill with Data
            let cptObj = this.CPTControlsArr.at(index).value;
            if (this.isDental){
              this.charge_dental_procedure.fillCPTRow(index, code);
            }else{
              this.charge_procedure.removeGcodes(cptObj.cpt_code,true).then(()=>{
                let alreadyAddedCodes = this.IsAlreadyAdded();
                var i = alreadyAddedCodes.length>0?alreadyAddedCodes[0]['index'] : -1;
                this.charge_procedure.fillCPTRow(i, code);
              })
            }
          }
        }
      }else{
        this.selected_enmCode["subcodes_objects"].map((item, i) => {
          if (item.CPT_CODE == code.CPT_CODE) {
            var pre = code["is_selected"];
            code["is_selected"] == "1" ? item["is_selected"] = "" : item["is_selected"] = "1";
            setTimeout(function () {
              item["is_selected"] = pre;
            }, 100);
          }
        });
      }
    });
  }

  IsENMCode(code, index) {
    var isENM: boolean = false;
    for (var i = 0; i <= this.enmList.length - 1; i++) {
      this.enmList[i]["subcodes_objects"].map((item, j) => {
        if (item.CPT_CODE == code) {
          isENM = true;
          code = item;
          i = this.enmList.length;
        }
      });
    }

    if (isENM) {
      if (code["is_selected"] != "1")
        this.setCheckBoxsState(code);
      this.CPTControlsArr.controls[index].get('is_selected').setValue("1");
    }
    else {
      this.CPTControlsArr.controls[index].get('is_selected').setValue("");
    }

  }
  /********************************************************************/
  getEncounterUtility(pid) {

    var paramObj = {
      params: {
        //response: 'list',
        pid: pid
      }
    }
    this.billingService.getPatientEncounters(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.encounterList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getAppointmentsUtility(pid) {

    var paramObj = {
      params: {
        pid: pid,
        appointment_type_id: '2'
      }
    }
    this.billingService.getNonEsuperBillAppointments(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.appointmentsList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getVisitReasonUtility() {

    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.billingService.getVisitReasons(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.visitReasonList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getVisitTypeUtility() {

    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.billingService.getVisitType(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.visitTypeList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getENMCodesUtility() {

    if (this.isDental)
      return false;

    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.billingService.getENMCodes(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.enmList = response.data;
        // Rander ENM Code checkboxs
        if (this.enmList.length > 0
          && this.checked_enmCode
          && this.chargeForm.get('enm_category_id').value) {
          this.setENMCode(this.chargeForm.get('enm_category_id').value, this.checked_enmCode);
        }
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  //#endregion " eSuperBill End's " 

  /********************************************************
           SAVE INDIVIDUAL CHARGE PROCEDURE
   ********************************************************/
  //  saveChargeProcedure(index){
  //   this.rowSubmitted[index] = false;

  //   if(this.CPTControlsArr.at(index).valid){

  //     let cptCharge = Object.assign(this.CPTControlsArr.at(index).value,{});
  //     cptCharge['billing_charge_id']=cptCharge.charge_id;
  //     var modType = typeof cptCharge.modifiers;
  //       if(modType=='object'){
  //         cptCharge.modifiers = cptCharge.modifiers.toString();
  //       }
  //       cptCharge.dos_start = this.shareData.convertDate( cptCharge.dos_start);
  //       cptCharge.dos_end = this.shareData.convertDate( cptCharge.dos_end);
  //       cptCharge.rx_date = this.shareData.convertDate( cptCharge.rx_date);
  //       var pointer_arr = [];
  //       for(let key in cptCharge.diagnosis_pointer){
  //         var dgPointer = cptCharge.diagnosis_pointer[key];
  //         pointer_arr.push(dgPointer['pointer']);
  //         // dgPointer['code'] = dgPointer['icd10_code'];
  //         // dgPointer['position'] = dgPointer['pointer'];
  //         // dgPointer['short_desc'] = dgPointer['icd10_short_description'];
  //         // var text = dgPointer['pointer'] + ":"+dgPointer['code'];
  //         // dgPointer['text'] = text;

  //       }
  //       cptCharge.diagnosis_pointer = pointer_arr.toString();

  //       if(cptCharge.procedure_name.id && cptCharge.procedure_name.name){
  //         var cptDesc : string = cptCharge.procedure_name.name;
  //         var cptName = cptDesc.split('-');
  //         if(cptName[1]){
  //           cptDesc = cptName[1];
  //         }else{
  //           cptDesc = cptName[0];

  //         }
  //         cptCharge.cpt_code = {
  //           CPT_CODE : cptCharge.procedure_name.id,
  //           CPT_DESC_SHORT : cptDesc,
  //           CPT_DESC_LONG : cptDesc,
  //           is_selected:cptCharge.is_selected
  //         } 
  //       }else if(cptCharge.procedure_name){
  //         var cptDesc : string = cptCharge.procedure_name;
  //         var cptName = cptDesc.split('-');
  //         if(cptName[1]){
  //           cptDesc = cptName[1];
  //         }else{
  //           cptDesc = cptName[0];

  //         }
  //         cptCharge.cpt_code = {
  //           CPT_CODE : cptCharge.cpt_code,
  //           CPT_DESC_SHORT : cptDesc,
  //           CPT_DESC_LONG : cptDesc,
  //           is_selected: cptCharge.is_selected
  //         } 

  //       }

  //     this.shareData.showHideLoader('show');
  //     this.billingService.saveChargeProcedure(cptCharge).subscribe(res=>{
  //       var response = res['response'];
  //       if(response.code==0){
  //         this.toasterService.success(response.msg);
  //         this.shareData.showHideLoader('hide');


  //       }else if(response.code==-1){
  //         this.toasterService.error(response.msg);
  //         this.shareData.showHideLoader('hide');


  //       }else if(response.code==1){
  //         this.toasterService.info(response.msg);
  //         this.shareData.showHideLoader('hide');
  //       }
  //     },err=>{
  //       this.toasterService.error(err.message);
  //       this.shareData.showHideLoader('hide');
  //     });
  //   }else{
  //     this.rowSubmitted[index] = true;
  //   }
  // }

  /************************************************************
            DELETE CHARGE PROCEDURE
  /************************************************************/



  viewFile(claim, popupRef) {
    if (claim.edi_837_string) {
      this.popupSettings.EDIString = claim.edi_837_string;
      this.popupSettings.Title = 'View EDI File';
      this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    }
    else {
      this.toasterService.info('No EDI file found.');
    }

  }

  openPatientPayment() {
    this.listSettingFlag = true;
    if (this.isFromPatientModule) {
      this.router.navigate(['/patient/' + this.form.pid.value + '/billing/patient-payment'], { queryParams: { id: this.chargeID, returnTo: 'edit-patient-charges' } });
    }
    else {
      if (this.chargeOpenFrom)
        this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeID, returnTo: 'edit-charge', chargeOpenFrom: this.chargeOpenFrom } });
      else
        this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.chargeID, returnTo: 'edit-charge' } });
    }
  }

  openFollowUpNotes(popupRef) {
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', windowClass: 'md-modal-window', keyboard: false, size: "lg" });
  }

  reLoadSearch(event) {
    if (event['IsReload'])
      this.getChargeData(this.chargeID, this.componentName);
  }

  /**************************************************************/
  getReferringProviderResult(refProviderObj) {
    console.log('Ref Provider Search:', refProviderObj);

  }
  getOrderingProviderResult(orderingProviderObj) {
    console.log('Ordering Provider Search:', orderingProviderObj);

  }
  POSChange(event) {
    this.isAdmissionDateRequired = false;
    if (!this.isDental && !this.isInstitutionalCharge) {
      if (event == "21") {
        this.isPOS21 = true;
        this.isAdmissionDateRequired = true;
        this.form.admission_date.setValidators([Validators.required]);
        this.form.admission_date.setErrors({ required: true });

        // Refrence Ticket no CC-22769
        // this.form.discharge_date.setValidators([Validators.required]);
        // this.form.discharge_date.setErrors({required : true});

      }else if(event == "61"){
        this.isAdmissionDateRequired = true;
        this.form.admission_date.setValidators([Validators.required]);
        this.form.admission_date.setErrors({ required: true });
      }else {
        this.isPOS21 = false;
        this.form.admission_date.clearValidators();
        // this.form.discharge_date.clearValidators();
      }

      this.form.admission_date.updateValueAndValidity();
      // this.form.discharge_date.updateValueAndValidity();
    }
  }

  openVisitReason(popupRef) {
    this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    this.modalRef.result.then(() => {
      //on close
      this.resetAlertForm();
    }, () => {
      //on dismiss
      this.resetAlertForm();
    });

  }

  resetAlertForm() {
    this.frm_VisitReason.get('title').setValue('');
    this.IsReasonformSubmitted = false;
  }

  saveVisitReason() {
    this.IsReasonformSubmitted = true;
    if (this.frm_VisitReason.valid) {
      var Obj = Object.assign({}, this.frm_VisitReason.getRawValue());
      this.IsReasonformSubmitted = false;
      this.shareData.showHideLoader('show');
      this.billingService.addVisitReason(Obj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {

          this.toasterService.success(response.msg);

          this.visitReasonList.push({
            key: this.frm_VisitReason.controls['title'].value,
            value: this.frm_VisitReason.controls['title'].value
          });

          this.form.visit_reason.setValue(this.frm_VisitReason.controls['title'].value);
          this.modalRef.close();

        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        } else if (response.code == 1) {
          this.toasterService.info(response.msg);
        }
      }, err => {
        console.log('Error:' + err);
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
    }
  }

  NoteChange(value) {
    if (value) {
      this.form.print_note_in_claim.enable();
    }
    else {
      this.form.print_note_in_claim.setValue(false);
      this.form.print_note_in_claim.disable();
    }

  }

  claimFrequencyChange(event) {
    if (event > "1") {
      this.miscForm.controls['original_reference_no'].setValidators([Validators.required]);
      this.miscForm.controls['original_reference_no'].setErrors({ required: true });
    }
    else {
      this.miscForm.controls['original_reference_no'].clearValidators();
    }

    this.miscForm.controls['original_reference_no'].updateValueAndValidity();
  }

  getPaymentMethodUtilities(){
    var paramObj = {params : {cache : true}};
    this.paymentMethodArray = [];
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        
        this.paymentMethodArray = Object.assign([],response.data);
        let i=0;
        let hideOptions = ['5','7','8','9'];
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
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getToothStatusesUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getToothStatuses(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.ToothStatuses = response.data;
        if (this.ToothStatuses.filter(p => p.option_id == 'M').length > 0) {
          this.Missing_Title.title = this.ToothStatuses.filter(p => p.option_id == 'M')[0].title;
          this.Missing_Title.code = this.ToothStatuses.filter(p => p.option_id == 'M')[0].option_id;
        }
        if (this.ToothStatuses.filter(p => p.option_id == 'E').length > 0) {
          this.ToBeExtracted_Title.title = this.ToothStatuses.filter(p => p.option_id == 'E')[0].title;
          this.ToBeExtracted_Title.code = this.ToothStatuses.filter(p => p.option_id == 'E')[0].option_id;
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  setPaymentType(obj) {
    // From eSuperBill Payment Method is saved as an enum so we need to get it's Id for payment_type_id 
    if (this.currCopayPayment) {
      var method_copay = this.currCopayPayment['method'];
      method_copay = method_copay == "cheque" ? "Check" : method_copay;

      if (!this.currCopayPayment['payment_type_id'] && method_copay) {
        var method = this.paymentMethodArray.find(x => x.title.replace(' ', '_').toLowerCase() == method_copay.toLowerCase());
        this.currCopayPayment['payment_type_id'] = method && method.option_id ? method.option_id : '';
        if (obj['Copay']) {
          obj['Copay']['payment_type_id'] = this.currCopayPayment['payment_type_id'];
        }
      }

    }

    if (this.currAdvancePayment) {
      var method_advance = this.currAdvancePayment['method'];
      method_advance = method_advance == "cheque" ? "Check" : method_advance;

      if (!this.currAdvancePayment['payment_type_id'] && method_advance) {
        var method = this.paymentMethodArray.find(x => x.title.replace(' ', '_').toLowerCase() == method_advance.toLowerCase());
        this.currAdvancePayment['payment_type_id'] = method && method.option_id ? method.option_id : '';
        obj['Advances']['payment_type_id'] = this.currAdvancePayment['payment_type_id'];
      }
    }
  }


  monthsChange(isclear = null) {

    var m1 = this.form['orthodontics_treatment_total_months'].value;
    var m2 = this.form['orthodontics_treatment_remaining_months'].value;

    if (isclear == false) {
      this.form['orthodontics_treatment_total_months'].clearValidators();
      this.form['orthodontics_treatment_remaining_months'].clearValidators();
    }
    else if (m1 || m2) {
      this.form['orthodontics_treatment_total_months'].setValidators([Validators.required]);
      this.form['orthodontics_treatment_total_months'].setErrors({ required: true });
      this.form['orthodontics_treatment_remaining_months'].setValidators([Validators.required]);
      this.form['orthodontics_treatment_remaining_months'].setErrors({ required: true });
    }
    else {
      this.form['orthodontics_treatment_total_months'].clearValidators();
      this.form['orthodontics_treatment_remaining_months'].clearValidators();
    }

    this.form['orthodontics_treatment_total_months'].updateValueAndValidity();
    this.form['orthodontics_treatment_remaining_months'].updateValueAndValidity();

  }

  tooth_chart_change(event) {

    // if(event['key'] == "missing_tooths")
    // {
    //   this.Missing_Tooths = event['value'];
    //   if(this.Missing_Tooths.length > 0){
    //     this.ToothList = this.ToothList.filter(function(p){
    //       return event['value'].indexOf(p.option_id)<0;
    //     });

    //     this.TobeExtractedToothList = this.TobeExtractedToothList.filter(function(p){
    //       return event['value'].indexOf(p.option_id)<0;
    //     });
    //   }
    //   else{
    //     this.ToothList = this.SrcToothList;
    //     this.TobeExtractedToothList = this.SrcToothList;
    //   }
    //   this.form.missing_tooths.setValue(null);
    //   this.missingToothChange(null);
    // }
  }

  current_appointment_type_id = '';
  HCFASelectedCharges = null;
  HCFASelectedClaimID = null;
  generateHCFA(is_preview = 1, claim_id = null,appointment_typeID='') {
    this.HCFASelectedCharges = null;
    this.HCFASelectedClaimID = null;
    if(appointment_typeID) {
      this.current_appointment_type_id = appointment_typeID;
    }
    else {
      if (this.isInstitutionalCharge) {
        this.current_appointment_type_id = '4';
      } else if (this.isDental) {
        this.current_appointment_type_id = '2';
      } else {
        this.current_appointment_type_id = '1';
      }
    }
    
    if (claim_id) {
      this.HCFASelectedClaimID = claim_id;
      this.shareAPI.getHCFA(null, claim_id, is_preview,this.current_appointment_type_id).then(res => {
        this.hcfa_response(res, is_preview);
      }).catch(err => {
        this.toasterService.error(err.message);
      })

    } else {

      let location_id = this.form.location_id.value ? (this.form.location_id.value['id'] ?
        (this.form.location_id.value['id']) : this.form.location_id.value) : '';

      if (this.form.location_id.dirty || this.form.billing_provider_id.dirty) {
        this.toasterService.info('Location or Billing Provider is unsaved.');
      }
      else if (!location_id) {
        this.toasterService.error('Location is required.');
      }
      else if (!this.form.billing_provider_id.value) {
        this.toasterService.error('Billing Provider is required.');
      }
      else {
        var charge = [{
          billing_provider_id: this.form.billing_provider_id.value,
          location_id: location_id,
          billing_charge_id: this.chargeID
        }]
        this.HCFASelectedCharges = charge;
        this.shareAPI.getHCFA(charge, null, is_preview,this.current_appointment_type_id).then(res => {
          this.hcfa_response(res, is_preview);
        }).catch(err => {
          this.toasterService.error(err.message);
        })
      }
    }

  }

  hcfa_response(res, is_preview) {

    if (!res.is_error) {
      this.hcfa_errors_list = res.hcfa_errors_list;
      this.hcfa_pdf_url = res.pdf_url;
      this.is_preview = is_preview;
      if (this.hcfa_errors_list.length > 0 && !res.pdf_url) {
        this.modalService.open(this.hcfaStatusAlertPopup, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
      }
      else if (res.pdf_url) {
        this.modalService.open(this.hcfaPopup, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg', windowClass: 'md-modal-window' });
      }
    }
  }
  LastVistCodes(popupRef) {
    if (!this.IsViewOnly) {
      if (this.form.pid.value) {

        this.eSuperBillTemplateSettings.Title = "Last Visit Codes";
        this.eSuperBillTemplateSettings.ScreenType = "last-visit";
        this.eSuperBillTemplateSettings.pid = this.form.pid.value;
        this.eSuperBillTemplateSettings.rendering_provider_id = this.form.rendering_provider_id.value;
        this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg', windowClass: 'md-modal-window' });
        this.modalRef.result.then(() => {
          //on close
        }, () => {
          //on dismiss
        });

      } else {
        this.toasterService.info('Please select patient first.');
      }
    }
  }

  MostFrequentCodes(popupRef) {
    if (!this.IsViewOnly) {
      this.eSuperBillTemplateSettings.Title = "Most Frequent Codes";
      this.eSuperBillTemplateSettings.ScreenType = "most-frequent";
      this.eSuperBillTemplateSettings.rendering_provider_id = this.form.rendering_provider_id.value;
      this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg', windowClass: 'md-modal-window' });
      this.modalRef.result.then(() => {
        //on close
      }, () => {
        //on dismiss
      });
    }

  }

  ESuperbillTemplates(popupRef) {
    if (!this.IsViewOnly) {
      if (this.form.rendering_provider_id.value) {
        if (this.componentName == 'charge') {
          this.eSuperBillTemplateSettings.Title = "Charge";
          this.eSuperBillTemplateSettings.ScreenType = "charge-template";
        }
        else {
          this.eSuperBillTemplateSettings.Title = "eSuperBill";
          this.eSuperBillTemplateSettings.ScreenType = "esuperbill-template";
        }
        // if(){

        // }
        this.eSuperBillTemplateSettings.key=this.form.encounter_visit_type.value;
        this.eSuperBillTemplateSettings.speciality_id = this.form.rendering_provider_specialty_id.value;
        this.eSuperBillTemplateSettings.rendering_provider_id = this.form.rendering_provider_id.value;
        this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg', windowClass: 'md-modal-window' });
        this.modalRef.result.then(() => {
          //on close
        }, () => {
          //on dismiss
        });

      } else {
        this.toasterService.info('Please select Rendering Provider first.');
      }
    }
  }

  TemplateUpdated(event) {
    if (event) {

      if (event['is_cpt']) {
        var procedure = event['data'];
        var description = "";
        procedure.unit = procedure.unit ? procedure.unit : '1';
        procedure.unit_type = procedure.unit_type ? procedure.unit_type : 'UN';
        procedure.rx_units = !procedure.rx_units || procedure.rx_units == 0 ? '1' : procedure.rx_units;
        procedure.rx_unit_type = procedure.rx_unit_type ? procedure.rx_unit_type : 'UN';
  
        // Practice based pointers CC-28135
        var diagnosis_pointer:any = "";
        if((this.current_practice_id == '320' || this.current_practice_id == '204' || this.current_practice_id == '449' || this.current_practice_id == '450') && this.dxPointerList.length>0){
          if(this.dxPointerList.length>4)
              diagnosis_pointer = this.dxPointerList.slice(0,4);
          else
              diagnosis_pointer = this.dxPointerList;
        }else if(this.dxPointerList.length>0){
          diagnosis_pointer = this.dxPointerList.slice(0,1);
        }
  
        if (procedure.cpt_code.CPT_DESC_SHORT)
          description = procedure.cpt_code.CPT_DESC_SHORT;
        else if (procedure.cpt_code.CPT_DESC_MEDIUM)
          description = procedure.cpt_code.CPT_DESC_MEDIUM;
        else if (procedure.cpt_code.CPT_DESC_LONG)
          description = procedure.cpt_code.CPT_DESC_LONG;

        description = procedure.cpt_code ? procedure.cpt_code.CPT_CODE + '-' + description : '';
        procedure.rx_units = (!procedure.rx_units || procedure.rx_units == 0)? 1 : procedure.rx_units;
        procedure.rx_unit_type = (!procedure.rx_unit_type)? 'UN' : procedure.rx_unit_type;
        var cptObj = new ChargeProcedure("", "", "", procedure.cpt_code.CPT_CODE,
          description,
          null,diagnosis_pointer, null, null, "0", "", "", "", procedure.modifiers && procedure.modifiers.length > 0 ? procedure.modifiers : [], "", "", "", "", null,
          true, null, null, procedure.rx_unit_type, procedure.rx_units, procedure.unit, procedure.unit_type
        );

        if (this.isDental) {
          cptObj.dos_start = this.charge_dental_procedure.setCPTDOSDateForNewRow('dos_start');
          cptObj.dos_end = this.charge_dental_procedure.setCPTDOSDateForNewRow('dos_end');
          cptObj.dos = this.getToday();
        }
        else {
          cptObj.dos_start = this.charge_procedure.setCPTDOSDateForNewRow('dos_start');
          cptObj.dos_end = this.charge_procedure.setCPTDOSDateForNewRow('dos_end');
        }

        var empty_row_index = -1;
        this.CPTControlsArr.controls.forEach((element, i) => {
          if (!element["controls"].cpt_code.value)
            empty_row_index = i;
        });

        let short_desc = (procedure && procedure.cpt_code && procedure.cpt_code.CPT_DESC_SHORT)? procedure.cpt_code.CPT_DESC_SHORT : '';
        if (empty_row_index > -1) {
          this.CPTControlsArr.controls[empty_row_index].patchValue(cptObj);
          this.charge_procedure.getProcedureDataByCode(procedure.cpt_code.CPT_CODE, empty_row_index, false, true,short_desc);
        }
        else {

          if (this.isDental)
            this.charge_dental_procedure.createCPTFields(2);
          else
            this.charge_procedure.createCPTFields(2);
          this.CPTControlsArr.controls[this.CPTControlsArr.controls.length - 1].patchValue(cptObj);
          this.charge_procedure.getProcedureDataByCode(procedure.cpt_code.CPT_CODE, this.CPTControlsArr.controls.length - 1, false, true,short_desc);
        }

      }
      else if (event['is_icd']) {
        if (this.isInstitutionalCharge) {
          this.patchInstitutionalCodesArray({ icd_10_codes: [event['data']] });
        }else if(this.diagnosisListViewEnabled){
          this.addListViewDiagnosisCode(event['data']);
        } else {
          this.patchCodesArray({ icd_10_codes: [event['data']] });
        }
      }
    }
  }
  setDOSLimit(s, dos) {

    if (dos == 'dos_date') {

      if (this.form.dos_date.hasError('ngbDate')) {
        this.setCPTDOSLimitWraper(false);
      } else {
        this.setCPTDOSLimitWraper();
      }
      this.checkReferralNoExpiration(this.referralSettings.inputControl.value);
      this.getLevelOfCarePOSCode();
    }

    if (dos == 'dos_date_end') {

      if (this.form.dos_date_end.hasError('ngbDate')) {
        this.setCPTDOSLimitWraper(false);


      } else {
        this.setCPTDOSLimitWraper();
      }
      this.checkReferralNoExpiration(this.referralSettings.inputControl.value);

    }

    this.checkCptIcdEffectivateDatesOnDateSelect();

  }

  setCPTDOSLimitWraper(setValidation: boolean = true) {

    if (this.isDental)
      this.charge_dental_procedure.setCPTDOSLimit(setValidation);
    else
      this.charge_procedure.setCPTDOSLimit(setValidation);

  }

  viewDeail(claim_id, popupRef) {

    this.claim_id = claim_id;
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }

  viewNote(popupRef) {
  this.isViewNotePopupMaximize=false;
    var paramObj = {
      params: {
        encounter: this.form.encounter_id.value
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getNotesPreview(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        var preview = response.data['preview'];
        if (preview) {
          this.notePreviewContent = preview;
          if(popupRef){
            this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: false,windowClass:'view-modal-window',keyboard: false,size:'lg' });
            this.modalRef.result.then(() => {
              //on close
            }, () => {
              //on dismiss
            });
          }
        } else {
          this.toasterService.error('Encounter is not attached.');
        }
      }
      else {
        this.toasterService.error(response.msg);
      }
    });

  }
  getPatientDemographics(pid) {
    if (pid) {
      let paramObj = { params: { pid: pid } };
      this.shareData.showHideLoader('show');
      this.patientService.getDemographicsData(paramObj).subscribe(res => {
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if (response.code == 0) {
          if (response.data) {
            let patientData = response.data['demographics'];

            if (patientData && patientData['CareProvider'] && patientData['CareProvider']["referring_care"] && patientData['CareProvider']["referring_care"] != "0") {
              let referring_provider_obj = { id: patientData['CareProvider']["referring_care"], name: patientData['CareProvider']["referring_care_name"] };
              this.chargeForm.get('referring_provider_name').setValue(referring_provider_obj);
            }
          }
        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }
  createCopayAndAdvancesLogs(list = [], type = '') {
    let newList: Array<any> = [];
    if (list && list.length > 0) {
      if (type == 'copay') {
        for (let i = 0; i < list.length; i++) {
          if (list[i]['PatientPaymentsDetail']) {
            let obj = {};
            obj['created'] = list[i]['created'];
            obj['debit_amount'] = list[i]['PatientPaymentsDetail'][0]['paid_amount_debit'] ? list[i]['PatientPaymentsDetail'][0]['paid_amount_debit'] : 0;
            obj['credit_amount'] = list[i]['PatientPaymentsDetail'][0]['paid_amount_credit'] ? list[i]['PatientPaymentsDetail'][0]['paid_amount_credit'] : 0;
            obj['balance'] = list[i]['PatientPaymentsDetail'][0]['balance'];
            obj['ledger_account_name'] = list[i]['PatientPaymentsDetail'][0]['ledger_account_name'];
            obj['status'] = 'Charge';
            obj['children'] = [];
            if (list[i]['PatientPaymentsDetail'] && list[i]['PatientPaymentsDetail'].length > 0) {
              for (let j = 0; j < list[i]['PatientPaymentsDetail'].length; j++) {
                if (list[i]['PatientPaymentsDetail'][j]['ledger_account_name'] != 'Copay') {
                  let childObj = {};
                  childObj['created'] = list[i]['PatientPaymentsDetail'][j]['created'];
                  childObj['debit_amount'] = list[i]['PatientPaymentsDetail'][j]['paid_amount_debit'];
                  childObj['credit_amount'] = list[i]['PatientPaymentsDetail'][j]['paid_amount_credit'];
                  childObj['status'] = list[i]['PatientPaymentsDetail'][j]['ledger_account_name'] == 'copay_refund' ? 'Refunded' : (list[i]['PatientPaymentsDetail'][j]['ledger_account_name'] == 'copay_void' ? 'Voided' : '');
                  obj['children'].push(childObj);
                }
              }
            }
            newList.push(obj);
          }
        }
      } else if (type == 'advances') {
        for (let i = 0; i < list.length; i++) {
          let obj = {};
          obj['created'] = list[i]['created'];
          obj['debit_amount'] = list[i]['amount_paid_debit'];
          obj['credit_amount'] = list[i]['amount_paid_credit'];
          obj['balance'] = list[i]['balance'];
          obj['ledger_account_name'] = list[i]['ledger_account_name'];
          obj['status'] = 'Charge';
          obj['children'] = [];
          if (list[i]['children'] && list[i]['children'].length > 0) {
            for (let j = 0; j < list[i]['children'].length; j++) {
              let childObj = {};
              childObj['created'] = list[i]['children'][j]['created'];
              childObj['debit_amount'] = list[i]['children'][j]['amount_paid_debit'];
              childObj['credit_amount'] = list[i]['children'][j]['amount_paid_credit'];
              childObj['status'] = list[i]['children'][j]['ledger_account_name'] == 'advance_payment_refund' ? 'Refunded' : (list[i]['children'][j]['ledger_account_name'] == 'advance_payment_void' ? 'Voided' : '');
              obj['children'].push(childObj);
            }

          }
          newList.push(obj);
        }
      }
    }
    return newList;
  }

  openPatientLedger(popupRef) {
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }

  checkBillingChargeAndProcedureForInvalidIDs(obj,load=false){
    if(obj['id']){
      if(obj['BillingChargeProcedure'] && obj['BillingChargeProcedure'].length>0){
        for(let i=0; i<obj['BillingChargeProcedure'].length;i++){
          var id = obj['BillingChargeProcedure'][i]['billing_charge_id'];
          if(this.claimID)
             id = obj['BillingChargeProcedure'][i]['billing_claim_id'];

          if(id!=obj['id']){
            this.toasterService.error('Billing Charge Procedure ID does not match with Billing Charge ID.');
            return -1;
          }
        }

      }else if(obj['ChargeProcedure'] && obj['ChargeProcedure'].length>0){
        for(let i=0; i<obj['ChargeProcedure'].length;i++){
          var id = obj['ChargeProcedure'][i]['billing_charge_id'];
          if(this.claimID)
             id = obj['ChargeProcedure'][i]['billing_claim_id'];

          if(id!=obj['id']){
            this.toasterService.error('Billing Charge Procedure ID does not match with Billing Charge ID.');
            return -1;
          }
        }

      } else {
        if (!load) {
          this.toasterService.error('Atlease one procedure code is required to save Billing Charge');
          return -1;
        } else {
          return 0;
        }
      }

    } else {
      this.toasterService.error('Billing Charge ID is required.');
      return -1;
    }
  }

  openFinancialSummary(popupRef) {

    this.popupSettings['chargeId'] = this.chargeID;
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }


  openDenialFollowUpNotes(popupRef) {
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', size: 'lg', windowClass: 'md-modal-window', keyboard: false });
  }

  getPatientAdmissionDateList(pid) {
    if (!this.chargeID) {
      let paramObj = { params: { pid: pid } };
      this.patientService.getPatientAdmissionDateList(paramObj).subscribe(res => {
        let response = res['response'];
        if (response.code == 0) {
          let dateList = response.data ? response.data : [];
          for (let i = 0; i < dateList.length; i++) {
            if (dateList[i]['admission_date'] && (!dateList[i]['discharge_date'] || dateList[i]['discharge_date'] == '0000-00-00')) {

              let date = this.shareData.convertDate(dateList[i]['admission_date'], true);
              this.chargeForm.get('admission_date').setValue(date);
              break;
            }
          }
        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.toasterService.error(err['message']);

      });
    }

  }
  invoiceHash = '';
  getPaymentLogsEvt(evt) {
    this.invoiceHash = '';
    if (evt && evt['invoice_hash']) {
      this.invoiceHash = evt['invoice_hash'];
    }

  }
  updatedSelfPayCheckEvent(evt) {
    if (this.bill_ID || this.appointmentID) {
      if (evt && evt['self_pay']) {
        let insurance_default_list = [];
        insurance_default_list.push({
          id: -1,
          insurance_type: "Patient",
          plan_id: -1,
          plan_name: "Patient",
          plan_type: "",
          self_pay: "1",
          type: "PA"
        });
        this.chargeForm.get('insurance_name').setValue(insurance_default_list);
      }

    }

  }
  appointmentList = [];
  selectedAppointmentIndex = -1;
  /**************************
        Sorting
   *************************/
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
  /****************************************/
  appointmentModelRef;
  appointmentDateModel = '';
  appointmentDateModelCheck : boolean = false;
  openLinkAppointmentPopup(popupRef){
    let pid = this.chargeForm.get('pid').value;
    this.appointmentList = [];
    this.selectedAppointmentIndex = -1;
    if(pid){
      let paramObj = {
        params : {
          pid : pid
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.getPatientAppointments(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response.data){
            this.appointmentList = response.data;
          }
        }else{
          this.toasterService.error(response.msg);
        }
        this.appointmentModelRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }else{
      this.toasterService.error('Select any patient first.');
    }
  }
  linkAppointmentWarning = '';
  showLinkAppointmentWarningPopup = false;
  selectAppointment(appointment,showWarningPopup=true){
    this.linkAppointmentWarning = '';
    this.showLinkAppointmentWarningPopup = false;

    let encounter_date_time  = this.form.encounter_date.value;
    let encounter_date = encounter_date_time?encounter_date_time.split(' ')[0] : '';
    let appointment_date_time = appointment['start_time'];
    let appointment_date = appointment['start_time']?appointment['start_time'].split(' ')[0] : '';
    let encounter_parse_date = Date.parse(encounter_date_time);
    let appointment_parse_date = Date.parse(appointment_date_time);
    if(appointment_date == encounter_date){
      if(appointment_parse_date != encounter_parse_date){
        this.linkAppointmentWarning = "The time of eSuper Bill doesn't match with the selected appointment, Do you still want to link that appointment?";
        this.showLinkAppointmentWarningPopup = true;
      }
    }else{
      this.linkAppointmentWarning = 'The appointment date does not match with encounter date, Do you still want to link that appointment?';
      this.showLinkAppointmentWarningPopup = true;
    }

    if(this.showLinkAppointmentWarningPopup && showWarningPopup){
      console.log('Past Appointment');
      this.modalService.open(this.pastAppointmentWarningPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=>{
        if(popRes == 'yes'){
          this.appointmentDateModel =  new DatePipe('en-US').transform(appointment['start_time'],'MM/dd/yyyy hh:mm a');
          this.chargeForm.get('appointment_id').setValue(appointment.id);
          this.chargeForm.get('appointment_date').setValue(appointment['start_time']);
          this.chargeForm.get('appointment_type_id').setValue(appointment.appointment_type_id);
          this.appointmentDateModelCheck = true;
          if(this.appointmentModelRef){
            this.appointmentModelRef.close();
          }
        }
      })
    }else{
      this.appointmentDateModel =  new DatePipe('en-US').transform(appointment['start_time'],'MM/dd/yyyy hh:mm a');
      this.chargeForm.get('appointment_id').setValue(appointment.id);
      this.chargeForm.get('appointment_date').setValue(appointment['start_time']);
      this.chargeForm.get('appointment_type_id').setValue(appointment.appointment_type_id);
      this.appointmentDateModelCheck = true;
      if(this.appointmentModelRef){
        this.appointmentModelRef.close();
      }
    }
  }
  appointmentCheckboxChange(evt){
      if(!evt.target.checked){
        this.appointmentDateModel = '';
        this.chargeForm.get('appointment_id').setValue('');
        this.chargeForm.get('appointment_date').setValue('');
        this.chargeForm.get('appointment_type_id').setValue('');
      }
  }
  setBillingProviderSpecialty(specialty,specialty_type){
    if((specialty_type=='individual' && this.form.is_billing_provider_individual.value=='1')||
       (specialty_type=='group' && this.form.is_billing_provider_individual.value=='0')
    ){
      if(specialty){
        if(specialty['specialty_id']){
          this.chargeForm.get('billing_provider_specialty_id').setValue(specialty['specialty_id']);
        } else {
          this.chargeForm.get('billing_provider_specialty_id').setValue(null);
        }
        if (specialty['specialty_name']) {
          this.billingProviderSpTitle = specialty['specialty_name'];
        } else {
          this.billingProviderSpTitle = ""
        }

      } else {
        this.chargeForm.get('billing_provider_specialty_id').setValue(null);
        this.billingProviderSpTitle = ""
      }
    }
  }
  resetPatientDependantControlsOnChange() {
    this.chargeForm.controls['rendering_provider_id'].setValue('');
    this.chargeForm.controls['rendering_provider_name'].setValue(null);
    this.renderingProviderID = '';
    this.chargeForm.get('rendering_provider_specialty_id').setValue(null);
    this.renderingProviderSpTitle = '';
    this.chargeForm.get('billing_provider_specialty_id').setValue(null);
    this.billingProviderSpTitle = "";
    this.form.billing_provider_id.setValue('', { emitEvent: false });
    this.form.billing_provider_name.setValue(null, { emitEvent: false });
    this.billingProviderID = Object.assign({}, { id: "" });
    this.form.is_billing_provider_individual.setValue('1');
    this.form.responsible_party.setValue('');
  }
  onChangingBillingProviderCategory() {
    let location_id = this.form.location_id.value ? (this.form.location_id.value['id'] ?
      (this.form.location_id.value['id']) : this.form.location_id.value) : '';
    if (this.form.is_billing_provider_individual.value == '1') {
      let rendering_provider_id = this.form.rendering_provider_id.value;
      if(location_id && location_id!='0' && rendering_provider_id){
        let paramObj = {params : {
          location_id : location_id,
          rendering_provider_id : rendering_provider_id
        }}
        this.shareData.showHideLoader('show');
        this.billingService.getDefaultBillingProvider(paramObj).subscribe(res => {
          this.shareData.showHideLoader('hide');
          let response = res['response'];
          if (response.code == 0) {
            if (response.data && response.data.default_billing_provider_specialty_id) {
              let specialtyObj = {
                specialty_id: response.data.default_billing_provider_specialty_id ? response.data.default_billing_provider_specialty_id : '',
                specialty_name: response.data.default_billing_provider_specialty_name ? response.data.default_billing_provider_specialty_name : '',
              }
              this.setBillingProviderSpecialty(specialtyObj, 'individual');
            } else {
              this.setBillingProviderSpecialty(null, 'individual');
            }
            this.individual_billing_provider_name = response.data['default_billing_provider_name'] ? response.data['default_billing_provider_name'] : '';
            this.individual_billing_provider_npi = response.data['default_billing_provider_npi'] ? response.data['default_billing_provider_npi'] : '';
            this.individual_billing_provider_tax_id = response.data['default_billing_provider_tax_id'] ? response.data['default_billing_provider_tax_id'] : '';
          } else if (response.code == -1) {
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.toasterService.error(err.message);
          this.shareData.showHideLoader('hide');
        });
      } else {
        this.setBillingProviderSpecialty(null, 'individual');
        this.individual_billing_provider_name = '';
        this.individual_billing_provider_npi = '';
        this.individual_billing_provider_tax_id = '';
      }
    } else if (this.form.is_billing_provider_individual.value == '0' && !((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && this.form.responsible_party.value && this.form.responsible_party.value.toLowerCase() != 'p')) {
      var insurance = this.form.insurance_name.value
        && this.form.insurance_name.value.length > 0
        && this.form.responsible_party.value
        ? this.form.insurance_name.value.filter(p => p.type == this.form.responsible_party.value)
        : [];
      let billingProviderID = this.form.billing_provider_id.value;

      if (location_id && insurance.length > 0 && billingProviderID) {
        var paramObj = {
          params: {
            location_id: this.form.location_id.value.id,
            plan_id: insurance[0].plan_id,
            provider_id: billingProviderID,
            provider_group_type: 'billing',
            pid : this.form.pid.value,
            dos_date : this.form.dos_date.value?this.shareData.convertDate(this.form.dos_date.value) : null,
            billing_charge_id : this.chargeID ? this.chargeID : '',
          }
        }
        this.shareData.showHideLoader('show');
        this.settingService.getProviderGroup(paramObj).subscribe(res => {
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if (response.code == 0) {
            this.form.is_billing_provider_individual.setValue(response.data ? "0" : "1");
            if (response.data) {
              let specialtyObj = {
                specialty_id: response.data['specialty_id'] ? response.data['specialty_id'] : '',
                specialty_name: response.data['specialty_name'] ? response.data['specialty_name'] : '',
              }
              this.setBillingProviderSpecialty(specialtyObj, 'group');
              this.billing_provider_name = response.data['name'] ? response.data['name'] : '';
              this.billing_provider_npi = response.data['npi'] ? response.data['npi'] : '';
              this.billing_provider_tax_id = response.data['tax_id'] ? response.data['tax_id'] : '';
              this.billing_provider_group_id = response.data['id'] ? response.data['id'] : '';
              if(this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE){
                this.form.is_billing_provider_individual.setErrors(null); 
              }  
            } else {
              this.setBillingProviderSpecialty(null, 'group');
              if(this.billing_claimsList.length==0){
                this.billing_provider_name = '';
                this.billing_provider_npi = '';
                this.billing_provider_tax_id = '';
                this.billing_provider_group_id = '';
              }
              this.toasterService.error('Billing Provider Group does not exist.');
              this.onChangingBillingProviderCategory();
            }
          } else if (response.code == 1) {
            this.setBillingProviderSpecialty(null, 'group');
            if(this.billing_claimsList.length==0){
              this.billing_provider_name = '';
              this.billing_provider_npi = '';
              this.billing_provider_tax_id = '';
              this.billing_provider_group_id = '';
            }
            this.toasterService.info(response.msg);

          } else if (response.code == -1) {
            this.setBillingProviderSpecialty(null, 'group');
            if(this.billing_claimsList.length==0){
              if(this.billing_claimsList.length==0){
                this.billing_provider_name = '';
                this.billing_provider_npi = '';
                this.billing_provider_tax_id = '';
                this.billing_provider_group_id = '';
              }
            }
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.setBillingProviderSpecialty(null, 'group');
          if(this.billing_claimsList.length==0){
            this.billing_provider_name = '';
            this.billing_provider_npi = '';
            this.billing_provider_tax_id = '';
            this.billing_provider_group_id = '';
          }
          this.toasterService.error(err.message);
          this.shareData.showHideLoader('hide');
        });
      } else {
        this.setBillingProviderSpecialty(null, 'group');
      }

    }else if(((this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE) && this.form.responsible_party.value && this.form.responsible_party.value.toLowerCase() != 'p')){
      let specialtyObj = {
        specialty_id:this.savedBillingProviderSpID?this.savedBillingProviderSpID : '',
        specialty_name: this.savedBillingProviderSpTitle ? this.savedBillingProviderSpTitle : '',
      }
      this.setBillingProviderSpecialty(specialtyObj, 'group');
    }

  }
  /*********************************  INSTITUTIONAL CHARGES - UB04  *******************************************/
  institutional_diagnosis_setings = [
    { name: 'principal', formGroup: 'principal', label: 'Principal', institutionalPointerIndex: 1 },
    { name: 'admitting', formGroup: 'admitting', label: 'Admitting', institutionalPointerIndex: 2 },
    { name: 'visit_reason', formGroup: 'visit_reason_0', label: 'Reason for visit', index: 0, container_class: 'col-md-6', enableAddButton: true, limit: 3, institutionalPointerIndex: 3 },
    { name: 'external_injury_cause', formGroup: 'external_injury_cause_0', label: 'External cause of injury', index: 0, container_class: 'col-md-6', enableAddButton: true, limit: 3, institutionalPointerIndex: 4 },
    { name: 'other_diagnosis', formGroup: 'other_diagnosis_0', label: 'Other diagnosis', index: 0, container_class: 'col-md-6', enableAddButton: true, limit: 12, institutionalPointerIndex: 5 },
  ]
  addInstituionalChargeControls() {
    let controls = [
      { name: 'operating_provider_id', validators: [] },
      { name: 'operating_provider', validators: [] },
      { name: 'other_operating_provider_id', validators: [] },
      { name: 'other_operating_provider', validators: [] },
      { name: 'admission_type', validators: [Validators.required], default: null },
      { name: 'admission_source', validators: [Validators.required] },
      { name: 'admission_hour', validators: [Validators.required] },
      { name: 'discharge_hour', validators: [] },
      { name: 'code', default: null, validators: [] },
      { name: 'code_id', validators: [] },
      { name: 'code_date', default: null, validators: [] },
      { name: 'date_from', default: null, validators: [] },
      { name: 'date_to', default: null, validators: [] },
      { name: 'amount', validators: [] },
      { name: 'bill_type', validators: [Validators.required], default: null },
      { name: 'claim_frequency', validators: [Validators.required], default: '1' },
      { name: 'patient_status', validators: [Validators.required], default: null },
    ];
    for (let i in controls) {
      let defaultVal = '';
      Object.keys(controls[i]).forEach(key => {
        if (key == 'default') {
          defaultVal = controls[i][key];
        }

      })
      this.chargeForm.addControl(controls[i]['name'], this.fb.control(defaultVal, controls[i]['validators']));
    }
    let disablePOA = (this.current_practice_id == '165' || this.current_practice_id == '102')? true : false;
    this.chargeForm.addControl('institutional_diagnosis', this.fb.group({
      'principal': this.fb.group({
        institutionalCode: ['', [Validators.required]],
        description: ['', []],
        poa: [{ value: '', disabled: disablePOA }, []],
        institutionalPointerIndex: [1, []],
      }),
      'admitting': this.fb.group({
        institutionalCode: ['', [Validators.required]],
        description: ['', []],
        poa: [{ value: '', disabled: disablePOA }, []],
        institutionalPointerIndex: [2, []],

      }),
      'visit_reason_0': this.fb.group({
        institutionalCode: ['', []],
        description: ['', []],
        institutionalPointerIndex: [3, []],
        poa: [{ value: '', disabled: disablePOA }, []],
      }),
      'external_injury_cause_0': this.fb.group({
        institutionalCode: ['', []],
        description: ['', []],
        institutionalPointerIndex: [4, []],
        poa: [{ value: '', disabled: disablePOA }, []],
      }),
      'other_diagnosis_0': this.fb.group({
        institutionalCode: ['', []],
        description: ['', []],
        poa: [{ value: '', disabled: disablePOA }, []],
        institutionalPointerIndex: [5, []],
      }),
    }));
    if(this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE){
      this.chargeForm.get('institutional_diagnosis').get('admitting')['controls'].institutionalCode.clearValidators();
      this.chargeForm.get('institutional_diagnosis').get('admitting')['controls'].institutionalCode.updateValueAndValidity();
    }
    this.form.admission_date.setValidators([Validators.required]);
    this.form.admission_date.setErrors({ required: true });
    this.form.admission_date.updateValueAndValidity();
    this.form.place_of_service_id.clearValidators();
    this.form.place_of_service_id.updateValueAndValidity();
  }
  admissionTypeList = [];
  getAdmissionTypeListOptions() {
    let paramObj = {
      params: {
        cache: true
      }
    }
    this.admissionTypeList = [];
    this.settingService.getAdmissionTypeUtilities(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
        this.admissionTypeList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  admissionSourceList = [];
  getAdmissionSourceListOptions() {
    let paramObj = {
      params: {
        cache: true
      }
    }
    this.admissionSourceList = [];
    this.settingService.getAdmissionSourceUtilities(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
        this.admissionSourceList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  patientStatusList = [];
  getPatientStatusListOptions() {
    let paramObj = {
      params: {
        cache: true
      }
    }
    this.patientStatusList = [];
    this.settingService.getPatientStatusUtilities(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
        this.patientStatusList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  billTypesOriginalList = [];
  billTypesFilteredList = [];
  
  selectedBillType(bill_OptionId){
    console.log(bill_OptionId);
    if(bill_OptionId==13 || bill_OptionId==23 || bill_OptionId==83){
      for(let i=0;i<this.institutional_diagnosis_setings.length;i++){
      this.chargeForm.get('institutional_diagnosis').get(this.institutional_diagnosis_setings[i]['formGroup']).get('poa').setValue('');
    }
    }
  }
  getBillTypesListOptions() {
    let paramObj = {
      params: {
        cache: true,
        is_ipms : true
      }
    }
    this.billTypesOriginalList = [];
    this.settingService.getBillTypesUtilities(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
        this.billTypesOriginalList = response.data;
        this.billTypesFilteredList = [...this.billTypesOriginalList];
        //do this to filter Bill Type Lookup data on first load(add case)
        this.form.bill_type.setValue(this.form.bill_type.value);
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  institutionalClaimFrequencyList = [];
  getInstitutionalClaimFrequencyListOptions() {
    let paramObj = {
      params: {
        cache: true
      }
    }
    this.institutionalClaimFrequencyList = [];
    this.settingService.getClaimFrequencyUtilities(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
       
        this.institutionalClaimFrequencyList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  validateHours(controlName) {
    let val = this.chargeForm.get(controlName).value;
    let convertedVal = this.shareData.validate24HrTimeFormat(val);
    this.chargeForm.get(controlName).setValue(convertedVal);
  }
  isOutPatientBillType:boolean=false;
  addInstitutionalDiagnosis(diagnosis) {
    let disablePOA = (this.current_practice_id == '165' || this.current_practice_id == '102')? true : false;
    if (diagnosis && diagnosis.name) {
      let cIndex = -1;
      //Before Add New Control Hide Add button from previous controls.
      for (let i = 0; i < this.institutional_diagnosis_setings.length; i++) {
        if (this.institutional_diagnosis_setings[i]['name'] == diagnosis.name) {
          this.institutional_diagnosis_setings[i].enableAddButton = false;
          cIndex = i;
        }
      }
      if (cIndex > -1) {
        let newDiagnosis = Object.assign({}, diagnosis);
        newDiagnosis['index'] = newDiagnosis['index'] + 1;
        if (newDiagnosis['index'] == (diagnosis.limit - 1)) {
          //If limit reached then don't show add button for new control
          newDiagnosis.enableAddButton = false;
        } else {
          newDiagnosis.enableAddButton = true;
        }
        newDiagnosis['formGroup'] = newDiagnosis['name'] + '_' + newDiagnosis['index'];
        let existing_fg = this.chargeForm.get('institutional_diagnosis')['controls'];
        if (existing_fg) {
          if(this.form.bill_type.value ==13 || this.form.bill_type.value ==23 || this.form.bill_type.value ==83)
          {
            this.isOutPatientBillType=true;
          }
          else{
            this.isOutPatientBillType=false;
          }
          existing_fg[newDiagnosis['formGroup']] = new FormGroup({
            'institutionalCode': new FormControl(diagnosis.icd10_value ? diagnosis.icd10_value : ''),
            'description': new FormControl(''),
            'poa': new FormControl({
              value : (diagnosis.icd10_value && diagnosis.icd10_value.poa) ? diagnosis.icd10_value.poa : this.isOutPatientBillType?'':'',
              disabled: disablePOA
            }),
            'institutionalPointerIndex': new FormControl((diagnosis.icd10_value && diagnosis.icd10_value.institutionalPointerIndex) ? diagnosis.icd10_value.institutionalPointerIndex : newDiagnosis['index']),
          });
          this.chargeForm.addControl('institutional_diagnosis', existing_fg);
          // this.chargeForm.get('institutional_diagnosis').get(newDiagnosis['formGroup']).get('code').setParent(this.chargeForm);
          this.institutional_diagnosis_setings.splice(cIndex + 1, 0, newDiagnosis);
          for(let i=0;i<this.institutional_diagnosis_setings.length;i++){
            this.chargeForm.get('institutional_diagnosis').get(this.institutional_diagnosis_setings[i]['formGroup']).get('institutionalPointerIndex').setValue(i + 1);
            this.chargeForm.get('institutional_diagnosis').updateValueAndValidity();
            this.institutional_diagnosis_setings[i]['institutionalPointerIndex'] = i + 1;                
          }
          // this.setInstitutionalDxDiagnosisList(this.chargeForm.get('institutional_diagnosis').value);
        }

      }
    }
  }
  setInstitutionalDxDiagnosisList(diagnosis) {
    let arr = [];
    this.dxPointerList = [];
    var codeArr = [];
    for(let i=0;i<this.institutional_diagnosis_setings.length;i++){
      if (diagnosis[this.institutional_diagnosis_setings[i]['formGroup']]) {
        let index = this.institutional_diagnosis_setings[i]['formGroup'];
        for (let dgObj in diagnosis[index]) {
          if (diagnosis[index][dgObj].code || diagnosis[index][dgObj].icd10_code) {
            var code = diagnosis[index][dgObj].icd10_code ? diagnosis[index][dgObj].icd10_code : (diagnosis[index][dgObj].code ? diagnosis[index][dgObj].code : null);
            if (diagnosis[index][dgObj].icd10_code) {
              let dObj = Object.assign({}, diagnosis[index][dgObj]);
              dObj['pointer'] = diagnosis[index]['institutionalPointerIndex'];
              dObj['type'] = 'institutional';
              dObj['poa'] = diagnosis[index]['poa'];
              dObj['diagnosis_type'] = index;
              diagnosis[index][dgObj]['index'] = diagnosis[index]['institutionalPointerIndex'];
              this.dxPointerList.push(dObj);
  
              codeArr[diagnosis[index][dgObj].icd10_code] = dObj
            } else if (diagnosis[index][dgObj].code) {
              let dObj = Object.assign({}, diagnosis[index][dgObj]);
              dObj['icd10_code'] = dObj.code;
              dObj['pointer'] = diagnosis[index]['institutionalPointerIndex'];
              dObj['type'] = 'institutional';
              dObj['poa'] = diagnosis[index]['poa'];
              dObj['diagnosis_type'] = index;
              diagnosis[index][dgObj]['index'] = diagnosis[index]['institutionalPointerIndex'];
              codeArr[dObj.code] = dObj
              this.dxPointerList.push(dObj);
            }
  
          }
          
  
        }
      }
    }
    let current_practice = localStorage.getItem('current_practice_id');
    for (let i = 0; i < this.CPTControlsArr.length; i++) {
      var dgArr: Array<any> = [];
      if (this.CPTControlsArr.at(i).get('diagnosis_pointer').value) {
        for (let j = 0; j < this.CPTControlsArr.at(i).get('diagnosis_pointer').value.length; j++) {
          var dxArr: Array<any> = [];
          dxArr = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;
          let dxPointerFound: boolean = false;
          for (let k = 0; k < this.dxPointerList.length; k++) {
            if (dxArr[j].pointer == this.dxPointerList[k].pointer) {
              // dxPointerFound = true;
              // break;
              dgArr.push(dxArr[j]);
            }
          }
        }
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue('');
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(dgArr);

        // Practice based pointers CC-28135
        if (current_practice == '320' || current_practice == '450') {
          // Add Mode select ICD 1 to 4 
          if (!this.chargeID && this.dxPointerList.length > 0) {
            this.addIcdsUpto4(i);
          }
        }
        else {
          // Add Mode select ICD 1 by default
          if (!this.chargeID && this.dxPointerList.length > 0 && dgArr.length == 0) {
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
          }
        }

      }
      else {

        // Practice based pointers CC-28135
        if (current_practice == '320' || current_practice == '450') {
          // Add Mode select ICD 1 to 4 
          if (!this.chargeID && this.dxPointerList.length > 0) {
            this.addIcdsUpto4(i);
          }
        }
        else {
          // Add Mode select ICD 1 by default
          if (!this.chargeID && this.dxPointerList.length > 0) {
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
          }
        }
      }

    }
  }


  openTab(screen) {
    this.current_tab = screen;
    this.form.code.setValue(null);
    this.form.code_id.setValue('');
    this.form.code_date.setValue(null);
    this.form.date_from.setValue(null);
    this.form.date_to.setValue(null);
    this.form.amount.setValue('');
  }
  addUB04Code() {

    this.ub04CodeSubmitted = true;
    let obj = this.form.code.value;
    if (!obj) {
      this.form.code.setErrors({ 'required': true });
      return;
    }

     if(this.current_tab == 'in-patient-procedure') {
      if(!this.form.code_date.value) {
        this.form.code_date.setErrors({'required': true});
        return;   
       }
      obj['code_date'] = this.form.code_date.value;
      if(obj.code_date){
        obj.code_date = this.dateParser.format(obj.code_date);
      }else{
        obj.code_date = "";
      }
      if(this.BillingChargeInPatientProcedureCode.length == 6) {
        this.toasterService.error('Maximum six in-patient procedures can be added')
      }else {
        this.addElementToArray(this.BillingChargeInPatientProcedureCode,obj);
      }
      this.form.code_date.setValue(null);
    }
    else if(this.current_tab == 'condition-code') {
      if(this.BillingChargeConditionCode.length == 11) {
        this.toasterService.error('Maximum eleven condition codes can be added')
      } else {
        this.addElementToArray(this.BillingChargeConditionCode,obj);
      }
    }
    else if (this.current_tab == 'occurrence-code') {
      if (!this.form.code_date.value) {
        this.form.code_date.setErrors({ 'required': true });
        return;
      }
      obj['code_date'] = this.form.code_date.value;
      if (obj.code_date) {
        obj.code_date = this.dateParser.format(obj.code_date);
      } else {
        obj.code_date = "";
      }
      if (this.BillingChargeOccurrenceCode.length == 8) {
        this.toasterService.error('Maximum eight occurrence codes can be added')
      } else {
        this.addElementToArray(this.BillingChargeOccurrenceCode,obj);
      }
      this.form.code_date.setValue(null);
    }
    else if (this.current_tab == 'occurrence-span-code') {
      if (!this.form.date_from.value && !this.form.date_to.value) {
        this.form.date_from.setErrors({ 'required': true });
        this.form.date_to.setErrors({ 'required': true });
        return;
      } else if (!this.form.date_from.value && this.form.date_to.value) {
        this.form.date_from.setErrors({ 'required': true });
        return;
      } else if (!this.form.date_to.value && this.form.date_from.value) {
        this.form.date_to.setErrors({ 'required': true });
        return;
      }
      obj['date_from'] = this.form.date_from.value;
      obj['date_to'] = this.form.date_to.value;
      if (obj.date_from) {
        obj.date_from = this.dateParser.format(obj.date_from);
      } else {
        obj.date_from = "";
      }
      if (obj.date_to) {
        obj.date_to = this.dateParser.format(obj.date_to);
      } else {
        obj.date_to = "";
      }
      if (this.BillingChargeOccurrenceSpanCode.length == 4) {
        this.toasterService.error('Maximum four occurrence span codes can be added')
      } else {
        this.addElementToArray(this.BillingChargeOccurrenceSpanCode,obj);
      }
      this.form.date_from.setValue(null);
      this.form.date_to.setValue(null);
    }
    else if (this.current_tab == 'value-code') {
      if (!this.form.amount.value) {
        this.form.amount.setErrors({ 'required': true });
        return;
      }
      obj['amount'] = this.form.amount.value;
      if (this.BillingChargeValueCode.length == 12) {
        this.toasterService.error('Maximum twelve value codes can be added')
      } else {
        this.addElementToArray(this.BillingChargeValueCode,obj);
      }
      this.form.amount.setValue('');
    }

    this.form.code.setValue(null);
    this.form.code_id.setValue('');
  }
  removeUB04Code(ub04Code) {
    if(this.current_tab == 'in-patient-procedure') {
      this.removeElementFromArray(this.BillingChargeInPatientProcedureCode,ub04Code);
    }
    else if (this.current_tab == 'condition-code') {
      this.removeElementFromArray(this.BillingChargeConditionCode, ub04Code);
    }
    else if (this.current_tab == 'occurrence-code') {
      this.removeElementFromArray(this.BillingChargeOccurrenceCode, ub04Code);
    }
    else if (this.current_tab == 'occurrence-span-code') {
      this.removeElementFromArray(this.BillingChargeOccurrenceSpanCode, ub04Code);
    }
    else if (this.current_tab == 'value-code') {
      this.removeElementFromArray(this.BillingChargeValueCode, ub04Code);
    }
  }
  addElementToArray(arrayElements, obj) {
   
    let itemIndex = arrayElements.findIndex(item => item.code == obj.code);
    if(itemIndex === -1) {
      obj.is_deleted = false;
      obj.isAddedFirstTime = true;
      arrayElements.push(obj);
    }else if((this.chargeID || this.professionalChargeId || this.bill_ID) && arrayElements[itemIndex].is_deleted == true) {
       arrayElements[itemIndex].is_deleted = false;
       arrayElements[itemIndex].isAddedFirstTime = false;
       arrayElements[itemIndex].code = obj.code;
       if(this.current_tab == 'in-patient-procedure') {
        arrayElements[itemIndex].code_date = obj.code_date;
       }else if(this.current_tab == 'occurrence-code') {
        arrayElements[itemIndex].code_date = obj.code_date;
       }else if(this.current_tab == 'occurrence-span-code') {
        arrayElements[itemIndex].date_from = obj.date_from;
        arrayElements[itemIndex].date_to = obj.date_to;
       }else if(this.current_tab == 'value-code') {
        arrayElements[itemIndex].amount = obj.amount;
       }
    }
  }
  removeElementFromArray(arrayElements, ub04Code) {
   
    arrayElements.forEach((element, index) => {
      if (element.code == ub04Code) {
        if(!element.isAddedFirstTime) 
            element.is_deleted = true;
        else 
          arrayElements.splice(index, 1);
      } 
    });
  }

  patchInstitutionalCodesArray(data) {
    //,'admitting','visit_reason_0','external_injury_cause_0',
    let institutional_type_arr = ['principal','other_diagnosis_0','other_diagnosis_1','other_diagnosis_2','other_diagnosis_3',
    'other_diagnosis_4','other_diagnosis_5','other_diagnosis_6','other_diagnosis_7','other_diagnosis_8','other_diagnosis_9'
    ,'other_diagnosis_10'];
    if(this.componentName=='charge' && this.bill_ID && !this.chargeID && this.isInstitutionalCharge 
    && (((environment.name == 'qa' || environment.name == 'local') && this.current_practice_id=='102') || (environment.name == 'production' && this.current_practice_id=='165'))){
      // let insurance_name_list = data['insurance_name']? data['insurance_name'] : [];
      // let responsible_party = data['responsible_party'];
      // for (let ins in insurance_name_list) {
      //   if (insurance_name_list[ins].type == responsible_party) {
      //     if(insurance_name_list[ins]['category_title'] && insurance_name_list[ins]['category_title'].toLowerCase() == 'medicare'){
      //       institutional_type_arr.splice(institutional_type_arr.indexOf('admitting'),1);
      //       institutional_type_arr.splice(institutional_type_arr.indexOf('external_injury_cause_0'),1);
      //     }
      //   }
      // }
    }
    for (let index in data.icd_10_codes) {
      if(data.appointment_type_id != '4') {
        data.icd_10_codes[index]["type"] = institutional_type_arr[index]?institutional_type_arr[index] : '';
        data.icd_10_codes[index]["poa"] = "";
        data.icd_10_codes[index]["institutionalPointerIndex"] = data.icd_10_codes[index].pointer;
      }
      let type : string = data.icd_10_codes[index]["type"]? data.icd_10_codes[index]["type"] : '';
      if(type.indexOf('principal')>-1 || type.indexOf('admitting')>-1 || type.indexOf('visit_reason_0')>-1 || type.indexOf('external_injury_cause_0')>-1 || type.indexOf('other_diagnosis_0')>-1){
        this.chargeForm.get('institutional_diagnosis').get(type).get('institutionalCode').setValue(data.icd_10_codes[index]);
        this.chargeForm.get('institutional_diagnosis').get(type).get('description').setValue('');
        this.chargeForm.get('institutional_diagnosis').get(type).get('poa').setValue(data.icd_10_codes[index].poa);
        this.chargeForm.get('institutional_diagnosis').get(type).get('institutionalPointerIndex').setValue(data.icd_10_codes[index].institutionalPointerIndex);
      }
      if (data.icd_10_codes[index]["type"] && data.icd_10_codes[index]["type"].includes("visit_reason")) {
        if (data.icd_10_codes[index]["type"] == "visit_reason_1") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "visit_reason_0",
            index: 0,
            institutionalPointerIndex: 3,
            label: "Reason for visit",
            limit: 3,
            name: "visit_reason",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }
        if (data.icd_10_codes[index]["type"] == "visit_reason_2") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "visit_reason_1",
            index: 1,
            institutionalPointerIndex: 3,
            label: "Reason for visit",
            limit: 3,
            name: "visit_reason",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }
      }


      if (data.icd_10_codes[index]["type"] && data.icd_10_codes[index]["type"].includes("external_injury_cause")) {
        if (data.icd_10_codes[index]["type"] == "external_injury_cause_1") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "external_injury_cause_0",
            index: 0,
            institutionalPointerIndex: 4,
            label: "External cause of injury",
            limit: 3,
            name: "external_injury_cause",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }
        if (data.icd_10_codes[index]["type"] == "external_injury_cause_2") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "external_injury_cause_1",
            index: 1,
            institutionalPointerIndex: 4,
            label: "External cause of injury",
            limit: 3,
            name: "external_injury_cause",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }
      }

      if (data.icd_10_codes[index]["type"] && data.icd_10_codes[index]["type"].includes("other_diagnosis")) {
        if (data.icd_10_codes[index]["type"] == "other_diagnosis_1") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_0",
            index: 0,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }
        if (data.icd_10_codes[index]["type"] == "other_diagnosis_2") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_1",
            index: 1,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_3") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_2",
            index: 2,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_4") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_3",
            index: 3,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_5") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_4",
            index: 4,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_6") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_5",
            index: 5,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_7") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_6",
            index: 6,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_8") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_7",
            index: 7,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_9") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_8",
            index: 8,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_10") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_9",
            index: 9,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

        if (data.icd_10_codes[index]["type"] == "other_diagnosis_11") {
          var newObject = {
            container_class: "col-md-6",
            enableAddButton: true,
            formGroup: "other_diagnosis_10",
            index: 10,
            institutionalPointerIndex: 5,
            label: "Other diagnosis",
            limit: 12,
            name: "other_diagnosis",
            icd10_value: data.icd_10_codes[index]
          };
          this.addInstitutionalDiagnosis(newObject);
        }

      }
      console.log(data.icd_10_codes);
    }
    // this.setInstitutionalDxDiagnosisList(this.chargeForm.get('institutional_diagnosis').value);
  }
  /***********************************
          Helper Functions
   **********************************/
    toInteger(value: any): number {
      return parseInt(`${value}`, 10);
    }
    isNumber(value: any): value is number {
      return !isNaN(this.toInteger(value));
    }
    padNumber(value) {
      if (this.isNumber(value)) {
          return `0${value}`.slice(-2);
      }
      else {
          return '';
      }
    }
    formatTimeToStr(time): string {
      
      return time ?  (this.isNumber(time.hour) ? this.padNumber(time.hour) : '') + ":" + (this.isNumber(time.minute) ? this.padNumber(time.minute) : '') : '00:00';
    }
    /***********************************/
    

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
  getServiceCategoryUtility(){
    var paramObj = {params : {
      cache:true
    }}
    this.commonService.getServiceCategoryListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.serviceCategoryList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  convertToProfessional(chargeID) {
    this.isConvertCharge = true;
    if(this.modalRef){
      this.modalRef.close();
    }
    if(this.isFromPatientModule){
      this.router.navigate(['/patient/'+ this.form.pid.value +'/billing/add-charge'], { queryParams: { institutionalChargeId: chargeID }});
    }
    else{
      this.router.navigate(['/billing/add-charge'], { queryParams: { institutionalChargeId: chargeID }});
    }
  }
  convertToInstitutional(chargeID) {
    this.isConvertCharge = true;
    if(this.modalRef){
      this.modalRef.close();
    }
    if(this.isFromPatientModule){
      this.router.navigate(['/patient/'+ this.form.pid.value +'/billing/add-institutional-charge'], { queryParams: { professionalChargeId: chargeID }});
    }
    else{
      this.router.navigate(['/billing/add-institutional-charge'], { queryParams: { professionalChargeId: chargeID }});
    }
  }
  getLocationByID(id){
    var paramObj = {params : {id : id}}
      this.settingService.getLocationByID(paramObj).subscribe(res=>{
        var response = res['response'];
        if (response.code == 0) {
          var data = response.data['Location'];
          if(this.isInstitutionalCharge){
            if(!this.form.bill_type.value){
              if(data.bill_type){
                this.form.bill_type.setValue(data.bill_type);
              }else{
                this.form.bill_type.setValue(null);
              }
            }
          }
          this.setPlaceOfServiceCode(data.pos_code,"get-location-by-id")
        } else if (response.code == 1) {
          this.toasterService.info(response.msg);

        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.toasterService.error(err.message);
      });
  }
  calculateSlidingScale(){

    this.shareData.showHideLoader('show');
    this.billingService.calculateSlidingScale({charge_ids: this.chargeID}).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.form.is_sliding_scale.patchValue(true);
        }else{
          this.toasterService.error(response.msg);
          
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);


    });
  }
  eobAttachedClaimID = '';
  viewEOBAttachments(popupRef,claimID){
    this.eobAttachedClaimID = claimID;
    this.modalService.open(popupRef,{size:'lg'});
  }
  updateClaimResponseStatus(claim){
    let postData = {
      billing_claim_id : claim.id,
      response_claim_status : claim.response_claim_status == '5' ? '2' : '5' 
    }
    this.shareData.showHideLoader('show');
    this.billingService.updateBillingClaimResponse(postData).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code == 0){
        this.toasterService.success(`Claim response status marked ${claim.response_claim_status == '5'? 'accepted' : 'voided' } successfully.`);
        for(let i=0;i<this.billing_claimsList.length;i++){
          if(this.billing_claimsList[i].id == claim.id){
            this.billing_claimsList[i]['response_claim_status'] = postData['response_claim_status'];
            this.billing_claimsList[i]['response_claim_status_title'] = postData['response_claim_status'] == '5'? 'Void' : 'Accepted';
            break;
          }

        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  openSplitCharge(popupRef){

    this.proceduresList = this.form.ChargeProcedure.value;
    this.popupSettings.SplitChargeModel = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
    
  }

  chargeSplitted(event){
    if(event){
      this.popupSettings.SplitChargeModel.close();
      this.closeCharge();
    }
  }
  patientAlertValueSelected(evt){
    this.patient_alerts = evt;
  }
  CPTCodeSelected(data:{index:any,cpt_code:any,is_set_pos:boolean,claim_scrub_pos,isManualChange:boolean}){
    let formObj = this.chargeForm.getRawValue();
    this.cpt_pos_code = null;
    if(this.bill_ID && this.componentName=='charge' && !this.chargeID){
      if(this.has_only_99999_cptCode()){
        this.form.claim_status.setValue('22');
      }else{
        this.form.claim_status.setValue('6');
      }
    }
    if(formObj.ChargeProcedure.length>0){
      this.cpt_pos_code = formObj.ChargeProcedure[0]['pos_code'];
      if((this.current_practice_id == '102' || this.current_practice_id == '165')){
        const responsible_plan = this.getResponsiblePlan();
        let responsible_plan_name = responsible_plan && responsible_plan['plan_name']? responsible_plan['plan_name'] : '';
        if(formObj.ChargeProcedure.some(cptObj => this.labCodesList.includes(cptObj.cpt_code))){
          if (responsible_plan_name.toLowerCase() !== 'medicare' && responsible_plan_name.toLowerCase() !== 'palmetto medicare'){
            this.chargeForm.get('referring_provider_name').setValidators([Validators.required]);
            this.chargeForm.get('referring_provider_name').setErrors({required : true});
          }else{
            this.chargeForm.get('referring_provider_name').clearValidators();
          }
          if(!this.form.referring_provider_id.value){
            if(!this.chargeID){
              this.setReferringProviderAgainstLabCodes();
            }else if(this.chargeID && data.isManualChange){
              this.setReferringProviderAgainstLabCodes();
            }
          }
        }else{
          this.chargeForm.get('referring_provider_name').clearValidators();
        }

        this.chargeForm.get('referring_provider_name').updateValueAndValidity();
      }
    }
    for(let i=0;i<formObj.ChargeProcedure.length;i++){
      if(formObj.ChargeProcedure[i]['cpt_code'] && this.cpt_pos_code != formObj.ChargeProcedure[i]['pos_code']){
        this.cpt_pos_code = null;
        break;
      }
    }
    this.setPlaceOfServiceCode(data.claim_scrub_pos,'on-cpt-code-change',data.is_set_pos);
    
    //SMC Commercial Payer POS Code Settings only for create charge
    this.setPlaceOfServiceCode(null,'pos-for-commercial-payer');
    console.log("pos code:",this.cpt_pos_code);
    if(this.CPTControlsArr.controls[data.index]){
      let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
      let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
      let validators = [Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))];
      let ctrl = this.CPTControlsArr.controls[data.index]['controls'].procedure_name;
      let ctrlErrors = {};
      if(ctrl['is_scrubber_error_exist']){
        if(ctrl['validator']){
          validators.push(ctrl['validator']);
        }
        if(ctrl['errors'] && ctrl['errors']['pattern']){
          ctrlErrors = ctrl['errors'];
        }
      }
      this.CPTControlsArr.controls[data.index]['controls'].procedure_name.setValidators(validators);
      this.CPTControlsArr.controls[data.index]['controls'].procedure_name.setErrors(ctrlErrors);
      this.CPTControlsArr.controls[data.index]['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
    }
  }
  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
  
  updateBillStatus(){
    if(this.coder_review_status == '1' ){
      let fName = localStorage.getItem('fname');
      let lName = localStorage.getItem('lname');
      let username = fName + " " + lName;
      let obj = {
        id : '',
        charge_id : this.chargeID,
        assigned_user_id : localStorage.getItem('user_id'),
        comments : `The signed eSuper Bill has been moved to In Review and is assigned to ${username}`,
        coder_review_status : '2'
      }
      this.shareData.showHideLoader('show');
      this.billingService.saveChargeReviewNotes(obj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          this.closeCharge(true,this.closeAfterSave);
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err['message']);
      }); 
    }else if(this.coder_review_status == '2'){
      var Obj = {
        chargeIds : this.chargeID,
        status : 'approved'
      }
      var approvedObj = {
        id : '',
        charge_id : this.chargeID,
        assigned_user_id : '',
        comments : `The eSuper Bill has been approved.`,
        coder_review_status : '4'
      }
      this.shareData.showHideLoader('show');
      this.billingService.saveChargeReviewNotes(approvedObj).subscribe(appRes=>{
        this.shareData.showHideLoader('hide');
        let appResponse = appRes['response'];
        if(appResponse.code == 0){
          this.billingService.updateESuperBillStatus(Obj).subscribe(res=>{
            var response = res['response'];
            this.shareData.showHideLoader('hide');
            if(response.code==0){
              this.closeCharge(true,this.closeAfterSave);
            }else if(response.code==-1){
              this.toasterService.error(response.msg);
            }else if(response.code==1){
                this.toasterService.info(response.msg);
            }
          },err=>{
            console.log('Error:'+ err);
            this.toasterService.error(err.message);
            this.shareData.showHideLoader('hide');
          });
        }else{
          this.toasterService.error(appResponse.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err['message']);
      }); 
    }else{
      this.closeCharge(true,this.closeAfterSave);
    }
  }

  sidebarToggleFlag :boolean = false;
  toggle : boolean = false;
  public onHoverSidebar = false;
  opensidebar(){
    if(!this.toggle){
      this.sidebarToggleFlag=true;
      this.onHoverSidebar=true; 
      this.viewNote(null);
    }
    
  }
  closesidebar(){
    if(this.toggle){
      this.sidebarToggleFlag=true; 
    }else{
      this.sidebarToggleFlag=false; 
    }
    this.onHoverSidebar=false; 
  }
 openNoteInNewTab(){
       var newWindow = window.open();
       newWindow.document.write(this.notePreviewContent);
       newWindow.document.close();
       this.modalRef.close();
 }
  getPlanLocationPOSCode(){
    var selectedValues = this.form.insurance_name.value;
    let responsibe_party = this.form.responsible_party.value;
    let charge_location  = this.form.location_id.value && this.form.location_id.value.id? this.form.location_id.value.id : this.form.location_id.value;
    let plan_location_pos_code = null;
    for (let i in selectedValues) {
      if (selectedValues[i].type == responsibe_party) {
   
        if(selectedValues[i]['hcfa_setting'] && selectedValues[i]['hcfa_setting'].length>0){
          let plan_locations = selectedValues[i]['hcfa_setting'];
          for(let j=0;j<plan_locations.length;j++){
            if(plan_locations[j]['location'] == charge_location ){
              plan_location_pos_code = plan_locations[j]['pos'];
              break;
            }
          }
        }
        break;
      }
    }
    if(this.level_of_care_pos_code){
      plan_location_pos_code = this.level_of_care_pos_code;
    }
     //Top Priority#1
     if (!this.isDental && !this.isInstitutionalCharge && (this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE) && this.hospitalLocationIds.includes(charge_location)){
      if(this.hospital_location_pos){
        plan_location_pos_code = this.hospital_location_pos;
      }
    }
    
    return plan_location_pos_code;
  }
  icdKeyPressEvent(setIdx,itemIdx){
    if(this.associated.diagnosis.total > 0 && ((setIdx == 0 && itemIdx == 3) || (setIdx > 0 && itemIdx == 1))){
      this.addRemoveAssociatedItemRow('diagnosis','add',-1,2);
    }
  }
  getProblemCodeUtility(pid) {
    var paramObj = {
      params: {
        pid: pid,
        all_category : 0,
        enroll_type : '',
        filter : 'all'
      }
    }
    this.problemCodesList = [];
    this.problemCodeUtilityLoader = true;
    this.billingService.getProblemCodeUtility(paramObj).subscribe(res => {
      var response = res['response'];
      this.problemCodeUtilityLoader = false;
      if (response.code == 0) {
        this.problemCodesList = response.data;
        if(this.chargeID){
          let selected_problem_codes = [];
          if(!this.diagnosisListViewEnabled){          
            let diagnosisCtrlValue = this.diagnosisArr.value;
            for(let i in diagnosisCtrlValue){
              for(let j in diagnosisCtrlValue[i]){
                for(let k=0;k<this.problemCodesList.length;k++){
                  if(diagnosisCtrlValue[i][j]['code'] == this.problemCodesList[k]['code']){
                    selected_problem_codes.push(diagnosisCtrlValue[i][j]);
                    break;
                  }
                }
              }
            }
          }else{
            for(let i=0;i<this.list_view_diagnosis_list.length;i++){
              for(let j=0;j<this.problemCodesList.length;j++){
                if(this.list_view_diagnosis_list[i]['code'] == this.problemCodesList[j]['code']){
                  selected_problem_codes.push(this.list_view_diagnosis_list[i]);
                  break;
                }
              }
            }
          }
          this.form.problem_codes.setValue(selected_problem_codes);
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.problemCodeUtilityLoader = false;
      this.toasterService.error(err.message);
    });
  }
  problemCodeAdded(icd){
    if(!this.diagnosisListViewEnabled){
      if(!this.isICDhasLimit()){
        return;
      }
      icd['index'] = this.getIndexForICD();
      icd['pointer'] = icd['index'];
      console.log("Add:",icd);
      this.patchCodesArray({icd_10_codes : [icd]});
    }else{
      icd['problem_code_with_description'] = icd['code'] + " - " + icd['name'];
      this.addListViewDiagnosisCode(icd,true);
    }
  }
  problemCodeRemoved(evt){
    if(evt && evt['value']){
      if(!this.diagnosisListViewEnabled){
        let diagnosisCtrlValue = this.diagnosisArr.value;
        for(let i in diagnosisCtrlValue){
          for(let j in diagnosisCtrlValue[i]){
            if(diagnosisCtrlValue[i][j]['code'] == evt['value']['code']){
              this.diagnosisArr.get(i).get(j).setValue('');
              break;
            }
          }
        }
      }else{
        let index = this.findDiagnosisIfExist(evt['value']).itemIndex;
        if(index>-1){
          this.removeListViewDiagnosisCode(evt['value'],index,true);
        }
      }
    }
    
  }
  getIndexForICD(){
    let last_control_index = 0;
    let spaceFound : boolean = false;
    let diagnosisCtrlValue = this.diagnosisArr.value;
    for(let i in diagnosisCtrlValue){
      for(let j in diagnosisCtrlValue[i]){
        last_control_index++;
        if(!diagnosisCtrlValue[i][j]){
          spaceFound = true;
          break;
        }
      }
      if(spaceFound){
        break;
      }
    }
    if(!spaceFound && last_control_index<12){
      last_control_index = last_control_index + 1;
    }
    return last_control_index;

  }
  isICDhasLimit(){
    
    let count = 0;
    let diagnosisCtrlValue = this.diagnosisArr.value;
    for(let i in diagnosisCtrlValue){
      for(let j in diagnosisCtrlValue[i]){
        if(diagnosisCtrlValue[i][j]){
          count++;
        }
      }
    }
    return (count<12?true : false)
  }
  problemCodesCompareWithFn = (item, selected) => {
    if(selected && selected.code == item.code ){
      return true;
    }else{
      return false;
    }
  }
  onClearProblemCodes(evt){
    if(!this.diagnosisListViewEnabled){
      let diagnosisCtrlValue = this.diagnosisArr.value;
      for(let i in diagnosisCtrlValue){
        for(let j in diagnosisCtrlValue[i]){
          for(let k=0;k<this.problemCodesList.length;k++){
            if(diagnosisCtrlValue[i][j]['code'] == this.problemCodesList[k]['code']){
              this.diagnosisArr.get(i).get(j).setValue('');
              break;
            }
          }
        }
      }
    }else{
      for(let i=0;i<this.list_view_diagnosis_list.length;i++){
        for(let j=0;j<this.problemCodesList.length;j++){
          if(this.list_view_diagnosis_list[i]['code'] == this.problemCodesList[j]['code']){
            this.list_view_diagnosis_list.splice(i,1);
            break;
          }
        }
      }
      this.updateListViewDiagnosisIndex();
      this.setListViewDxDiagnosisList(true);
      if(this.list_view_diagnosis_list.length == 0){
        this.chargeForm.get('list_diagnosis').setValidators([Validators.required]);
        this.chargeForm.get('list_diagnosis').setErrors({required:true});
        this.chargeForm.get('list_diagnosis').updateValueAndValidity();
      }
    }
  }
  list_view_diagnosis_list = [];
  searchListViewDiagnosisFirst = '';
  searchListViewDiagnosisSec = '';
  localFilterParamsForListViewDiagnosis = ['code','icd10_code','icd10_short_description'];
  draggableDisable = false;
  addListViewDiagnosisCode(diagnosis,isAddedFromProblemCode=false){
    let diagnosisLimit = 100;
    if(this.componentName == 'charge' || this.current_practice_id == '165' || this.current_practice_id == '450' || this.current_practice_id == '960' || this.current_practice_id == '1242' || this.current_practice_id == '1237' || this.current_practice_id == '1245'){
      diagnosisLimit = 12;
    }
    if( this.list_view_diagnosis_list.length == diagnosisLimit){
      this.toasterService.error(`Only ${diagnosisLimit} ICD codes can be added on charge.`);
      return;
    }
    // if(diagnosis['code'] && !diagnosis['icd10_code']){
    //   diagnosis['icd10_code'] = diagnosis['code'];
    // }
    // if(diagnosis['short_desc'] && !diagnosis['icd10_short_description']){
    //   diagnosis['icd10_short_description'] = diagnosis['short_desc'];
    // }
    if(!this.findDiagnosisIfExist(diagnosis).itemExist){
      this.checkDiagnosisListValidation(diagnosis);
      this.list_view_diagnosis_list.push(diagnosis);
      this.chargeForm.get('list_diagnosis').clearValidators();
      this.chargeForm.get('list_diagnosis').updateValueAndValidity();
      this.setListViewDxDiagnosisList();
      console.log(this.list_view_diagnosis_list);
      if(!isAddedFromProblemCode){
        //Patch code is problem code dropdown
        for(let i=0;i<this.problemCodesList.length;i++){
          if(this.problemCodesList[i]['code'] == diagnosis['code'] || this.problemCodesList[i]['code'] == diagnosis['icd10_code']){
            let selectedProblemCodes = this.form.problem_codes.value;
            if(selectedProblemCodes && isArray(selectedProblemCodes)){
              let problemCodeAlreadyExist = false;
              for(let j=0;j<selectedProblemCodes.length;j++){
                if(selectedProblemCodes[j]['code'] == diagnosis['code'] || selectedProblemCodes[j]['code'] == diagnosis['icd10_code']){
                  problemCodeAlreadyExist = true;
                  break;
                }
              }
              if(!problemCodeAlreadyExist){
                selectedProblemCodes.push(diagnosis);
              }
            }else{
              selectedProblemCodes = [];
              selectedProblemCodes.push(diagnosis);
            }
            this.form.problem_codes.setValue(selectedProblemCodes);
            break;
          }
        }
      }
    }else{
      this.toasterService.error("This diagnosis code already selected.");
    }
  }
  removeListViewDiagnosisCode(icdCode,index,isRemoveFromProblemCode=false){
    console.log("Removing Index:",index);
    this.list_view_diagnosis_list.splice(index,1);
    this.updateListViewDiagnosisIndex();
    this.setListViewDxDiagnosisList(true);
    this.isDiagnosisListValid();
    if(this.list_view_diagnosis_list.length == 0){
      this.chargeForm.get('list_diagnosis').setValidators([Validators.required]);
      this.chargeForm.get('list_diagnosis').setErrors({required:true});
      this.chargeForm.get('list_diagnosis').updateValueAndValidity();
    }
    if(!isRemoveFromProblemCode){
      let selectedProblemCodes = this.form.problem_codes.value;
      if(selectedProblemCodes && isArray(selectedProblemCodes)){
        for(let i=0;i<selectedProblemCodes.length;i++){
          if(selectedProblemCodes[i]['code'] == icdCode['code'] || selectedProblemCodes[i]['code'] == icdCode['icd10_code']){
            selectedProblemCodes.splice(i,1);
            this.form.problem_codes.setValue(selectedProblemCodes);
            break;
          }
        }
      }
    }
  }
  findDiagnosisIfExist(diagnosis){
    let itemExist = false;
    let itemIndex = -1;
    for(let i=0;i<this.list_view_diagnosis_list.length;i++){
      if(diagnosis.code){
        if(diagnosis.code == this.list_view_diagnosis_list[i].code || diagnosis.code == this.list_view_diagnosis_list[i].icd10_code){
          itemExist = true;
          itemIndex = i;
          break;
        }
      }else if(diagnosis.icd10_code){
        if(diagnosis.icd10_code == this.list_view_diagnosis_list[i].code || diagnosis.icd10_code == this.list_view_diagnosis_list[i].icd10_code){
          itemExist = true;
          itemIndex = i;
          break;
        }
      }
    }
    return {itemExist : itemExist,itemIndex : itemIndex};
   
  }
  setListViewDxDiagnosisList(isSorting=false) {
    this.dxPointerList = [];
    var codeArr = [];
    var pointerCount = 0;
    let pointerLength = this.list_view_diagnosis_list.length <= 12 ? this.list_view_diagnosis_list.length : 12;
    for (let i=0;i<pointerLength;i++) {
        pointerCount++
        let diagnosis = this.list_view_diagnosis_list[i];
        if (diagnosis.code || diagnosis.icd10_code) {
          var code = diagnosis.icd10_code ? diagnosis.icd10_code : (diagnosis.code ? diagnosis.code : null);
          if (diagnosis.icd10_code) {
            let dObj = Object.assign({}, diagnosis);
            dObj['pointer'] = pointerCount;
            diagnosis['index'] = pointerCount;
            this.dxPointerList.push(dObj);
            codeArr[diagnosis.icd10_code] = dObj
          } else if (diagnosis.code) {
            let dObj = Object.assign({}, diagnosis);
            dObj['icd10_code'] = dObj.code;
            dObj['pointer'] = pointerCount;
            diagnosis['index'] = pointerCount;
            codeArr[dObj.code] = dObj
            this.dxPointerList.push(dObj);
          }

        }
    }
    let current_practice = localStorage.getItem('current_practice_id');
    for (let i = 0; i < this.CPTControlsArr.length; i++) {
      var dgArr: Array<any> = [];
      if (this.CPTControlsArr.at(i).get('diagnosis_pointer').value) {
        for (let j = 0; j < this.CPTControlsArr.at(i).get('diagnosis_pointer').value.length; j++) {
          var dxArr: Array<any> = [];
          dxArr = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;
          for (let k = 0; k < this.dxPointerList.length; k++) {
            // if (dxArr[j].pointer == this.dxPointerList[k].pointer) {
            //   if(isSorting){
            //     dgArr.push(this.dxPointerList[k]);
            //   }else{
            //     dgArr.push(dxArr[j]);
            //   }
            // }
            if((isSorting && (dxArr[j].code == this.dxPointerList[k].code || dxArr[j].icd10_code == this.dxPointerList[k].icd10_code))){
              dgArr.push(this.dxPointerList[k]);
            }else if(!isSorting && (dxArr[j].pointer == this.dxPointerList[k].pointer)){
              dgArr.push(dxArr[j]);
            }
          }
        }
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue('');
        this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(dgArr);
        if(!this.chargeID){
          // Practice based pointers CC-28135
          if((environment.name == 'production' && (current_practice=='204' || current_practice == '449' || current_practice == '450')) || (environment.name!= 'production' && current_practice == '108')){
              // Add Mode select ICD 1 to 4 
              if(this.dxPointerList.length > 0 && dgArr.length<4 && !isSorting){
                for (let p = 0; p < this.dxPointerList.length; p++) {
                  let isPointerCodeAlreadyExist = false;
                  for (let u = 0; u < dgArr.length; u++) {
                    if((this.dxPointerList[p]['code'] == dgArr[u]['code']) || (this.dxPointerList[p]['icd10_code'] == dgArr[u]['icd10_code'])){
                      isPointerCodeAlreadyExist = true;
                      break;
                    }
                  } 
                  if(!isPointerCodeAlreadyExist){
                    if(dgArr.length<4){
                      dgArr.push(this.dxPointerList[p]);
                    }else{
                      break;
                    }
                  } 
                }
                this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(dgArr);
              }
          }
          else {
            // Add Mode select ICD 1 by default
            if (this.dxPointerList.length > 0 && dgArr.length == 0) {
              this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
            }
          }
        }
      }
      else if(!this.chargeID){ // Add Mode select ICD
        // Practice based pointers CC-28135
        if ((environment.name == 'production' && (current_practice=='204' || current_practice == '449' || current_practice == '450')) || (environment.name!= 'production' && current_practice == '108')) {
          // Add Mode select ICD 1 to 4 
          if (this.dxPointerList.length > 0) {
            this.addIcdsUpto4(i);
          }
        }
        else {
          // Add Mode select ICD 1 by default
          if (this.dxPointerList.length > 0) {
            this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue([this.dxPointerList[0]]);
          }
        }
      }

    }
  }
  patchListViewDiagnosisCodesArray(data) {
    let parsedValue = data;
    let count = 1;
    let limit = 100;
    this.list_view_diagnosis_list = [];
    //In Create Charge Scenario only display 12 icds
    if(this.componentName == 'charge'){
      limit = 12;
    }
    if (parsedValue) {
      if (typeof parsedValue == "string")
        parsedValue = JSON.parse(parsedValue);
        //Create Form Groups according to the pointer
      if(parsedValue && parsedValue.length>0){
        this.chargeForm.get('list_diagnosis').clearValidators();
        this.chargeForm.get('list_diagnosis').updateValueAndValidity();
      }
      parsedValue.forEach(element => {
        if(count<=limit){
          if (element['index']) {
            if(!element['icd10_code']) {
              element['icd10_code'] = element.code ? element.code : element.dx_code ? element.dx_code : null;
            }
            this.list_view_diagnosis_list.push(element);
            count++;
          }
        }
        this.checkDiagnosisListValidation(element);
      });
      this.setListViewDxDiagnosisList();
    }
  }
  onDragged(index: number, icd_code, list) {
    const removeIndex = list.indexOf(icd_code)
    console.log(`onDragged removeIndex:`,removeIndex)
    list.splice(removeIndex, 1);
    // console.log("On Dragged:",this.list_view_diagnosis_list);
  }

  onDrop(event: DndDropEvent, list) {
    // console.log("onDrop", event, list.length);
    let index = event.index;
    if (typeof index === "undefined") {
      index = list.length;
    }
    list.splice(index, 0, event.data);
    // console.log("On Dragged:",this.list_view_diagnosis_list);
  }
  onDragStart(evt){
  }
  onDragEnd(evt){
    // console.log("Drag End:",evt)
    console.log("Drag End List:",this.list_view_diagnosis_list)
    this.updateListViewDiagnosisIndex();
    this.setListViewDxDiagnosisList(true);
    let listViewDiagnosisLength = this.list_view_diagnosis_list.length;
    for(let i=0;i<listViewDiagnosisLength;i++){
      if(this.list_view_diagnosis_list[i]['invalidICDCodeRange']){
        this.list_view_diagnosis_list[i]['invalidICDCodeRange'] = false;
      }else if(this.list_view_diagnosis_list[i]['invalidPrimaryICDCode']){
        this.list_view_diagnosis_list[i]['invalidPrimaryICDCode'] = false;
      }
    }
    if(listViewDiagnosisLength>0){
      let diagnosis = this.list_view_diagnosis_list[0]; // Primary Diagnosis...
      let icd10_code = diagnosis['code']? diagnosis['code'] : diagnosis['icd10_code']? diagnosis['icd10_code'] : '';
      if(this.checkICDCodeInRange(icd10_code)){
        this.list_view_diagnosis_list[0]['invalidICDCodeRange'] = true;
      }else if(checkPrimaryICDCodeValidity(this.nonPrimaryICDList,false,icd10_code)){
        this.list_view_diagnosis_list[0]['invalidPrimaryICDCode'] = true;
      }
    }
  }
  updateListViewDiagnosisIndex(){
    for(let i=0;i<this.list_view_diagnosis_list.length;i++){
      this.list_view_diagnosis_list[i]['index'] = i+1;
    }
  }
 
encounterTooltip(){
  var proVal = this.serial_number;
   if(proVal){
     return proVal;
   }
}
  getDefaultBillingProviderForEsuperbillApprovedTabCase(loc_id = null, rendering_id = null) {
    var is_to_search = true;
    // if (this.chargeID && !this.form.billing_provider_id.value) // edit charge with no billing provider
    //   is_to_search = true;
    // if (!this.chargeID && (!this.bill_ID || !this.form.billing_provider_id.value)) // add charge and from esuperbill to create charge
    //   is_to_search = true;

    if (is_to_search) {
      let location_id = loc_id ? loc_id : (this.form.location_id.value ? (this.form.location_id.value['id'] ?
        (this.form.location_id.value['id']) : this.form.location_id.value) : '');
      let rendering_provider_id = rendering_id ? rendering_id : this.form.rendering_provider_id.value;
      if (location_id && location_id!='0' && rendering_provider_id) {
        let paramObj = {
          params: {
            location_id: location_id,
            rendering_provider_id: rendering_provider_id
          }
        }
        this.billingService.getDefaultBillingProvider(paramObj).subscribe(res => {
          let response = res['response'];
          if (response.code == 0) {
            if (response.data && response.data.default_billing_provider_id) {
              this.billingProviderID = Object.assign({}, { id: response.data.default_billing_provider_id });
              this.form.billing_provider_id.setValue(response.data.default_billing_provider_id, { emitEvent: false });
              this.form.billing_provider_name.setValue(response.data.default_billing_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_billing_provider_id, field: 'billing_provider_name' });
              let specialtyObj = {
                specialty_id: response.data.default_billing_provider_specialty_id ? response.data.default_billing_provider_specialty_id : '',
                specialty_name: response.data.default_billing_provider_specialty_name ? response.data.default_billing_provider_specialty_name : '',
              }
              this.setBillingProviderSpecialty(specialtyObj, 'individual');
              this.individual_billing_provider_name = response.data['default_billing_provider_name'] ? response.data['default_billing_provider_name'] : '';
              this.individual_billing_provider_npi = response.data['default_billing_provider_npi'] ? response.data['default_billing_provider_npi'] : '';
              this.individual_billing_provider_tax_id = response.data['default_billing_provider_tax_id'] ? response.data['default_billing_provider_tax_id'] : '';
            } else {
              this.form.billing_provider_id.setValue('', { emitEvent: false });
              this.form.billing_provider_name.setValue(null, { emitEvent: false });
              this.billingProviderID = Object.assign({}, { id: "" });
              this.setBillingProviderSpecialty(null, 'individual');
              this.individual_billing_provider_name = '';
              this.individual_billing_provider_npi = '';
              this.individual_billing_provider_tax_id = '';
            }

            if (response.data && response.data.default_payto_provider_id) {
              this.miscForm.get('payto_provider').setValue(response.data.default_payto_provider_id, { emitEvent: false });
              this.miscForm.get('payto_provider_name').setValue(response.data.default_payto_provider_name, { emitEvent: false });
              //This func is called because we have to check if payto provider exist by
              //in that combiation because payto control is not initialized its in popup
              //thats why we have to call this func manually here.
              this.selectedProvider({ id: response.data.default_payto_provider_id, field: 'payto_provider_name' });

            } else {
              this.miscForm.get('payto_provider').setValue('', { emitEvent: false });
              this.miscForm.get('payto_provider_name').setValue(null, { emitEvent: false });
            }

            if (response.data && response.data.default_ordering_provider_id) {
              this.form.ordering_provider_id.setValue(response.data.default_ordering_provider_id, { emitEvent: false });
              this.form.ordering_provider_name.setValue(response.data.default_ordering_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_ordering_provider_id, field: 'ordering_provider_name' });
            } else {
              this.form.ordering_provider_id.setValue('', { emitEvent: false });
              this.form.ordering_provider_name.setValue(null, { emitEvent: false });
            }
            if(response.data && response.data.default_supervising_provider_id){
              this.miscForm.get('supervising_provider').setValue(response.data.default_supervising_provider_id,{emitEvent : false});
              this.miscForm.get('supervising_provider_name').setValue(response.data.default_supervising_provider_name,{emitEvent : false});
              //This func is called because we have to check if supervising provider exist by
              //in that combiation because payto control is not initialized its in popup
              //thats why we have to call this func manually here.
              this.selectedProvider({id:response.data.default_supervising_provider_id,field:'supervising_provider_name'});

            }else{
              this.miscForm.get('supervising_provider').setValue('',{emitEvent : false});
              this.miscForm.get('supervising_provider_name').setValue(null,{emitEvent : false});
              if(this.current_practice_id=='720' && environment.name == 'production'){
                this.excellencePracticeSupervisingProviderCheck();
              }
            }
            
            if (response.data && response.data.default_referring_provider_id) {
              this.form.referring_provider_id.setValue(response.data.default_referring_provider_id, { emitEvent: false });
              this.form.referring_provider_name.setValue(response.data.default_referring_provider_name, { emitEvent: false });
              this.selectedProvider({ id: response.data.default_referring_provider_id, field: 'referring_provider_name' });
            } else {
              this.form.referring_provider_id.setValue('', { emitEvent: false });
              this.form.referring_provider_name.setValue(null, { emitEvent: false });
            }

            //If individual/group is empty then check for group
            if(typeof this.form.is_billing_provider_individual.value == 'string' && this.form.is_billing_provider_individual.value == ""){
              this.getProviderGroup('billing',true)
            }else{
              this.saveChargeWraper();
            }
            
          } else if (response.code == -1) {
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.toasterService.error(err.message);
        });
      } else {
        this.form.billing_provider_id.setValue('', { emitEvent: false });
        this.form.billing_provider_name.setValue(null, { emitEvent: false });

        this.miscForm.get('payto_provider').setValue('', { emitEvent: false });
        this.miscForm.get('payto_provider_name').setValue(null, { emitEvent: false });
        this.individual_billing_provider_name = '';
        this.individual_billing_provider_npi = '';
        this.individual_billing_provider_tax_id = '';
      }
    }
  }
  subscribeCurrentPractice(){
    this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
      if(this.currentPractice && this.currentPractice.id != currPractice.id){
        return;
      }
      this.currentPractice = currPractice;
      if(this.currentPractice){
        this.isServicingProviderEnabled = this.currentPractice['is_servicing_provider'];
        this.isInstitutional = this.currentPractice['is_institutional'];
        this.enable_esuperbill_review = this.currentPractice['enable_esuperbill_review'];
        this.isAuditLogEnabled = this.currentPractice['is_audit_log_enabled'];

      }
    })
  }
  onChangeVisitType(evt){
    if(evt && (evt.slug == 'optometry_est_pt' || evt.slug == 'optometry_new_pt')){
        this.visit_type_change = new Date();
    }
    //If evt has value then call the below function
    if(evt && this.componentName=='charge'){
      this.charge_procedure.visitTypeChangeEffect(); 
    }
  }
 toggleViewNotePopupSize(){
  this.isViewNotePopupMaximize=!this.isViewNotePopupMaximize;
  this.modalRef.close();
  this.modalRef = this.modalService.open(this.viewNoteTemplate, { ariaLabelledBy: 'modal-basic-title', backdrop: false,windowClass:this.isViewNotePopupMaximize==false?'view-modal-window':'md-modal-window',keyboard: false,size:'lg' });
 }

 onEncounterDateSelect(event){
      var date_ = this.shareData.convertDate(this.form.encounter_date.value, true);
      this.form.dos_date.setValue(date_);
      this.form.dos_date_end.setValue(date_);

      this.checkCptIcdEffectivateDatesOnDateSelect();
      this.getLevelOfCarePOSCode();
 }
 checkCptIcdEffectivateDatesOnDateSelect(){

    this.CPTControlsArr.controls.forEach(element => {
      let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
      let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
      
      element['controls'].procedure_name.setValidators([Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
      element['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
     
   });

   if (this.isInstitutionalCharge) {
    for (let index in this.chargeForm.get('institutional_diagnosis')['controls']){
        let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
        let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
        
        if(index == 'principal'){
          this.chargeForm.get('institutional_diagnosis')['controls'][index]['controls'].institutionalCode.setValidators([Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
        }else if(index == 'admitting'){
          if(this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE){
            this.chargeForm.get('institutional_diagnosis')['controls'][index]['controls'].institutionalCode.setValidators([effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
          }else{
            this.chargeForm.get('institutional_diagnosis')['controls'][index]['controls'].institutionalCode.setValidators([Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
          }
        }if(index.includes('external_injury_cause')){
          this.chargeForm.get('institutional_diagnosis').get(index)['controls'].institutionalCode.setValidators([effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US')),externalCauseOfInjuryDiagnosisValidation()]);
        }else{
          this.chargeForm.get('institutional_diagnosis')['controls'][index]['controls'].institutionalCode.setValidators([effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
        }
        this.chargeForm.get('institutional_diagnosis')['controls'][index]['controls'].institutionalCode.updateValueAndValidity();
    }
  }else if(this.diagnosisListViewEnabled){
    let listViewDiagnosisLength = this.list_view_diagnosis_list.length;
    let anyInvalidDiagnosis = false;
    for(let i=0;i<listViewDiagnosisLength;i++){
      
      if(this.list_view_diagnosis_list[i]['effective_start_date'] && this.list_view_diagnosis_list[i]['effective_end_date']){
        let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
        let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
        if(this.list_view_diagnosis_list[i]['effective_end_date'] == '0000-00-00' ? formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(this.list_view_diagnosis_list[i]['effective_start_date'],'yyyy-MM-dd','en_US')
          : (formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(this.list_view_diagnosis_list[i]['effective_start_date'],'yyyy-MM-dd','en_US')
          && formatDate(dos_date_end,'yyyy-MM-dd','en_US') <= formatDate(this.list_view_diagnosis_list[i]['effective_end_date'],'yyyy-MM-dd','en_US'))){
            this.list_view_diagnosis_list[i]['invalidEffectiveDates'] = false;
          }else{
            this.list_view_diagnosis_list[i]['invalidEffectiveDates'] = true;
            anyInvalidDiagnosis = true;
          }
      }
    }
    if(!anyInvalidDiagnosis){
      this.chargeForm.get('list_diagnosis').clearValidators();
      this.chargeForm.get('list_diagnosis').updateValueAndValidity();
    }
  }else{
    for (let index in this.chargeForm.get('diagnosis')['controls']){
      let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
      let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
      for (let i in this.chargeForm.get('diagnosis')['controls'][index]['controls']){
        this.chargeForm.get('diagnosis')['controls'][index]['controls'][i].setValidators([effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))]);
        this.chargeForm.get('diagnosis')['controls'][index]['controls'][i].updateValueAndValidity({ emitEvent: false });
      }
    }
  }
 }
 isDiagnosisListValid(){
  if(this.diagnosisListViewEnabled){
    let listViewDiagnosisLength = this.list_view_diagnosis_list.length;
    if(listViewDiagnosisLength>0){
      let diagnosis = this.list_view_diagnosis_list[0]; // Primary Diagnosis...
      let icd10_code = diagnosis['code']? diagnosis['code'] : diagnosis['icd10_code']? diagnosis['icd10_code'] : '';
      if(this.checkICDCodeInRange(icd10_code)){
        this.list_view_diagnosis_list[0]['invalidICDCodeRange'] = true;
      }else if(checkPrimaryICDCodeValidity(this.nonPrimaryICDList,false,icd10_code)){
        this.list_view_diagnosis_list[0]['invalidPrimaryICDCode'] = true;
      }
    }
    for(let i=0;i<listViewDiagnosisLength;i++){
      if(this.list_view_diagnosis_list[i]['invalid_code']){ 
        return false;
      }else if(this.list_view_diagnosis_list[i]['invalidICDCode'] || this.list_view_diagnosis_list[i]['invalidICDCodeRange'] || this.list_view_diagnosis_list[i]['invalidPrimaryICDCode']){ 
        return false;
      }
      // else if(this.list_view_diagnosis_list[i]['invalidUnspecifiedICDCode']){
      //   return false;
      // }
      else if(this.list_view_diagnosis_list[i]['effective_start_date'] && this.list_view_diagnosis_list[i]['effective_end_date']){
        let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
        let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
        if(this.list_view_diagnosis_list[i]['effective_end_date'] == '0000-00-00' ? formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(this.list_view_diagnosis_list[i]['effective_start_date'],'yyyy-MM-dd','en_US')
          : (formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(this.list_view_diagnosis_list[i]['effective_start_date'],'yyyy-MM-dd','en_US')
          && formatDate(dos_date_end,'yyyy-MM-dd','en_US') <= formatDate(this.list_view_diagnosis_list[i]['effective_end_date'],'yyyy-MM-dd','en_US'))){
            this.list_view_diagnosis_list[i]['invalidEffectiveDates'] = false;
          }else{
            this.list_view_diagnosis_list[i]['invalidEffectiveDates'] = true;
            this.chargeForm.get('list_diagnosis').setErrors({invalid_diagnosis_list:true});
            return false;
          }
      }
    }
    this.chargeForm.get('list_diagnosis').clearValidators();
    this.chargeForm.get('list_diagnosis').updateValueAndValidity();
    return true;
  }else{
    return true;
  }
 }
 checkDiagnosisListValidation(diagnosis){
    let icd10_code = diagnosis['code']? diagnosis['code'] : diagnosis['icd10_code']? diagnosis['icd10_code'] : '';
    let name : string = diagnosis['name']? diagnosis['name'] : '';
    if (icd10_code && (icd10_code.indexOf(' ') !== -1 || icd10_code.length > 8)) {
        diagnosis['invalidICDCode'] = true;
        diagnosis['invalidEffectiveDates'] = false;
        diagnosis['invalidUnspecifiedICDCode'] = false;
        diagnosis['invalidICDCodeRange'] = false;
        diagnosis['invalidPrimaryICDCode'] = false;
    }else if(this.list_view_diagnosis_list.length == 0 && this.checkICDCodeInRange(icd10_code)){
        diagnosis['invalidICDCode'] = false;
        diagnosis['invalidEffectiveDates'] = false;
        diagnosis['invalidUnspecifiedICDCode'] = false;
        diagnosis['invalidICDCodeRange'] = true;
        diagnosis['invalidPrimaryICDCode'] = false;
    }else if(this.list_view_diagnosis_list.length == 0 && checkPrimaryICDCodeValidity(this.nonPrimaryICDList,false,icd10_code)){
      diagnosis['invalidICDCode'] = false;
      diagnosis['invalidEffectiveDates'] = false;
      diagnosis['invalidUnspecifiedICDCode'] = false;
      diagnosis['invalidICDCodeRange'] = false;
      diagnosis['invalidPrimaryICDCode'] = true;
    }else if(diagnosis.effective_start_date && diagnosis.effective_end_date){
      diagnosis['invalidICDCode'] = false;
      diagnosis['invalidICDCodeRange'] = false;
      diagnosis['invalidUnspecifiedICDCode'] = false;
      diagnosis['invalidPrimaryICDCode'] = false;
      let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
      let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
      if(diagnosis.effective_end_date == '0000-00-00' ? formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(diagnosis.effective_start_date,'yyyy-MM-dd','en_US')
        : (formatDate(dos_date_start,'yyyy-MM-dd','en_US') >= formatDate(diagnosis.effective_start_date,'yyyy-MM-dd','en_US')
        && formatDate(dos_date_end,'yyyy-MM-dd','en_US') <= formatDate(diagnosis.effective_end_date,'yyyy-MM-dd','en_US'))){
          diagnosis['invalidEffectiveDates'] = false;
        }else{
          diagnosis['invalidEffectiveDates'] = true;
        }
    }
  }
  subscribeClaimStatusValue(){
    this.claimStatusValSubscription = this.form.claim_status.valueChanges.subscribe(
      value => {
        this.claimStatusFilteredList = this.claimStatusOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
        );
        if(value == '5' && this.isHoldClaimEnabled && this.isHoldReasonEnabled){
          this.form.hold_reason_id.setValidators([Validators.required]);
          this.form.hold_reason_id.setErrors({ required: true });
        }else{
          this.form.hold_reason_id.clearValidators();
        }
        this.form.hold_reason_id.updateValueAndValidity();
      }
    );
  }
  subscribeBillTypeValue(){
    this.billTypeValSubscription = this.form.bill_type.valueChanges.subscribe(
      value => {
        this.billTypesFilteredList = this.billTypesOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
        );
      }
    );
  }
  subscribePOSValue(){
    this.posValSubscription = this.form.place_of_service_id.valueChanges.subscribe(
      value => {
        this.posCodeFilteredList = this.posCodeOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
        );
      }
    );
  }
  keep_institutional_payer_alert_patient = false;
  openAddInstitutionalChargeForm() {
    this.keep_institutional_payer_alert_patient = true;
    if(this.modalRef){
      this.modalRef.close();
    }
    if(this.isFromPatientModule){
      this.router.navigate(['/patient/'+ this.form.pid.value +'/billing/add-institutional-charge']);
    }
    else{
      this.router.navigate(['/billing/add-institutional-charge']);
    }
  }
  openAddProfessionalChargeForm() {
    this.keep_institutional_payer_alert_patient = true;
    if(this.modalRef){
      this.modalRef.close();
    }
    if(this.isFromPatientModule){
      this.router.navigate(['/patient/'+ this.form.pid.value +'/billing/add-charge']);
    }
    else{
      this.router.navigate(['/billing/add-charge'],{queryParams : {converted_from_inst_to_prof : true}});
    }
  }
  hippaReferralCodes = [];
  getHIPPAReferralCodes(){
    var paramObj = {params : {
      cache:true
    }}
    this.hippaReferralCodes = [];
    this.billingService.getHIPPAReferralCodeListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.hippaReferralCodes = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

    openSyncInsurancesPopup(popupRef){
      if(this.selectedInsuranceObject.length>0 && (this.form.responsible_party.value && this.form.responsible_party.value !='PA')){
       this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title'  , keyboard : true,windowClass: 'max-modal-window' , size:'lg'});
      }else{
       this.toasterService.info('Please Select Insurance Plan');
      }
    }

    openAuditLog(popupRef){
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    } 
    patchOtherDates(pid){
      var paramObj = { params: { pid:pid,is_active:true } };
      this.patientService.getPatientOtherDates(paramObj).subscribe(
        (res) => {
          var response = res["response"];
          if (response.code == 0) {
            console.log(response.data);
            let data=response.data.length>0?response.data[0]:'';
            if(data!=''){
                for (let key in data.PatientOtherDates) {
                  if ( key != "accident_state" &&
                      key != "accident_type" &&
                      key != "is_active" &&
                      key != "pid" &&
                      key != "id" &&
                      key != "created" &&
                      key != "created_by" &&
                      key != "updated" &&
                      key != "updated_by" &&
                      key != "practice_id") {
                      data.PatientOtherDates[key] = this.shareData.convertDate(this.dateParser.parse(data.PatientOtherDates[key]));
                      data.PatientOtherDates[key] = this.dateParser.parse(data.PatientOtherDates[key]);
                  } else {
                      data.PatientOtherDates[key] = data.PatientOtherDates[key];
                  }
              this.otherDatesForm.patchValue(data.PatientOtherDates);
              }
            }  
          } else {
            this.toasterService.error(response.msg);
          }
        },
        (err) => {
          this.toasterService.error(err.message);
        }
      );
    }
    checkDiagnosisCodeValidityFromIMO(){
      let listViewDiagnosisLength = this.list_view_diagnosis_list.length;
      let codesArr = [];
      let codesStr = "";
      for(let j=0;j<listViewDiagnosisLength;j++){
        if(this.list_view_diagnosis_list[j]['code']){
          codesArr.push(this.list_view_diagnosis_list[j]['code']);
        }else if(this.list_view_diagnosis_list[j]['icd10_code']){
          codesArr.push(this.list_view_diagnosis_list[j]['icd10_code']);
        }
      }
      codesStr = codesArr.join(',');
      if(codesStr){
        let payload = {
          icd_10_codes : codesStr
        }
        let dos_date = this.chargeForm.get('dos_date').value;
        if(dos_date && typeof dos_date == 'object'){
          dos_date = this.shareData.convertDate(dos_date);
        }
        payload['dos'] = dos_date;
        this.shareData.showHideLoader('show');
        this.settingService.checkICD10CodeValidity(payload).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            let invalid_codes = response.data;
            let isInvalid = false;
            for(let i=0;i<invalid_codes.length;i++){
              for(let j=0;j<listViewDiagnosisLength;j++){
                if((invalid_codes[i]['code'] == this.list_view_diagnosis_list[j]['code']) || (invalid_codes[i]['code'] == this.list_view_diagnosis_list[j]['icd10_code'])){
                  this.list_view_diagnosis_list[j]['invalid_code'] = true;
                  isInvalid = true;
                  break;
                } 
              }
            }
            if(isInvalid){
              this.chargeForm.get('list_diagnosis').setErrors({invalid_diagnosis_list:true});
            }
          }else{
            this.toasterService.error(response.msg)
          }
          
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.error?err.error.message : err['message']);
        });
      }
    }
    filteredPpsRelatedGcodes(ChargeProcedure,cpt){
      const filteredArray = [];
      for (let i = 0; i < ChargeProcedure.length; i++) {
        var cptObj = ChargeProcedure[i];
        if (cptObj.cpt_code && cptObj.cpt_code.cptRelatedGcode == cpt && cptObj.cpt_code.is_pps_code) {
          filteredArray.push(cptObj);
        }
      }
      return filteredArray;
    }
    setPpsGcodesIds(chargeProcedure,callFromSaveResponse:boolean=false){
      console.log('before Save ID',chargeProcedure);
      if(this.charge_procedure && this.charge_procedure.gcodePpsCombination){
          this.charge_procedure.gcodePpsCombination = this.charge_procedure.gcodePpsCombination.filter(obj => {
          const keyValue = Object.keys(obj)[0];
          return chargeProcedure.some(item => item.cpt == keyValue);
        });
      }
      if(callFromSaveResponse){
        for(let i=0;i<this.CPTControlsArr.length;i++){
          var cptArray = this.CPTControlsArr.at(i).value;
          for(let j=0;j<chargeProcedure.length;j++){
            var proObj=chargeProcedure[j];
            let index=this.CPTControlsArr.controls.findIndex(element =>element.get("id").value == proObj.id);
            if(this.componentName=='eSuperBill'){
              if(cptArray.cpt_code == proObj.cpt && index==-1){
                this.CPTControlsArr.at(i).get('id').setValue(proObj.id);
                break;
              }
            }else if(this.componentName=='charge'){
              if(cptArray.cpt_code == proObj.cpt && !cptArray.id && index==-1){
                this.CPTControlsArr.at(i).get('id').setValue(proObj.id);
                break;
              }
            }
          }
        }
      }
      if(this.charge_procedure && this.charge_procedure.gcodePpsCombination && this.charge_procedure.gcodePpsCombination.length>0){
         for(let i=0;i<chargeProcedure.length;i++){
            let cptObj = chargeProcedure[i];
            for(let j=0;j<this.charge_procedure.gcodePpsCombination.length;j++){
              const key = Object.keys(this.charge_procedure.gcodePpsCombination[j]);
              if(key[0]==cptObj.cpt){
                this.charge_procedure.gcodePpsCombination[j]['id']=cptObj.id;
                break;
              }
            }
          }
          for(let j=0;j<this.charge_procedure.gcodePpsCombination.length;j++){
            const key = Object.keys(this.charge_procedure.gcodePpsCombination[j]);
            let filteredPpsRelatedGcodes = this.filteredPpsRelatedGcodes(chargeProcedure,key[0]); 
            let filteredPpsRelatedCominations = this.charge_procedure.gcodePpsCombination[j][key[0]];
            for(let k=0;k<filteredPpsRelatedGcodes.length;k++){
              let obj = filteredPpsRelatedGcodes[k];
              for(let q=0;q<filteredPpsRelatedCominations.length;q++){
                let gcode = filteredPpsRelatedCominations[q].gcode;
                if(gcode == obj.cpt){
                  this.charge_procedure.gcodePpsCombination[j][key[0]][q].id=obj.id;
                }
              }
            }
          }
          this.charge_procedure.gcodePpsCombination = this.charge_procedure.gcodePpsCombination.filter(obj => obj.id !== '');
      }
      console.log('After Save ID',this.charge_procedure.gcodePpsCombination);
    }
    arrangeArrayByPPSCode(chargeProcedureArray) {
      chargeProcedureArray.sort((a, b) => {
        const isPPSCodeA = a.cpt_code.is_pps_code;
        const isPPSCodeB = b.cpt_code.is_pps_code;

        // True values (is_pps_code = true) come first
        if (isPPSCodeA && !isPPSCodeB) {
          return -1;
        }
        // False values (is_pps_code = false) come last
        if (!isPPSCodeA && isPPSCodeB) {
          return 1;
        }
        // For equal values or when both are true/false, maintain the original order
        return 0;
      });

      return chargeProcedureArray;
    }
    getInsurancePaymentIds(id){
      var paramObj = {
        params: {
          billing_charge_id: id,
        }
      }
      this.insurancePaymentsID = [];
      this.billingService.searchInsurancePaymentList(paramObj).subscribe(res => {
        var response = res['response'];
          if (response.code == 0) {
            if (response.data && response.data.length>0) {
              this.insurancePaymentsID = response.data;
            }
          }
      }, err => {
        this.toasterService.error(err.message);
      });
    }
    setPOSCodeForCommercialPayerForSMC(){
      var selectedValues = this.form.insurance_name.value;
      let responsibe_party = this.form.responsible_party.value;
      let encounter_visit_type = this.form.encounter_visit_type.value;
        for (let i in selectedValues) {
          if (selectedValues[i].type == responsibe_party) {
              if((selectedValues[i]['category_title'] && selectedValues[i]['category_title'].toLowerCase() == "commercial")){
                if(encounter_visit_type && (encounter_visit_type.toLowerCase().indexOf('telehealth')>-1 || encounter_visit_type.toLowerCase().indexOf('telemedicine')>-1)){
                  this.form.place_of_service_id.setValue('2');
                  this.POSChange('2');
                }else{
                  this.form.place_of_service_id.setValue('11');
                  this.POSChange('2');
                }
              }
            break;
          }
        }
    }

    get IS_SMC_PRACTICE(){
      if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='165')){
        return true;
      }else{
        return false;
      }
    }

    get IS_BANGALI_PRACTICE(){
      if(((environment.name == 'qa' || environment.name == 'local') && this.current_practice_id=='102')){
        return true;
      }else{
        return false;
      }
    }

    get IS_DNG_PRACTICE(){
      if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='450')){
        return true;
      }else{
        return false;
      }
    }

    setReferringProviderAgainstLabCodes(){
        if(this.miscForm.get('supervising_provider').value){
          this.attachProviderAsReferring(this.miscForm.get('supervising_provider').value);
        }
        else if(this.form.rendering_provider_id.value){
          this.attachProviderAsReferring(this.form.rendering_provider_id.value);
        }
    }
    attachProviderAsReferring(id){
      let data = {
        params:{
          user_id:id,
          type : 'referring'
        }
      }
      this.settingService.attachProviderAsReferring(data).subscribe(res => {
        if(res['response']['code'] == 0){
          let data = res['response']['data'];
          if(data){
            this.form.referring_provider_id.setValue(data.id, { emitEvent: false });
            this.form.referring_provider_name.setValue(data.name, { emitEvent: false });
          }
        }
      });
    }
    sortArrayByType(arr: any[]): any[] {
      const typeOrder = { 'PA': 0, 'P': 1, 'S': 2, 'T': 3, 'A': 4, 'B': 5, 'C': 6, 'D': 7, 'E': 8, 'F': 9, 'G': 10, 'H': 11 };
        return arr.sort((a, b) => {
          const typeA = a.type ? a.type : '';
          const typeB = b.type ? b.type : '';
          return typeOrder[typeA] - typeOrder[typeB];
        });
    }
    arePreviousPrioritiesPresent() {
      let selectedPriority = this.form.responsible_party.value;
      const typeOrder = { 'PA': 0, 'P': 1, 'S': 2, 'T': 3, 'A': 4, 'B': 5, 'C': 6, 'D': 7, 'E': 8, 'F': 9, 'G': 10, 'H': 11, 'U': 12 };
      let index = typeOrder[selectedPriority]? typeOrder[selectedPriority] - 1 : 0;
      let priorityToCheck = '';
      let priorityFound = false;
      if(index>=1){
        for(let i=index; i >=1; i--){
          priorityToCheck = '';
          priorityFound = false;
          for(let k in typeOrder){
            if(typeOrder[k] == i){
              priorityToCheck = k;
              break;
            }
          }
          for (let j = 0; j < this.insuranceRelationList.length; j++) {
            if(this.insuranceRelationList[j]['option_id'] == priorityToCheck){
              priorityFound = true;
              break;
            }
          }
          if(!priorityFound){
            break;
          }
        }
        if(!priorityFound && priorityToCheck){
          for(let i=0;i<this.claimInsuranceList.length;i++){
            if(this.claimInsuranceList[i]['option_id'] == priorityToCheck){
              return {isValid : false,title : this.claimInsuranceList[i]['title']};
            }
          }
        }
        return {isValid : true,title : ''};
      }else{
        return {isValid : true,title : ''};
      }
    }

    getPatientLatestAdmissionInfo(pid){
      var paramObj = {
        params: {
          pid: pid,
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.getPatientLatestAdmissionInfo(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if (response.code == 0) {
            if (response.data && response.data.latest_admission) {
              this.patientHeaderInfo['latest_admission'] = response.data.latest_admission;
            }
          }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }

    isEmpty(obj): boolean {
        return Object.keys(obj).length === 0;
    }
  deleteClaim(claim,popupRef)
  {
    var paramObj = { id : claim.batch_id };
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res =='delete'){
        this.shareData.showHideLoader('show');
        this.batchService.remove837BatchClaimFile(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            this.billing_claimsList = this.billing_claimsList.filter(obj => obj.id != claim.id);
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

  bindLocationSelectionFn = (item, selected) => {
    if(selected && item && selected.id == item.id ){
      return true;
    }else{
      return false;
    }
  }
  subscribeLocationIDValue(){
    let selfObj = this;
    this.locationIdValSubscription = this.form.location_id.valueChanges.subscribe(
      value => {
        var loc_id = value && value.id?value.id : value;
        if(loc_id!='' && loc_id!='0'){
          // console.log("Inside filtered POS:")
          // console.log(selfObj.isDental)
          // console.log(selfObj.isInstitutionalCharge)
          // console.log(selfObj.IS_BANGALI_PRACTICE)
          // console.log(selfObj.IS_SMC_PRACTICE)
          // console.log(selfObj.hospitalLocationIds.includes(loc_id))
          if (!selfObj.isDental && !selfObj.isInstitutionalCharge && (selfObj.IS_BANGALI_PRACTICE || selfObj.IS_SMC_PRACTICE) && selfObj.hospitalLocationIds.includes(loc_id)){
              
              selfObj.posCodeFilteredList = selfObj.posCodeOriginalList = selfObj.posCodeFullList.filter(obj => selfObj.posAgainstHospitalLocations.includes(obj.option_id));
          }else {
            selfObj.posCodeFilteredList = selfObj.posCodeOriginalList = [...selfObj.posCodeFullList];
          }
        }
      }
    );
  }
  claimErrorMessage(claim){
    let claimError = claim[0] ? claim[0]: null;
    if(claimError){
      return claimError;
    }
  }
  alternateClaimNo(claim){
   let claimNo = claim.alternate_claim_no>0 ? 'Encounter ID: ' + claim.alternate_claim_no : null;
   return claimNo;
  }

  validateConditionalCode(){
    let conditionCodeInvalid = false;
    if(this.isInstitutionalCharge && this.BillingChargeConditionCode.length<= 0){
      this.chargeForm.controls.ChargeProcedure['controls'].forEach(cpts => {
        let cpt_code = cpts.controls['cpt_code'].value;
        if (cpt_code && this.claimScrubberService.flu_vaccine_code().includes(cpt_code)) {
          conditionCodeInvalid = true;
          return false;
          
        }
      });
    }
    if(conditionCodeInvalid){
      this.form.code.setErrors({ 'required': true });
      this.form.code.updateValueAndValidity();
      this.current_tab = 'condition-code';
      this.ub04CodeSubmitted = true;
      this.toasterService.error("Atleast One Condition code is required for flu vaccine code.")
      return false;
    }else{
      return true;
    }
  }
  taskModalRef;
  selectedTaskID : string = '';
  selectedPatientObj = {selectedPid:'',selectedObj:[],location_id:''};
  openAddTaskPopup(popupRef,taskID = ''){
    if(this.chargeForm.controls['patient_name'].value){
      this.selectedPatientObj.selectedObj[0]=this.chargeForm.controls['patient_name'].value;
    }else{
      this.selectedPatientObj.selectedObj = [];
    }   
    this.selectedPatientObj.location_id=this.form.location_id.value;
    this.selectedPatientObj.selectedPid =  this.chargeForm.controls['pid'].value?this.chargeForm.controls['pid'].value:'';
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
  getResponsiblePlan(){
    var selectedValues = this.form.insurance_name.value;
    let responsibe_party = this.form.responsible_party.value;
    let responsible_plan = '';
    for (let i in selectedValues) {
      if (selectedValues[i].type == responsibe_party) {
        responsible_plan = selectedValues[i];
        break;
      }
    }
    return responsible_plan;
  }
  checkProfToInstChargePayerAlertError(isFromSave=false){
    this.isProfessionalToInstChargePayerSaveAlert=false;
    this.isProfessionalToInstChargePayerAlertMsg = "Selected payer belongs to Medicare products (Traditional, HMO, PPO).";

    if(!this.isInstitutionalCharge && !this.isDental && this.componentName == 'charge' && this.isInstitutional){
      let responsible_plan = this.getResponsiblePlan();
      let category_title = '';
      let financial_clause = '';
      let locationObj = this.form.location_id.value;
      let location_id = locationObj && locationObj['id']? locationObj['id'] : locationObj;
      if(responsible_plan && responsible_plan['category_title']){
        category_title = responsible_plan['category_title'].toLowerCase();
      }else if(responsible_plan && responsible_plan['category_name']){
        category_title = responsible_plan['category_name'].toLowerCase();
      }
      if(responsible_plan && responsible_plan['financial_clause']){
        financial_clause = responsible_plan['financial_clause'].toLowerCase();
      }
      if(this.view == 'template' && (category_title &&  category_title == "medicare") && (financial_clause.indexOf('medicare managed care')>-1 || financial_clause.indexOf('traditional medicare')>-1)){
        if(((environment.name == 'local' && this.current_practice_id == '102') || (environment.name == 'production' && this.current_practice_id == '165'))){
          if(this.modalRef){
            this.modalRef.close();
          }
          if(this.hospitalLocationIds.includes(location_id) || this.posAgainstHospitalLocations.includes(this.location_pos_code)){
            return false;
          }
          if(isFromSave){
            this.isProfessionalToInstChargePayerSaveAlert= true;
            this.modalRef = this.modalService.open(this.professionalToInstChargePayerAlert);
            return true;
          }else{
            if(!this.chargeID){
              this.modalRef = this.modalService.open(this.professionalToInstChargePayerAlert);
              this.isProfessionalToInstChargePayerSaveAlert= false;
              return true;
            }
          }
          return false;
        }else{
          return false;
        }
      }else if(this.view == 'template' && responsible_plan && responsible_plan['plan_type'] == '4'){
        this.isProfessionalToInstChargePayerAlertMsg = "Selected payer belongs institutional.";
        if(this.modalRef){
          this.modalRef.close();
        }
        if(isFromSave){
          this.isProfessionalToInstChargePayerSaveAlert= true;
          this.modalRef = this.modalService.open(this.professionalToInstChargePayerAlert);
          return true;
        }else{
          if(!this.chargeID){
            this.modalRef = this.modalService.open(this.professionalToInstChargePayerAlert);
            this.isProfessionalToInstChargePayerSaveAlert= false;
            return true;
          }
        }
        return false;
      }else{
        return false;
      }
    }else if(this.isInstitutionalCharge && !this.isDental && this.componentName == 'charge' && this.isInstitutional){
      let responsible_plan = this.getResponsiblePlan();
      if(this.view == 'template' && responsible_plan && responsible_plan['plan_type'] == '1'){
        if(this.modalRef){
          this.modalRef.close();
        }
        if(isFromSave){
          this.isProfessionalToInstChargePayerSaveAlert= true;
          this.modalRef = this.modalService.open(this.InstToprofessionalChargePayerAlert);
          return true;
        }else{
          if(!this.chargeID){
            this.modalRef = this.modalService.open(this.InstToprofessionalChargePayerAlert);
            this.isProfessionalToInstChargePayerSaveAlert= false;
            return true;
          }
        }
        return false;
      }
      return false;
    } else{
      return false;
    }
  }
  excellencePracticeSupervisingProviderCheck(){
    let renderingId = this.chargeForm.controls['rendering_provider_id'].value;
    if(!this.chargeID && renderingId && this.excellencePracticeRenderingIds.includes(renderingId.toString())){
      this.miscForm.get('supervising_provider').setValue('96736',{emitEvent : false});
      this.miscForm.get('supervising_provider_name').setValue('Husam Eddin',{emitEvent : false});
    }
  }
  @ViewChild('bulkStatusUpdatePopup') bulkStatusUpdatePopup;
  openBulkChargeStatusPopup(){
    this.getFollowUpActionsUtility();
    this.updateBillingChargeStatusesForm.get('billing_claim_status').setValue('5');
    this.updateBillingChargeStatusesForm.get('billing_claim_status').disable();
    this.chargeStatusFormSubmitted = false;
    this.modalRef = this.modalService.open(this.bulkStatusUpdatePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }

  updateChargeStatus(id=''){
    return new Promise((resolve, reject) => {
    let charges = [];
    if(id){ 
      charges.push({
        billing_charge_id : id
      });
    }
    if(charges.length>0){
      this.updateBillingChargeStatusesForm.get('biling_charges').setValue(charges);
      this.chargeStatusFormSubmitted = true;
      if(this.updateBillingChargeStatusesForm.valid){
        var obj = Object.assign({}, this.updateBillingChargeStatusesForm.getRawValue());
        this.shareData.showHideLoader('show');
        this.billingService.updateClaimStatusesInBulk(obj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            this.toasterService.success("Claim statuses updated successfully.");
            this.isAssignUserErrorExist=false;
            if(this.modalRef){
              this.modalRef.close();
            }
            resolve(response);
          }else{
            this.toasterService.error(response.msg);
            this.shareData.showHideLoader('hide');
            resolve(response);
          }
        },err=>{
          this.toasterService.error(err.message);
          resolve(err);
        })
      }
    }
   })
  }

  getFollowUpActionsUtility(){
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

  /**************************************************
          HOLD CLAIM STATUS SUBSCRIPTION
  **************************************************/

  isholdClaimEnabledSubscription : Subscription;
  subscribeHoldClaimSubscribtion(){
    this.isholdClaimEnabledSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
      if(obj){
        this.isHoldClaimEnabled = obj['is_hold_claim_assignment']?obj['is_hold_claim_assignment']:false;
        this.isHoldReasonEnabled = obj['is_required_hold_reason']?obj['is_required_hold_reason']:false;
        this.isSaveFollowUpNoteWithChargeEnabled = obj['charge_with_followup_note']?obj['charge_with_followup_note']:false;
      }
    })
  }
  checkICDCodeInRange(primaryICDCode) {
    const icd10Ranges = [
        ['V00', 'V99'],
        ['W00', 'W74'],
        ['W85', 'W99'],
        ['X00', 'X08'],
        ['X10', 'X19'],
        ['X30', 'X39'],
        ['X50', 'X50'],
        ['X52', 'X58'],
        ['X71', 'X83'],
        ['X92', 'X99'],
        ['Y00', 'Y09'],
        ['Y21', 'Y33'],
        ['Y35', 'Y38'],
        ['Y62', 'Y84'],
        ['Y90', 'Y99'],
    ];
    primaryICDCode = primaryICDCode.substring(0,3);
    for (const range of icd10Ranges) {
        if (primaryICDCode >= range[0] && primaryICDCode <= range[1]) {
            return true;
        }
    }
    return false;
  }
  has_only_99999_cptCode(){
    let formObj = this.chargeForm.getRawValue();
    let chargeProcedures = formObj.ChargeProcedure.filter(obj => obj.cpt_code != '');
    return chargeProcedures.length == 1 && chargeProcedures[0].cpt_code == '99999';
  }
  getLevelOfCarePOSCode(){
    let self = this;
    let pid = this.form.pid.value;
    let dos_date = null;
    let encounter_id = "";
    this.level_of_care_pos_code = null;
    
    if(this.componentName == 'eSuperBill'){
      dos_date = this.form.encounter_date.value? this.shareData.convertDate(this.form.encounter_date.value) : null;
      dos_date = dos_date? dos_date.split(" ")[0] : dos_date;
      encounter_id = this.form.encounter_id.value;   
    }else{
      dos_date = this.form.dos_date.value?this.shareData.convertDate(this.form.dos_date.value) : null;
    }
   
    if(pid && !this.chargeID && (dos_date || encounter_id) && this.current_practice_id != PRACTICEIDs.SUMMIT_MEDICAL_CONSULTANT && 
    this.current_practice_id != PRACTICEIDs.SUMMIT_MEDICAL_CAROLINAS && this.current_practice_id != PRACTICEIDs.SUMMIT_MEDICAL_HOSPITALIST){
      let paramObj = {
        params : {
          pid : pid
        }
      }
      if(dos_date){
        paramObj.params['dos'] = dos_date;
      }
      if(encounter_id){
        paramObj.params['encounter_id'] = encounter_id;
      }
      this.shareData.showHideLoader('show');
      this.billingService.getLevelOfCareByDOS(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
  
        if(response.code == 0){
          if(response.data){
            let pos_code = response.data['option_id'];
            let checkIfPOSCodeExistInList = self.posCodeFilteredList.filter(p => p.option_id == pos_code).map(p => p.option_id)[0];

            self.level_of_care_pos_code = checkIfPOSCodeExistInList? checkIfPOSCodeExistInList : null;
            if(self.level_of_care_pos_code){
              this.setPlaceOfServiceCode(self.level_of_care_pos_code,'level-of-care')
            }
          }
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.error.message);
      })
    }
    
  }
  getHoldClaimReasonUtilities() {
    var paramObj = { params : {is_ipms : true}};

    this.settingService.getHoldClaimReasonUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.holdClaimReasonOriginalList = response.data;
        this.holdClaimReasonFilteredList = [...this.holdClaimReasonOriginalList];
        //do this to filter Hold Claim Reason Lookup data on first load(add case)
        this.form.hold_reason_id.setValue(this.form.hold_reason_id.value);
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  subscribeHoldClaimReasonValue(){
    this.holdClaimReasonValSubscription = this.form.hold_reason_id.valueChanges.subscribe(
      value => {
        this.holdClaimReasonFilteredList = this.holdClaimReasonOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
        );
      }
    );
  }
  claimStatusChange(claimStatus){
    if(claimStatus == '5' && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE)){
        this.form.is_hold_claim.setValue(true);
        this.onChangeHoldClaimFlag(true);
    }
  }
  onChangeHoldClaimFlag(is_force_hold_claim=false){
    if(is_force_hold_claim && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE)){
      this.form.claim_status.setValue('5');
      this.form.claim_status.disable();
    }else{
      this.form.claim_status.enable();
    }
    
  }
  checkGenerateClaimConditions(): boolean {
    return (
      this.GenerateClaimForStatus.indexOf(this.originalChargeData.claim_status) >= 0 &&
      this.check_is_hold_claim_value() &&
      (this.originalChargeData.plan_balance > 0) &&
      (this.originalChargeData.responsible_party != 'PA') &&
      (this.originalChargeData.claim_amount > 0) &&
      (this.originalChargeData.location_id) &&
      (this.originalChargeData.billing_provider_id) &&
      (this.originalChargeData.is_electronic_claim)
    );
  }
  checkGenerateHcfaUb04Conditions(): boolean {
    return (
      this.GenerateClaimForStatus.indexOf(this.originalChargeData.claim_status) >= 0 &&
      this.check_is_hold_claim_value() &&
      (this.originalChargeData.plan_balance > 0) &&
      (this.originalChargeData.responsible_party != 'PA') &&
      (!this.originalChargeData.is_electronic_claim)
    );
  }
  check_is_hold_claim_value(): boolean {
    // If practice is not DNG, we ignore is_hold_claim
    if (!this.IS_BANGALI_PRACTICE && !this.IS_DNG_PRACTICE) {
      return true; 
    }
    return !this.originalChargeData.is_hold_claim;
  }
  fillOriginalChargeData(data){
    this.originalChargeData = {
    claim_status: data.billing_claim_status,
    is_hold_claim: data.is_hold_claim,
    plan_balance: data.plan_balance,
    patient_balance: data.patient_balance,
    responsible_party: data.responsible_party,
    claim_amount: data.claim_amount,
    location_id: data.location_id,
    billing_provider_id: data.billing_provider_id,
    is_electronic_claim: data.is_electronic_claim,
    responsible_insurance_id : data.responsible_insurance_id,
    total_charge_amount : data.total_charge_amount,
    insurance_name : data.insurance_name
    };
  }
  
  setPlaceOfServiceCode(pos_code,change_by,is_set_pos = null,use_pos_id = null,loc_id=null){
    let plan_location_pos_code = this.getPlanLocationPOSCode();
    let location_id = (this.form.location_id.value && this.form.location_id.value.id)? this.form.location_id.value.id : this.form.location_id.value;
    loc_id = loc_id? loc_id : location_id;
    let pos_code_option_id = null
    if (use_pos_id) {
      pos_code_option_id = this.posCodeFilteredList.filter(p => p.id == pos_code).map(p => p.option_id)[0];
    } else {
      pos_code_option_id = pos_code;
    }
    if(change_by == 'on-location-change'){
      console.log("Place of Service changed by:",change_by);
      if(is_set_pos && !this.chargeID){
        if(plan_location_pos_code){
          this.form.place_of_service_id.setValue(plan_location_pos_code);
          this.POSChange(plan_location_pos_code);
        }else{ 
          this.location_pos_code = null;
          if(!this.cpt_pos_code){
            this.form.place_of_service_id.setValue(null);
          }
        }
      }
    }else if(change_by == 'on-location-change-api-response'){
      console.log("Place of Service changed by:",change_by);
      if (is_set_pos && (!this.chargeID || (this.chargeID && (
        this.current_practice_id == PRACTICEIDs.SUMMIT_MEDICAL_CAROLINAS || 
        this.current_practice_id == PRACTICEIDs.SUMMIT_MEDICAL_CONSULTANT|| 
        this.current_practice_id == PRACTICEIDs.SUMMIT_MEDICAL_HOSPITALIST)))) {
        if(plan_location_pos_code){
          this.form.place_of_service_id.setValue(plan_location_pos_code);
          this.POSChange(plan_location_pos_code);
        }else {
          pos_code_option_id = pos_code_option_id ? pos_code_option_id : null;
          this.location_pos_code = pos_code_option_id;
          if(!this.cpt_pos_code){
            this.form.place_of_service_id.setValue(pos_code_option_id);
          }else{
            let checkIfPOSCodeExistInList = this.posCodeFilteredList.filter(p => p.option_id == this.cpt_pos_code).map(p => p.option_id)[0];
            if(!checkIfPOSCodeExistInList){
              this.form.place_of_service_id.setValue(pos_code_option_id);
            }
          }
          this.POSChange(pos_code_option_id);
        }
      }
    }else if(change_by == 'on-hospital-location-change'){
      console.log("Place of Service changed by:",change_by);

      if (!this.isDental && !this.isInstitutionalCharge && (this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE) && this.hospitalLocationIds.includes(loc_id)){
        if(pos_code_option_id){
          this.hospital_location_pos = pos_code_option_id;
          this.form.place_of_service_id.setValue(pos_code_option_id);
          this.POSChange(pos_code_option_id);
        }
      }
    }else if(change_by == 'on-insurance-relation-change'){
      console.log("Place of Service changed by:",change_by);
      if(plan_location_pos_code){
        this.form.place_of_service_id.setValue(plan_location_pos_code);
        this.POSChange(plan_location_pos_code);
      }
    }else if(change_by == 'get-location-by-id'){
      console.log("Place of Service changed by:",change_by);
     
      if(!this.chargeID && plan_location_pos_code){
        this.form.place_of_service_id.setValue(plan_location_pos_code);
        this.POSChange(plan_location_pos_code);
      }else if(this.form.place_of_service_id && !this.form.place_of_service_id.value){
        let pos_code_option_id = this.posCodeFilteredList.filter(p => p.id == pos_code).map(p => p.option_id)[0];
        this.location_pos_code = pos_code_option_id;
        if(!this.cpt_pos_code && !this.chargeID){
          this.form.place_of_service_id.setValue(pos_code_option_id);
        }
      }
    }else if(change_by == 'on-cpt-code-change'){
      console.log("Place of Service changed by:",change_by);
      if(is_set_pos && (!this.chargeID || ((environment.name == 'local' || environment.name == 'qa') && this.current_practice_id=='102') || ((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='165'))){
        if(pos_code){
          this.form.place_of_service_id.setValue(pos_code);
          this.POSChange(pos_code);
        }else if(plan_location_pos_code){
          this.form.place_of_service_id.setValue(plan_location_pos_code);
          this.POSChange(plan_location_pos_code);
        }else if(!this.cpt_pos_code){
          if(this.location_pos_code){
            this.form.place_of_service_id.setValue(this.location_pos_code);
            this.POSChange(this.location_pos_code);
          }
        }else{
          let pos = null;
          let checkIfPOSCodeExistInList = this.posCodeFilteredList.filter(p => p.option_id == this.cpt_pos_code).map(p => p.option_id)[0];
          if(!checkIfPOSCodeExistInList && this.location_pos_code){
            pos = this.location_pos_code;
            this.form.place_of_service_id.setValue(this.location_pos_code);
          }else{
            pos = this.cpt_pos_code;
            this.form.place_of_service_id.setValue(this.cpt_pos_code);
          }
          this.POSChange(pos);
        }
      }
    }else if(change_by == 'pos-for-commercial-payer'){
      console.log("Place of Service changed by:",change_by);
      if(this.componentName=='charge' && this.bill_ID && !this.chargeID && !this.isInstitutionalCharge 
      && ((environment.name == 'qa' && this.current_practice_id=='102') || (environment.name == 'production' && this.current_practice_id=='165'))
      ){
        this.setPOSCodeForCommercialPayerForSMC();
      }
    }else if(change_by == 'level-of-care'){
      console.log("Place of Service changed by:",change_by);
      this.form.place_of_service_id.setValue(pos_code);
    }else if(change_by == 'edit-charge'){
      this.form.place_of_service_id.setValue(pos_code);
    }
  }
  nonPrimaryICDList = [];
  getNonPrimaryICDList() {
    var paramObj = { params : {is_ipms : true}};
    this.nonPrimaryICDList = [];
    this.settingService.getNonPrimaryDiagnosisListUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.nonPrimaryICDList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  syncBillingChargeInsurance() : Observable<any>  {
    let current_responsible = this.form.responsible_party.value;
    
    if(this.insurancePaymentsID.length>0 && this.current_practice_id == PRACTICEIDs.D_AND_G_MEDICAL && current_responsible != 'P'){
      let charge_insurances = this.form.insurance_name.value;
      for(let i in charge_insurances){
        this.shareData.addInsurancePriorityOrder(charge_insurances[i]);
      }
      this.shareData.sortInsuranceRelationByPriorityOrder(charge_insurances);
      let nextResponsibleIndex = -1;
      let zeroTransferAmountExist = false;
      for(let i=0;i<this.insurancePaymentsID.length;i++){
        for(let j=0;j<charge_insurances.length;j++){
          if(charge_insurances[j]['id'] == this.insurancePaymentsID[i]['insurance_id']){
            if(this.insurancePaymentsID[i]['payment_by_transfer_amount']>0){
              if((j+1) > nextResponsibleIndex){  //Just to calculate higher index w.r.t insurance payment ids
                nextResponsibleIndex = j + 1;
              }
              break;
            }else{
              nextResponsibleIndex = -1;
              zeroTransferAmountExist = true;
            }

          }  
        }
      }
      let insuranceChangeOccured = true;
      if(charge_insurances[nextResponsibleIndex]){
        let next_resp_ins_id = charge_insurances[nextResponsibleIndex]['id'];
        if(this.originalChargeData.insurance_name && this.originalChargeData.insurance_name.length>0){
          let prev_saved_insurances = this.originalChargeData.insurance_name;
          for(let i=0; i<prev_saved_insurances.length;i++){
            if(prev_saved_insurances[i]['id'] == next_resp_ins_id){
              insuranceChangeOccured = false;
              break;
            }
          }
        }

      }
      if(this.componentName == 'charge' && 
        this.chargeID && 
        ((this.originalChargeData.responsible_party != "PA" && this.originalChargeData.plan_balance > 0) ||
         (this.originalChargeData.responsible_party == "PA" && this.originalChargeData.patient_balance > 0)) &&
        this.originalChargeData.claim_status != '22' &&
        insuranceChangeOccured &&
        !zeroTransferAmountExist
        ){

          if(!charge_insurances[nextResponsibleIndex]){
            let lookupList = this.insurance_search_component.insuranceLookupList;
            let patientResponsibleObj = null;
            for(let i=0;i<lookupList.length;i++){
              if(lookupList[i]['id'] == -1){
                patientResponsibleObj = lookupList[i];
                break;
              }
            }
            if(patientResponsibleObj){
              this.insurance_search_component.addInsurance(patientResponsibleObj);
              this.insurance_search_component.onInsuranceChange([patientResponsibleObj],true);
              // let arr = [];
              // arr.push({
              //   id: -1,
              //   insurance_type: "Patient",
              //   plan_id: -1,
              //   plan_name: "Patient",
              //   plan_type: "",
              //   self_pay: "1",
              //   type: "PA",
              //   insurance_id: "-1"
              // });
              // this.form.insurance_name.setValue(arr);
              // this.form.responsible_party.setValue("PA");
              // chargeObj['insurance_name'] = [patientResponsibleObj];
              // chargeObj['insurances'] = -1;
              // chargeObj['responsible_party'] = "PA";
              // chargeObj['claim_status'] = "1";
              // chargeObj['billing_claim_status'] = "1";
            }
          }
          let postObj = {
            billing_charge_id : this.chargeID,
            active : true,
            insurance_id : charge_insurances[nextResponsibleIndex] && charge_insurances[nextResponsibleIndex]['id']? charge_insurances[nextResponsibleIndex]['id'] : "-1"
          }
          return this.settingService.syncBillingChargeInsurancesData(postObj);
      }
    }
    return of({response : { code : 0 }}); // success
  }
  getNextResponsiblePlan(){
    if(this.insurancePaymentsID.length>0){
      let charge_insurances = this.form.insurance_name.value;
      for(let i in charge_insurances){
        this.shareData.addInsurancePriorityOrder(charge_insurances[i]);
      }
      this.shareData.sortInsuranceRelationByPriorityOrder(charge_insurances);
      let nextResponsibleIndex = -1;
      for(let i=0;i<this.insurancePaymentsID.length;i++){
        for(let j=0;j<charge_insurances.length;j++){
          if(charge_insurances[j]['id'] == this.insurancePaymentsID[i]['insurance_id']){
            if((j+1) > nextResponsibleIndex){  //Just to calculate higher index w.r.t insurance payment ids
              nextResponsibleIndex = j + 1;
            }
            break;
          }  
        }
      }
      if(charge_insurances[nextResponsibleIndex]){  
        return charge_insurances[nextResponsibleIndex];
      }else{
        return null;
      }
    }else{
      return null;
    }
  }
  insurancePlanBasedClaimStatus(){
    let claim_status = null;
    let next_responsible_plan = this.getNextResponsiblePlan();
    let current_responsible_party = this.form.responsible_party.value;
    if(this.insurancePaymentsID.length>0){
      if(this.originalChargeData.plan_balance > 0 || this.originalChargeData.patient_balance > 0){
        if(this.originalChargeData.total_charge_amount>0 && (this.originalChargeData.total_charge_amount == this.originalChargeData.plan_balance)){
          claim_status = "6"; //New Charge
        }else if(this.originalChargeData.total_charge_amount > this.originalChargeData.plan_balance){
          if(!next_responsible_plan && current_responsible_party == 'P'){
            claim_status = "14"; // Waiting To Be Billed To Primary Plan;
          }else if(next_responsible_plan && next_responsible_plan['type'] == 'S'){
            claim_status = "15"; // Waiting To Be Billed To Secondary Plan
          }else if(next_responsible_plan && next_responsible_plan['type'] == 'T'){
            claim_status = "16";// Waiting To Be Billed To Tertiary Plan
          }else if(next_responsible_plan){
            claim_status = "29";// Waiting To Be Billed To Other
          }
        }
      }
    }
    return claim_status;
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
  assignUserChange(evt){
    if(evt){
    const matchedUser = this.providerListing.find(function(item) {
      return item && item.User && item.User.id == evt;
    });
    this.chargeSaveAssignedUserName = (matchedUser && matchedUser.User && matchedUser.User.name) ? matchedUser.User.name : '';
    }else{
      this.chargeSaveAssignedUserName  = this.updateBillingChargeStatusesForm.get('assigned_user_id').value?this.updateBillingChargeStatusesForm.get('assigned_user_id').value:'';
    }
  }
  onFollowUpUpdate(event){
      if(event.status && event.is_note_added && this.chargeID){
        if(this.popupSettings.PopUpmodal){
          this.popupSettings.PopUpmodal.close();
        }
        if(this.saveChargeWithFollowupButtonClicked){
          this.saveCharge(true);
        }
      }
  }
  get IS_COMMUNITY_HOME_PRACTICE(){
    if((environment.name == 'production' && this.current_practice_id=='117')){
      return true;
    }else{
      return false;
    }
  }
  getBillingProviderGroupListing(){
    let listingParams = {
      provider_group_type: 'billing'
    };
    this.shareData.showHideLoader('show');
    this.settingService.listProviderGroups({params : listingParams}).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    if(res['response']['code']==0){
      this.billingProviderGroupList = res['response']['data'];
    }
    },err=>{
      this.shareData.showHideLoader('hide');
      console.log('provider listing Err:',err);
    });
  }
  onChangeOverrideBillingGroupFlag(is_override_billing_group=false){
    if(is_override_billing_group && (this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE)){
      this.chargeForm.get('override_billing_provider_group').setValidators([Validators.required]);
      this.chargeForm.get('override_billing_provider_group').setErrors({required : true});
    }else{
      this.chargeForm.get('override_billing_provider_group').clearValidators();
      this.chargeForm.get('override_billing_provider_group').setValue(null);
      this.onChangingBillingProviderCategory();
    }
    this.chargeForm.get('override_billing_provider_group').updateValueAndValidity();
  }
  onChangeOverrideBillingProviderGroup(evt){
    if(evt && evt['id']){
      let specialtyObj = {
          specialty_id: evt['specialty_id'] ? evt['specialty_id'] : '',
          specialty_name: evt['specialty_name'] ? evt['specialty_name'] : '',
        }
      this.setBillingProviderSpecialty(specialtyObj, 'group');
    }else{
      this.setBillingProviderSpecialty(null, 'group');
    }
  }
  sidebarSubscribtion(){
    this.sidebarSubscription = this.shareData.currentSidebar.subscribe(res=>{
      if(this.current_practice_id == '111' || this.IS_COMMUNITY_HOME_PRACTICE){
        this.mainSidebarToggleFlag = res['toggleStatus'];
      }
    });
  }
  printESuperBill(id){

    this.shareData.showHideLoader('show');
    this.billingService.preViewESuperBill({"superbills":id}).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
       var base_url = this.shareData.getOrganizationBaseURL().slice(0,-1);
       var win = window.open(base_url + response.data.html.share_link , response.data.html.title,"menubar=1,resizable=1,width=1000,height=1000");
       win.moveTo(200, 10);
        //this.toasterService.success(response.msg);
      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }
}
