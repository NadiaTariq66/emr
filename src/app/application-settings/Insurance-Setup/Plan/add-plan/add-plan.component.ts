import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnDestroy, ElementRef } from '@angular/core';
import { SettingService, CommonService, groupValidator, ShareDataService, api_params } from '../../../../shared';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { Plan } from '../../../../shared/models/Plan/Plan';
import { PlanAddress } from '../../../../shared/models/Plan/PlanAddress';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
import { isArray } from 'util';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-add-plan',
  templateUrl: './add-plan.component.html',
  styleUrls: ['./add-plan.component.css']
})
export class AddPlanComponent implements OnInit,OnDestroy {


  billingProviderList = [];
  renderingProviderList = [];
  claimIndicatorOriginalList = [];
  PaymentTypologyCodeList = [];
  serviceLocationList = [];
  planCategoryOriginalList = [];
  planCategoryFilteredList = [];
  mcrPlanTypeOriginalList = [];
  mcrPlanTypeFilteredList = [];
  addressList = new Array<PlanAddress>();
  stateList = [];
  planID : string = '';
  IsPlanHavePractice = true;
  modeParamSubscription;
  planFormSubmitted : boolean = false;
  isdentalEnableSubscription : Subscription = null;
  planSubscription = null;
  @Input('popupSettings') popupSettings:any = {};
  @Input('InputFields') InputFields = [];
  @Output() planAdded = new EventEmitter<any>();
  @Output() addressAdded = new EventEmitter<any>();
  @Input('view') view:string = 'template';
  addressSearchField : string = '';
  editFormState : boolean = false;
  localFilterParams = ['line1','city','state'];
  addressPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  isDentalEnabled : boolean = false;
  IsDefaultMedicareProvider=false;
  previousCategory=null;
  isFinancialClassEnabled : boolean = false;
  financialClassSubscription : Subscription;
  current_practice_id = "";
  financialClassList = [];
  financialClassOriginalList = [];
  @Input('isFromDentalPlans') isFromDentalPlans:boolean = false;
  btnQuickLinksStatus = true;
  valueChange;
  claimIndicatorFilteredList = [];
  planCategoryValSubscription;
  planSubCategoryValSubscription;
  financialClassValSubscription;
  categoryObj;
  insurancePolicyIDFormatList = [];
  showTooltip = false;
  originalPlanType = '';
  originalPlanName = '';
  associatedChargeCount = 0;
  selectedPolicyNumberFormats = [];
  existingFeeSchedule = [];
  user_id = localStorage.getItem("user_id");
  @ViewChild('feeScheduleDeletionPopupRef') feeScheduleDeletionPopupRef: ElementRef;
  constructor(
    private settingService : SettingService,
    private commonService : CommonService,
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private claimScrubberService : ClaimScrubberService
  ) { }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('plan-list-settings');
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
    if(this.planSubscription){
      this.planSubscription.unsubscribe();
    }
    if(this.financialClassSubscription){
      this.financialClassSubscription.unsubscribe();
    }
    if(this.valueChange){
      this.valueChange.unsubscribe();
    }
    if(this.planCategoryValSubscription){
      this.planCategoryValSubscription.unsubscribe();
    }
    if(this.planSubCategoryValSubscription){
      this.planSubCategoryValSubscription.unsubscribe();
    }
    if(this.financialClassValSubscription){
      this.financialClassValSubscription.unsubscribe();
    }
  }
  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    var plan = new Plan();
    this.planForm.reset();
    //plan.plan_type = '3';
    this.planForm.patchValue(plan);
    this.subscribeFinancialClassStatus();
    //this.subscribeDentalPracticeStatus();
    //this.getCategoryUtility();
    this.getBillingProviderUtility();
    this.getClaimIndicatorUtility();
    this.getRenderingProviderUtility();
    this.getServiceLocationUtility();
    this.getPaymentTypologyCodeUtility();
    this.getMCRPlanTypeUtility();
    this.setPlanFormSubscription();
    this.getFinancialClassUtility();
    this.getLocationUtility();
    this.getPlaceOfServiceUtilities();
    this.searchInsurancePolicyIDFormat();
    if(this.view == 'popup'){
      this.planID = (this.popupSettings && this.popupSettings.plan)? this.popupSettings.plan : '';
      if(this.popupSettings && this.popupSettings.isFromDentalPlans){
        this.isFromDentalPlans = this.popupSettings.isFromDentalPlans;
      }
    }else if(this.view == 'template'){
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      
        this.planID = p.get('id');
        this.isFromDentalPlans = p.get('isDental') == 'true' ? true : false;
        if(this.planID==null){
          this.editFormState = false;
        }else{
          this.editFormState = true;
        
        }
      })
    }
    this.getCategoryUtility();
    if(this.isFromDentalPlans){
      if(!this.form.id.value)
        this.form.plan_type.setValue('2');
        this.form.plan_type.disable();
    }else{
      if(!this.form.id.value){
        this.form.plan_type.setValue('1');
        this.form.plan_type.enable();
      }
    }
    
    if(this.planID && this.planID!=''){
      // if(this.isFromDentalPlans){
      //   this.form.plan_type.disable();
      // }else{
      //   this.form.plan_type.enable();
      // }
      //Plan Type will be disabled in all edit cases
      this.form.plan_type.disable();
      this.fetchPlanData(this.planID);
    }
    this.subscribeClaimIndicatorValue();
    this.subscribePlanCategoryValue();
    this.subscribePlanSubCategoryValue();
    this.subscribeFinancialClassValue();
    //do this to filter List option Lookup data on first load add case
    if(!this.planID){
      this.form.financial_class_id.setValue(this.form.financial_class_id.value);
      this.form.category.setValue(this.form.category.value);
      this.form.sub_category.setValue(this.form.sub_category.value);
      this.form.claim_indicator.setValue(this.form.claim_indicator.value);
    }
    if(this.current_practice_id == this.PracticeIDs.ABODE_CARE || this.current_practice_id == this.PracticeIDs.BANGALI_HEALTH_CARE){
      this.planForm.get('eligibility_insurance_name').setValidators([Validators.required]);
      this.planForm.get('eligibility_insurance_name').setErrors({required : true}); 
      this.planForm.get('eligibility_insurance_name').updateValueAndValidity();
    }else{
      this.planForm.get('eligibility_insurance_name').clearValidators();
      this.planForm.get('eligibility_insurance_name').updateValueAndValidity();
    }
    if (!this.planID) {
  // Conditionally add address-related controls
      this.planForm.addControl('line1', this.fb.control('', [Validators.required]));
      this.planForm.addControl('line2', this.fb.control(''));
      this.planForm.addControl('city', this.fb.control('', [Validators.required]));
      this.planForm.addControl('state', this.fb.control(null, [Validators.required]));
      this.planForm.addControl('zip', new FormControl('', {
        validators: [Validators.required],
        updateOn: 'blur'
      }));
      this.planForm.addControl('phone', this.fb.group({
        home: [''],
        work: [''],
        mobile: [''],
      }, { validator: groupValidator }));
      this.planForm.addControl('fax', this.fb.control(''));
      this.planForm.addControl('email', this.fb.control(''));
      this.searchFeeSchedule();
    }
  }
  public get PracticeIDs(): typeof PRACTICEIDs {
    return PRACTICEIDs; 
  }
  getPlanFormSettings(){
    this.settingService.getPlanFormSetting({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          console.log('Add Plan Form:',response.data);
          var data = response.data;
          if(data['billing_providers']){
            this.billingProviderList = data['billing_providers'];
          }
          // if(data['claim_indicators']){
          //   this.claimIndicatorOriginalList = data['claim_indicators'];
          // }
          if(data['cms_service_locations']){
            this.serviceLocationList = data['cms_service_locations'];
          }
          // if(data['insurance_plan_categories']){
          //   this.planCategoryOriginalList = data['insurance_plan_categories'];
          // }
          if(data['rendering_providers']){
            this.renderingProviderList = data['rendering_providers'];
          }
        } 
      }
    });

  }
  getStateList(){
    this.commonService.getStateList({params : {cache : true}}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.stateList = response.data;
        }
      }
    });

  }

  changeElectronicClaim(){
    console.log('COB val:',this.planForm.get('is_electronic_claim').value);

    if(this.IsPlanHavePractice){
      if(this.planForm.get('is_electronic_claim').value){
        this.planForm.get('submit_insurance_name').setValidators([Validators.required]);
        this.planForm.get('submit_insurance_name').setErrors({required : true}); 
        this.planForm.get('submit_insurance_name').updateValueAndValidity();
        // this.planForm.get('eligibility_insurance_name').setValidators([Validators.required]);
        // this.planForm.get('eligibility_insurance_name').setErrors({required : true}); 
        // this.planForm.get('eligibility_insurance_name').updateValueAndValidity();
      }
      
      else{
        this.planForm.get('submit_insurance_name').clearValidators()
        this.planForm.get('submit_insurance_name').updateValueAndValidity();
        // this.planForm.get('eligibility_insurance_name').clearValidators()
        // this.planForm.get('eligibility_insurance_name').updateValueAndValidity();
      }
    }
  }

  newAddressAdded(){
    this.fetchPlanData()
    this.addressAdded.emit();
  }
  fetchPlanData(id = ''){
    let selfObj = this;
    var paramObj = {};
    if(id!=''){
       paramObj['params']={id:id,'all' : 'true'}
    }else{
      paramObj['params']={id:this.planID,'all' : 'true'}
    }
    if(this.isFromDentalPlans){
      paramObj['params']['plan_type'] = '2';
    }
    console.log('Getting Fetching Plan.',id);
    this.shareData.showHideLoader('show');
    this.settingService.getPlanListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data && response.data[0]){
          var data = response.data[0];
        
          if(data && data['billing_provider_group_ids'] && data['billing_provider_group_ids'].length>0){
            data['billing_provider_group_ids'] = data['billing_provider_group_ids'].join(',');
          }else{
            data['billing_provider_group_ids'] = '';
          }
          if(data && data['payto_provider_group_ids'] && data['payto_provider_group_ids'].length>0){
            data['payto_provider_group_ids'] = data['payto_provider_group_ids'].join(',');
          }else{
            data['payto_provider_group_ids'] = '';
          }
          if(data && data['pps_rate_name']){
            data['pps_rate_name'] = JSON.parse(data['pps_rate_name']);
          }
          if(data && data['participating_provider_ids'] && data['participating_provider_ids'].length>0){
            data['participating_provider_ids'] = data['participating_provider_ids'].join(',');
          }else{
            data['participating_provider_ids'] = '';
          }
       
          var planObj = new Plan(
            data['id'],
            data['name'],
            data['active'],
            data['payer_name'],
            data['category'],
            data['category_name'],
            data['payer_id'],
            data['cob_claims'],
            data['required_rendering'],
            data['claim_indicator'],
            data['claim_indicator_name'],
            data['rendering_provider_id'],
            data['rendering_provider_name'],
            data['service_location_id'],
            data['service_location_name'],
            data['billing_provider_id'],
            data['billing_provider_names'],
            data['practice_id'],
            data['submit_insurance_id'],
            data['submit_insurance_name'] ? data['submit_insurance_name']:null,
            data['eligibility_insurance_id'],
            data['plan_type'],
            data['eligibility_insurance_name'] ? data['eligibility_insurance_name']:null,
            data['is_electronic_claim'],
            data['payment_typology_code'],
            data['billing_provider_group_ids'],
            data['billing_provider_group_names'],
            data['payto_provider_group_ids'],
            data['payto_provider_group_names'],
            data['sub_category'],
            data['is_capitation'],
            data['is_subscriber_dob'],
            data['is_subscriber_gender'],
            data['financial_clause']? data['financial_clause'] : '',
            data['default_medicare_provider_id']? data['default_medicare_provider_id']:null,
            data['default_medicare_provider_name']? data['default_medicare_provider_name']:null,
            data['financial_class_id']? data['financial_class_id']:null,
            data['is_fee_for_service']? data['is_fee_for_service']:false,
            data['pps_rate'],
            data['pps_rate_name'],
            data['participating_provider_ids'],
            data['participating_provider_names'],
            data['location_id'],
            data['pos'],
            data['is_pos_default'],
            data['adjust_balance'],
            data['insurance_policy_number_format_id'],
            data['fee_schedule'],
            data['fee_schedule_name'],
            data['is_subscriber_ssn']
          )
          
          if(planObj.billing_provider_id=='0'){
            planObj.billing_provider_id = null;
          }
          if(planObj.claim_indicator=='0'){
            planObj.claim_indicator = null;
          }
          if(planObj.payment_typology_code=='0'){
            planObj.payment_typology_code = null;
          }
          if(planObj.eligibility_insurance_id=='0'){
            planObj.eligibility_insurance_id = null;
          }
          if(!planObj.eligibility_insurance_name){
            planObj.eligibility_insurance_name = null;
          }
          if(planObj.rendering_provider_id=='0'){
            planObj.rendering_provider_id = null;
          }
          if(planObj.service_location_id=='0'){
            planObj.service_location_id = null;
          }
          if(planObj.submit_insurance_id=='0'){
            planObj.submit_insurance_id = null;
          }
          if(planObj.default_medicare_provider_id=='0'){
            planObj.default_medicare_provider_id = null;
          }
          if(!planObj.default_medicare_provider_name){
            planObj.default_medicare_provider_name = null;
          }
          if(planObj.financial_class_id=='0'){
            planObj.financial_class_id = null;
          }
          if(planObj.location_id && typeof planObj.location_id == 'string'){
            planObj.location_id = JSON.parse(planObj.location_id);
          }
          if(data['PolicyNumberFormat'] && data['PolicyNumberFormat'].length > 0){
            selfObj.selectedPolicyNumberFormats = data['PolicyNumberFormat'].map(({ id, plan_id, formate_id }) => ({ id, plan_id, formate_id }));
            planObj.insurance_policy_number_format_id = data['PolicyNumberFormat'].map(obj => obj.formate_id);
          }else{
            selfObj.selectedPolicyNumberFormats = [];
          }
          if(data['AdminFeeSchedulePlan'] && data['AdminFeeSchedulePlan'].length > 0){
            selfObj.existingFeeSchedule = data['AdminFeeSchedulePlan'].map(item => {
              return {
                id: item.id,
                fee_schedule_id: item.fee_schedule_id,
                name: item.name ? item.name : '',
                applies_to_all_plans: item.plan_id == 'All' ? true : false
              };
            });
            planObj.fee_schedule = selfObj.existingFeeSchedule.map(item => item.fee_schedule_id).join(',');
            planObj.fee_schedule_name = selfObj.existingFeeSchedule.map(item => {
              return {
                id: item.fee_schedule_id,
                name: item.name ? item.name : '',
                applies_to_all_plans: item.applies_to_all_plans
              };
            });
          }
          this.planForm.patchValue(planObj);
          this.planForm.get('planName').setValue( this.planForm.get('name').value);
          // this.planForm.get('name').disable();
          // console.log('planObj::',planObj);
          this.changeElectronicClaim();
          this.onCategoryEncounter({title:planObj.category_name});
          this.setFinancialClassText();
          if(data && data['participating_provider_names'] && data['participating_provider_names'].length>0){
            const arr2 = data['participating_provider_names'].map(x => ({User: x}));
            data['participating_provider_names'] = arr2;
            this.planForm.get('participating_provider_names').setValue(data['participating_provider_names']);
          }
        }
        if(response.data && response.data[0]){
          this.addressList = [];
           response.data[0].Address.forEach(address => {
             let phone = {home:'',mobile:'',work:'',fax:''};
              phone.home = address['home']?address['home'] : '';
              phone.mobile = address['mobile']?address['mobile'] : '';
              phone.work = address['work']?address['work'] : '';
              phone.fax = address['fax']?address['fax'] : '';
              var newAddress = new PlanAddress(
                address.id,
                address.foreign_id,
                address.contact_person,
                address.country,
                address.email,
                address.city,
                address.line1,
                address.line2,
                phone,
                address.state,
                address.zip,
                address.active,
              )
              this.addressList.push(newAddress);

           });

        }
        
        this.planFormSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);

        // If there is no Practice Id for Plan Disable EDI Submit and EDI Eligibility Insurnce Fields.
        if(planObj && (!planObj.practice_id || planObj.practice_id == "0")){
           this.IsPlanHavePractice=false;
           this.form.submit_insurance_name.disable();
           this.form.eligibility_insurance_name.disable();
        }
        this.originalPlanType = planObj.plan_type;
        this.originalPlanName = planObj.name;
        if(!this.allowedPracticeAndUser()){
          this.planForm.disable();
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
    
    
  }
  planForm = this.fb.group({
    name: ['',[Validators.required,,NoWhitespaceValidator()]],

    //Hidden Field to handle disable plan value in edit state
    planName: ['',[]],
    active: ['',[]],
    is_capitation: [false,[]],
    payer_name: ['',[]],
    category: [null,[Validators.required]],
    payer_id: [{value: '', disabled: true},[]],
    cob_claims: ['',[]],
    is_electronic_claim: [true,[]],
    required_rendering: ['',[]],
    claim_indicator: [null,[Validators.required]],
    payment_typology_code: [null,[Validators.required]],
    rendering_provider_id: [null,[]],
    service_location_id: [null,[]],
    billing_provider_id: [null,[]],
    practice_id: ['',[]],
    id: ['',[]],
    submit_insurance_id : ['',[]],
    submit_insurance_name : [null,[Validators.required]],
    eligibility_insurance_id : ['',[]],
    eligibility_insurance_name : ['',[]],
    plan_type : ['',[Validators.required]],
    billing_provider_group_ids : ['',[]],
    billing_provider_group_name : ['',[]],
    payto_provider_group_ids : ['',[]],
    payto_provider_group_name : ['',[]],
    sub_category: [null,[]],
    is_subscriber_dob : [false,[]],
    is_subscriber_gender : [false,[]],
    financial_clause: ['',[]],
    default_medicare_provider_id:[null,[]],
    default_medicare_provider_name:[null,[]],
    financial_class_id : [null,[]],
    is_fee_for_service : [false,[]],
    pps_rate : ['',[]],
    pps_rate_name : ['',[]],
    participating_provider_ids : ['',[]],
    participating_provider_names : ['',[]],
    location_id : [null,[]],
    pos : [null,[]],
    is_pos_default : [false,[]],
    adjust_balance: [false,[]],
    insurance_policy_number_format_id: [null, []],
    fee_schedule : ['',[]],
    fee_schedule_name : ['',[]],
    is_subscriber_ssn : [false,[]],
  })
  get form(){
    return this.planForm.controls;
  }
  beforeSavePlan(obj){
    console.log('TypeOf:',typeof (obj['service_location_id']));
    if(obj['name']){
    }else{
      obj['name'] = this.planForm.get('planName').value;
    }
    obj['payer_name'] = obj['name'];
    if(obj['active']==true){
      obj['active'] = 'true';
    }else{
      obj['active'] = 'false';
    }
    if(obj['fax']){
      obj['phone']['fax'] = obj['fax']?obj['fax'] : '';
    }
    
    obj['submit_insurance_id'] = obj['submit_insurance_id'] ? obj['submit_insurance_id'] : '';
    obj['eligibility_insurance_id'] = obj['eligibility_insurance_id'] ? obj['eligibility_insurance_id'] : '';
    obj['eligibility_insurance_name'] = obj['eligibility_insurance_name'] ? obj['eligibility_insurance_name'] : '';
    obj['rendering_provider_id'] = obj['rendering_provider_id'] ? obj['rendering_provider_id'] : '';
    obj['default_medicare_provider_id'] = obj['default_medicare_provider_id'] ? obj['default_medicare_provider_id'] : '';
    obj['default_medicare_provider_name'] = obj['default_medicare_provider_name'] ? obj['default_medicare_provider_name'] : '';
    obj['financial_class_id'] = obj['financial_class_id'] ? obj['financial_class_id'] : '';
    if(obj['location_id'] && isArray(obj['location_id'])){
      obj['location_id'] = JSON.stringify(obj['location_id']);
    }
    delete obj['participating_provider_names'];
    
    let policy_number_format_ids = this.planForm.controls['insurance_policy_number_format_id'].value;
    this.selectedPolicyNumberFormats.forEach(item => {
      if(policy_number_format_ids.includes(item.formate_id.toString())) {
          item.is_deleted = false;
      } else {
          item.is_deleted = true;
      }
   });
    obj['PolicyNumberFormat'] = this.selectedPolicyNumberFormats;
    delete obj['insurance_policy_number_format_id'];
    if(!this.planID){
      obj['line1']=obj['line1']?obj['line1']:'';
      obj['line2']=obj['line2']?obj['line2']:'';
      obj['email'] = obj['email']?obj['email']:'';
      delete obj['fax'];
    }
    if (obj.fee_schedule_name && Array.isArray(obj.fee_schedule_name)) {
    const selectedIds = obj.fee_schedule_name.map(item => item.id); // currently selected IDs

    const result: any[] = [];

    // ➤ Handle selected items (new + existing)
    obj.fee_schedule_name.forEach(item => {
      if (item.applies_to_all_plans == true) {
        return;
      }
      const match = this.existingFeeSchedule.find(e => e.fee_schedule_id == item.id);
      result.push({
        fee_schedule_id: item.id,
        id: match ? match.id : '',
      });
    });

    // ➤ Handle deleted items (present in existing but not selected anymore)
    this.existingFeeSchedule.forEach(existing => {
      const stillExists = selectedIds.includes(existing.fee_schedule_id);
      if (!stillExists) {
        result.push({
          fee_schedule_id: existing.fee_schedule_id,
          id: existing.id,
          is_deleted: true
        });
      }
    });

    obj.AdminFeeSchedulePlan = result;
    } else if (this.existingFeeSchedule && this.existingFeeSchedule.length > 0) {
      // ➤ fee_schedule_name is empty or undefined — treat all existing as deleted
      obj.AdminFeeSchedulePlan = this.existingFeeSchedule.map(item => ({
        fee_schedule_id: item.fee_schedule_id,
        id: item.id,
        is_deleted: true
      }));
    } else {
      // ➤ Nothing to send
      obj.AdminFeeSchedulePlan = [];
    }

    // Optionally delete original array if not needed
    delete obj.fee_schedule_name;

  }
  savePlan(planChargeAssosPopupRef){
    this.planFormSubmitted = true;
    if(this.planForm.valid){
       var savePlanObj = Object.assign({},this.planForm.getRawValue());
       if(this.planID){
        savePlanObj['object_response']="true";
       }
       this.associatedChargeCount = 0;
       this.beforeSavePlan(savePlanObj);
       console.log('After save PlanObj:',savePlanObj);
       const feeScheduleRemoved = this.isFeeScheduleRemoved();
        // 🧠 Show confirmation popup if fee schedule deleted
        if (feeScheduleRemoved) {
          this.modalService.open(this.feeScheduleDeletionPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res => {
            if (res == 'y') {
              this.handlePlanSave(savePlanObj, planChargeAssosPopupRef);
            }
          });
        } else {
          this.handlePlanSave(savePlanObj, planChargeAssosPopupRef);
        }
    }else{
      console.log('PlanForm:',this.planForm);
    }

  }
  handlePlanSave(savePlanObj, planChargeAssosPopupRef) {
    if(savePlanObj.id){
      if(((this.originalPlanType != savePlanObj.plan_type) || (this.originalPlanName!=savePlanObj.name)) && !this.isFromDentalPlans){
        let pObj = {
          params : {
            id : savePlanObj.id,
            all : true,
            appointment_type_id : this.originalPlanType
          }
        }
        this.shareData.showHideLoader('show');
        this.settingService.getPlanChargeAssociation(pObj).subscribe(planChargeRes=>{
          var pCRes = planChargeRes['response'];
          this.shareData.showHideLoader('hide');
          if(pCRes['code'] == 0){
            if(pCRes['data']>0){
              this.associatedChargeCount = pCRes['data'];
              this.modalService.open(planChargeAssosPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
                if(res=='y'){
                  this.savePlanData(savePlanObj);
                }else{
                  this.form.plan_type.setValue(this.originalPlanType);
                }
              });
            }else{
              this.savePlanData(savePlanObj);
            }
          }else{
            this.toasterService.error(pCRes.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        })
      }else{
        this.savePlanData(savePlanObj);
      }
    }else{
      this.savePlanData(savePlanObj);
    }
  }
  savePlanData(savePlanObj){
    this.shareData.showHideLoader('show');
    let selfObj = this;
    this.settingService.saveNewPlan(savePlanObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          this.shareData.resetServiceCache(api_params.GET_FINANCIAL_CLASS_TEXT_UTILITIES,true);
          if(savePlanObj.id){
            this.toasterService.success('Plan updated successfully');
          }else{
            this.toasterService.success('Plan created successfully');
            if(this.view == 'template'){
              if(this.isFromDentalPlans){
                this.router.navigate(['/setting/insurance-setup/edit-plan'], { queryParams: { id: response.data,isDental: this.isFromDentalPlans } });
              }else{
                this.router.navigate(['/setting/insurance-setup/edit-plan'], { queryParams: { id: response.data } });
              }
            }   
            return;
          }
          selfObj.planID = response.data.id;
          selfObj.form.id.setValue(selfObj.planID);
          if(response.data['PolicyNumberFormat'] && response.data['PolicyNumberFormat'].length > 0){
            selfObj.selectedPolicyNumberFormats = response.data['PolicyNumberFormat'].map(({ id, plan_id, formate_id }) => ({ id, plan_id, formate_id }));
            selfObj.form.insurance_policy_number_format_id.setValue(response.data['PolicyNumberFormat'].map(obj => obj.formate_id));
          }else{
            selfObj.selectedPolicyNumberFormats = [];
          }
          if(this.view=='popup'){
            this.planAdded.emit({
                InputFields:this.InputFields,
                updatedPlan : response.data
              });
            this.popupSettings.modal.close();
          }else if(this.view=='template'){
            if(this.editFormState==true){
              this.closePlanForm();
            }else{
              if(this.editFormState==false){
                this.originalPlanType = savePlanObj.plan_type;
                this.originalPlanName = savePlanObj.name;
              }
            }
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
  closePlanForm(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('plan-list-settings');
    let listSetting = data?data : {};
    listSetting['id'] = this.planID
    this.shareData.setLocalData('plan-list-settings',listSetting);
    if(this.isFromDentalPlans){
      this.router.navigate(['setting/insurance-setup/dental-plan']);
    }else{
      this.router.navigate(['setting/insurance-setup/plan']);
    }
  }

    formatter = (x) =>{
      if(x){
        if(x.title){
          return x.title;
        }else if(x.name){
          return x.name;

        }else{
          return x;
        }
        
      }
    } 
    deleteAddress(address){
      if(this.addressList.length==1){
        this.toasterService.error('At least one address is required for the plan');
        return;
      }
      var paramObj = {params : {id : address.id}}
      this.shareData.showHideLoader('show');
      this.settingService.removePlanAddress(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          for(let i=0;i<this.addressList.length;i++){
            if(this.addressList[i].id==address.id){
              this.addressList.splice(i,1);
              break;
            }

          }
          this.toasterService.success('Plan Address deleted successfully');
          if(this.view=='popup'){
            this.addressAdded.emit();
          }
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

    }
    changeAddressStatus(address){
      if(this.addressList.length==1){
        this.toasterService.error('At least one address is required for the plan');
        return;
      }
      var paramObj = {params  :{}};
      if(address.active==false){
        paramObj.params['active'] = "true";
      }else{
        paramObj.params['active'] = "false";

      }
      paramObj.params['id'] = address.id;
      this.settingService.updatePlanAddressStatus(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          console.log('Change Plan Address Status:',response.data);
          this.toasterService.success(response.msg);
          this.fetchPlanData(this.planID);
          this.addressAdded.emit();
        }else{
          this.toasterService.error(response.msg);
        }
      });
    }
    testClear(){
      console.log('Type:',this.planForm.controls['name'].dirty);

    }

    clearKeywordSearch(){
      this.addressSearchField="";
    }

    getCategoryUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};
      this.settingService.getCategoriesUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            let list = response.data;
             //remove this after list options implementation: || this.current_practice_id == '165'
            if(this.current_practice_id == '102'){
              let  new_list = list.filter(function(cat){
                  if(cat.option_id.toLowerCase() == 'medicare' ||
                   cat.option_id.toLowerCase() == 'medicaid' ||
                   cat.option_id.toLowerCase() == 'commercial' ||
                   cat.option_id.toLowerCase() == 'self-pay'){
                    return cat;
                  }
                 });
               this.planCategoryOriginalList = Object.assign([],new_list);
            }else if(this.current_practice_id == '387'){
              let new_list = list.filter(function(cat){
                if(cat.option_id.toLowerCase() == 'medicare' ||
                 cat.option_id.toLowerCase() == 'medicare_advantage' ||
                 cat.option_id.toLowerCase() == 'medicaid' ||
                 cat.option_id.toLowerCase() == 'medicaid_cmos' ||
                 cat.option_id.toLowerCase() == 'commercial' ||
                 cat.option_id.toLowerCase() == 'self-pay'){
                  return cat;
                }
               });
               this.planCategoryOriginalList = Object.assign([],new_list);
            }else{
              this.planCategoryOriginalList = Object.assign([],list);
            }
            this.planCategoryFilteredList = [...this.planCategoryOriginalList];
            //do this to filter Plan Category Lookup data on first load
            this.form.category.setValue(this.form.category.value);
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getClaimIndicatorUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};

      this.settingService.getClaimIndicatorUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
       
        if(response.code==0){
          if(response.data){
            this.claimIndicatorOriginalList = response.data;
            this.claimIndicatorFilteredList = [...this.claimIndicatorOriginalList];
            //do this to filter data on first load(Add case)
            this.form.claim_indicator.setValue(this.form.claim_indicator.value);
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getPaymentTypologyCodeUtility(){
      var paramObj = { params : {cache : true}};

      this.settingService.getPaymentTypologies(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.PaymentTypologyCodeList = response.data;
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getBillingProviderUtility(){
      var paramObj = { params : {cache : true}};

      this.settingService.getBillingProviderUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        
        if(response.code==0){
          if(response.data){
            this.billingProviderList = response.data.filter(item => item.option_id != 'Provider Commercial Number');
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getServiceLocationUtility(){
      var paramObj = { params : {cache : true}};

      this.settingService.getServiceLocationUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        
        if(response.code==0){
          if(response.data){
            this.serviceLocationList = response.data;
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getRenderingProviderUtility(){
      var paramObj = { params : {cache : true}};

      this.settingService.getRenderingProviderUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        
        if(response.code==0){
          if(response.data){
            this.renderingProviderList = response.data;
          }
  
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getMCRPlanTypeUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};

      this.settingService.getMCRPlanTypeUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.mcrPlanTypeOriginalList = response.data;
            this.mcrPlanTypeFilteredList = [...this.mcrPlanTypeOriginalList];
            //do this to filter Plan Sub Category Lookup data on first load
            this.form.sub_category.setValue(this.form.sub_category.value);
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    financialClassFullList = [];
    getFinancialClassUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};
      this.financialClassList = [];
      this.financialClassFullList = [];
      this.settingService.getFinancialClassUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){

            this.financialClassList = response.data;
            this.financialClassOriginalList = response.data;
            this.financialClassFullList = Object.assign([],this.financialClassList);
            //do this to filter Financial Class Lookup data on first load
            this.form.financial_class_id.setValue(this.form.financial_class_id.value);
          }
        }else{
        this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    /**************************************************
                DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    // setDentalSettings(){
    //   if(this.isDentalEnabled && !this.form.id.value){
    //     this.form.plan_type.setValue('3');
    //     this.form.plan_type.disable();
    //   }
    // }
    // subscribeDentalPracticeStatus(){
    //   this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
    //     this.isDentalEnabled = dentalStatus;
    //     this.setDentalSettings();
    //   });
    // }
    /******************************************************/

    selectedItem(field_name , event)
    {
      if(field_name == 'submit_insurance_name' )
      {
          if(event.id && event.obj)
             this.form.payer_id.setValue(event.obj.payer_id);
          else
            this.form.payer_id.setValue('');
      }
    }

    openEDISubmitInsurancePlan(modelRef){

      if(!this.popupSettings)
          this.popupSettings = {};

      this.popupSettings.id = this.planForm.get('submit_insurance_id').value;
      this.popupSettings.modalAdd = this.modalService.open(modelRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.popupSettings.modalAdd.result.then(popupRes=>{

      });

    }

    openEDIElegibilityInsurance(modelRef){

      if(!this.popupSettings)
          this.popupSettings = {};
          
      this.popupSettings.id = this.planForm.get('eligibility_insurance_id').value;
      this.popupSettings.modalAdd = this.modalService.open(modelRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.popupSettings.modalAdd.result.then(popupRes=>{

      });

    }

    EDISubmitInsuranceUpdated(event){

      if(event){
        this.form.submit_insurance_id.setValue(event.id);
        this.form.submit_insurance_name.setValue(event.submit_insurance_name);
      }

    }

    EDIEligibilityInsuranceUpdated(event){

      if(event){
        this.form.eligibility_insurance_id.setValue(event.id);
        this.form.eligibility_insurance_name.setValue(event.eligibility_insurance_name);
      }

    }

    ClaimFilingIndicatorChange(event){
      if(event && event['mapping']){
        this.form.payment_typology_code.setValue(event['mapping']);
      }

    }

    setPlanFormSubscription() {

        this.planSubscription = this.planForm.valueChanges.subscribe(item => {
          if(this.isFinancialClassEnabled){
             var category = this.planCategoryOriginalList.filter(p=>p.id == item.category);
             if(item.category && category.length>0 && category[0].option_id.toLowerCase() == 'other_public_including_non-medicaid_chip' && this.mcrPlanTypeFilteredList.filter(p=>p.option_id.toLowerCase() =='non-managed care').length > 0){
              this.form.sub_category.setValue(this.mcrPlanTypeFilteredList.filter(p=>p.option_id.toLowerCase() =='non-managed care')[0].option_id, { emitEvent: false });
              this.form.sub_category.disable({ emitEvent: false });
              this.previousCategory = 'non-managed-care';
             }
             else{
               if(this.previousCategory == 'non-managed-care'){
                this.form.sub_category.setValue(null,{ emitEvent: false });
               }
              this.form.sub_category.enable({ emitEvent: false });
              this.previousCategory=null;
             }
             //SMC Rules
             if(this.current_practice_id == '165'){
              let fcVal = this.form.financial_class_id.value;
              if(fcVal == '2'){
                this.form.sub_category.setValue('Managed Care',{ emitEvent: false });
                this.form.sub_category.disable({ emitEvent: false });
              }else if(fcVal == '1'){
                this.form.sub_category.setValue(null,{ emitEvent: false });
                this.form.sub_category.disable({ emitEvent: false });
              }else{
                this.form.sub_category.enable({ emitEvent: false });
              }
              if(this.form.sub_category.value == 'Non-Managed Care'){
                this.form.is_capitation.setValue(false,{ emitEvent: false });
                this.form.is_capitation.disable({ emitEvent: false });
              }else{
                this.form.is_capitation.enable({ emitEvent: false });
              }
              
             }
          }
          else{
            // this.form.financial_clause.setValue('', { emitEvent: false });
          }
        });
    }

    getSubCategory(sub_category){
        return sub_category ? (sub_category.toLocaleLowerCase().indexOf('non')>=0 ? 'Non Managed Care' : 'Managed Care'): null;
    }
    
    openEditProvider(content,ctrlID,name,type,formGroup=''){
      let id = formGroup['controls'][ctrlID].value;
      this.popupSettings['type'] = type; 
      this.popupSettings.user = id; 
      this.popupSettings.input = ctrlID;
      this.popupSettings.name = name;
      this.popupSettings.form = formGroup;
      this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
    }

    popupUserAdded(event){
      if(event.data.input){
        let input = event.data.input;
        var ctrlName =  event.data.name //Either Blling or Rendering
        event.data.form.controls[input].setValue(event.data.userObj.id);
        event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
      }
    }

    selectedProvider(event){

      if( event.field == "default_medicare_provider_name"){
        if(event.form){
          event.form.get('default_medicare_provider_id').setValue(event.id);
        }
      }
    }

    onCategoryEncounter(event){
      this.categoryObj = event;
      //Show default eligibility provider for one stop or for medicare category
      // || this.current_practice_id == '393'
      if((event && event.title.toLowerCase() == 'medicare')){
        // this.form.default_medicare_provider_name.setValidators([Validators.required]);
        // this.form.default_medicare_provider_name.setErrors({required : true});
        this.IsDefaultMedicareProvider=true;
      }
      else{
        this.form.default_medicare_provider_name.clearValidators();
        this.IsDefaultMedicareProvider=false;
        this.form.default_medicare_provider_name.setValue(null);
      }

      this.form.default_medicare_provider_name.updateValueAndValidity();
      if(this.current_practice_id == '102' || this.current_practice_id == '165'){
        if(event && event.title.toLowerCase() == 'self-pay'){
          let list = this.financialClassFullList.filter(function(fc){
            if(fc.option_id != '1' && fc.option_id != '2' && fc.option_id != '9'){
              return fc;
            }
           });
           this.financialClassList = Object.assign([],list);
        }else if(event && event.title.toLowerCase() == 'commercial'){
          let list = [];
          if(this.isFromDentalPlans){
            list = this.financialClassFullList.filter(function(fc){
              if(fc.option_id == '9'){
                return fc;
              }
             });
          }else{
            list = this.financialClassFullList.filter(function(fc){
              if(fc.option_id == '2'){
                return fc;
              }
             });
          }
          
           this.financialClassList = Object.assign([],list);
        }else{
         let list = this.financialClassFullList.filter(function(fc){
          if(fc.option_id == '1' || fc.option_id == '2'){
            return fc;
          }
         });
         this.financialClassList = Object.assign([],list);
        }
        let fcVal = this.form.financial_class_id.value;
        let fcExist = false;
        for(let i=0;i<this.financialClassList.length;i++){
          if(this.financialClassList[i]['option_id'] == fcVal){
            fcExist = true;
            break;
          }
        }
        if(!fcExist){
          this.form.financial_class_id.setValue(null, { emitEvent: false });
        }
        this.setFinancialClassText();
      }
    }
    subscribeFinancialClassStatus(){
      this.financialClassSubscription = this.shareData.financialClassStatusObs.subscribe(status=>{
        this.isFinancialClassEnabled = status;
        this.setFinancialClassText();
        console.log('isFinancialClassEnabled:',this.isFinancialClassEnabled);
      });
    }
    setFinancialClassText(){
      if(this.form.is_capitation.value){
        this.form.is_fee_for_service.disable();
      }else{
        this.form.is_fee_for_service.enable();
      }
      if(this.form.is_fee_for_service.value){
        this.form.is_capitation.disable();
      }else{
        this.form.is_capitation.enable();
      }
      if(this.isFinancialClassEnabled){
        let financialClassID = this.form.financial_class_id.value;
        let category = null;
        if(this.form.category.value){
          for(let i=0;i<this.planCategoryOriginalList.length;i++){
            if(this.planCategoryOriginalList[i].id == this.form.category.value){
              category = this.planCategoryOriginalList[i]['title'];
              break;
            }
          }
        }
        
        let finText = '';

        this.form.financial_clause.setValue('', { emitEvent: false });
        let financialClassExist = false;
        let isCapitation = this.form.is_capitation.value;

        for(let i=0;i<this.financialClassList.length;i++){
          
          if(this.financialClassList[i]['option_id'] == financialClassID){
            financialClassExist = true;
            finText = '';

            if(category && category.toLowerCase() == 'commercial'){
              finText = 'Commercial';
              if(this.isFromDentalPlans){
                finText = finText + " " + this.financialClassList[i]['title'];
              }
              if(isCapitation){
                finText = finText  + " (CAPITATED)";
              }
            }else if(category && category.toLowerCase() != 'self-pay'){
              if(this.financialClassList[i]['title'] == 'Traditional'){
                finText = "Traditional " + category;
              }else if(this.form.is_capitation.value){
                finText = category + " " + this.financialClassList[i]['title'] + " (Capitated)";
              }else{
                finText = category + " " + this.financialClassList[i]['title'];
              }  
            }else{
              finText = this.financialClassList[i]['title'];
            }

            // if(financialClassID == '4'){
            //   this.form.financial_clause.setValue(finText, { emitEvent: false });
            // }else if(financialClassID == '1'){
            //   if(isCapitation){
            //     finText = finText  + " (CAPITATED)";
            //   }else{
            //     finText = this.financialClassList[i]['title'] + " (FFS)";
            //   }
            //   this.form.financial_clause.setValue(finText, { emitEvent: false });
            // }else if(financialClassID == '2' || financialClassID == '3'){
            //   let plan_sub_category = this.form.sub_category.value;
            //   if(plan_sub_category == 'Managed Care'){
            //     if(isCapitation){
            //       finText = `${this.financialClassList[i]['title']} MANAGED CARE (CAPITATED)`;
            //     }else{
            //       finText = `${this.financialClassList[i]['title']} MANAGED CARE (FFS)`;
            //     }
            //   }else if(isCapitation){
            //     finText = `${this.financialClassList[i]['title']} (CAPITATED)`;
            //   }else{
            //     finText = `TRADITIONAL ${this.financialClassList[i]['title']}`;
            //   }
            //   this.form.financial_clause.setValue(finText, { emitEvent: false });
            // }
            // if(this.financialClassList[i]['title'].includes('(Capitation)')){
            //   this.form.is_capitation.setValue(true);
            //   this.form.is_capitation.disable();
            // }
            // else{
            //   this.form.is_capitation.enable();
            //   this.form.is_capitation.setValue(false);
            // }
            break;
          }
          
         
        }
        console.log("FC:", this.form.financial_clause.value);
        if(!financialClassExist){
          this.form.financial_class_id.setValue(null, { emitEvent: false });
          // if((category && (category.toLowerCase() == 'medicaid' || category.toLowerCase() == 'medicare'))){
          //   finText = category + " Non-Managed Care"; 
          // }else 
          if(category && (category.toLowerCase() == 'commercial')){
            finText = 'Commercial';
            if(isCapitation){
              finText = finText  + " (CAPITATED)";
            }
          }
        }
        this.form.financial_clause.setValue(finText, { emitEvent: false }); 
      }
     
    }
    locationList = [];
    getLocationUtility() {
      var paramObj = {
        params: {
          response: 'list',
          cache : true
        }
      }
      this.locationList = [];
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
    posList = [];
    getPlaceOfServiceUtilities(){
      var paramObj = {params : {cache : true}};
      this.posList = [];
      this.settingService.getPosCodeUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.posList = response.data;
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }

    viewHcfaPlanSettings(popupRef){
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    }
    subscribeClaimIndicatorValue(){
      this.valueChange = this.form.claim_indicator.valueChanges.subscribe(
        value => {
          this.claimIndicatorFilteredList = this.claimIndicatorOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
          );
        }
      );
    }
    subscribePlanCategoryValue(){
      this.planCategoryValSubscription = this.form.category.valueChanges.subscribe(
        value => {
          this.planCategoryFilteredList = this.planCategoryOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
          );
        }
      );
    }
    subscribePlanSubCategoryValue(){
      this.planSubCategoryValSubscription = this.form.sub_category.valueChanges.subscribe(
        value => {
          this.mcrPlanTypeFilteredList = this.mcrPlanTypeOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
          );
        }
      );
    }
    subscribeFinancialClassValue(){
      this.financialClassValSubscription = this.form.financial_class_id.valueChanges.subscribe(
        value => {
          this.financialClassFullList = this.financialClassOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
          );
          this.financialClassList = this.financialClassFullList;
          if(this.categoryObj){
            this.onCategoryEncounter(this.categoryObj);
          }
        }
      );
    }
    searchInsurancePolicyIDFormat() {
      var paramObj = { params: { is_active: 1 } };
  
      this.settingService.getInsurancePolicyIDFormatListing(paramObj).subscribe(res => {
        var response = res['response'];
        if (response.code == 0) {
          if (response.data) {
            this.insurancePolicyIDFormatList = response.data;
          }
        } else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.toasterService.error(err.message);
      });
    }
    hasCharacter(char): boolean {
      const insurance_policy_number_format_ids = this.planForm.get('insurance_policy_number_format_id').value;
      const policyIDFormats = this.insurancePolicyIDFormatList.filter(obj => insurance_policy_number_format_ids.includes(obj.id));
      if (policyIDFormats && policyIDFormats.length > 0) {
        // Check if any of the policyIDFormats contain the character
        return policyIDFormats.some(policy => policy.format.includes(char));
      }
    }
    onPlanTypeChange(evt){
      console.log("New Plan Type:",evt);
    }
    onChangePolicyNumberFormat(selectedItems){
      let existingFormateIds = new Set(this.selectedPolicyNumberFormats.map(item => item.formate_id));

      selectedItems.forEach(newItem => {
          if (!existingFormateIds.has(newItem.id)) {
            this.selectedPolicyNumberFormats.push({
                  id: '',
                  plan_id: this.form.id.value ? this.form.id.value : '',
                  formate_id: newItem.id
              });
              existingFormateIds.add(newItem.id); // Update the set with the new formate_id
          }
      });
    }
    allowedPracticeAndUser(): boolean {
      const smcAllowedUsers = ['99092', '69822', '96318', '50195', '4559'];
      const summitAllowedUsers = ['105248', '3936', '50195', '69864'];

      return ((this.current_practice_id !== '165' && this.current_practice_id !== '204')  || (
      (this.current_practice_id === '165' && smcAllowedUsers.includes(this.user_id)) || (this.current_practice_id === '204' && summitAllowedUsers.includes(this.user_id))));
    }
    feeScheduleList=[];
    searchFeeSchedule(){
    var paramObj = {
      params : {
        applies_to_all_plans: true,
        is_active:true
      }
    }
    if(this.isFromDentalPlans){
      paramObj.params['is_dental'] = 1;
    }else{
      paramObj.params['is_dental'] = 0;
    }
    let selfobj = this;
    this.shareData.showHideLoader('show');
    this.settingService.getFeeScheduleListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          selfobj.feeScheduleList = response.data;
          const filteredList = response.data.filter(item=>item.applies_to_all_plans=='1').map(item => ({
            id: item.id,
            name: item.name,
            applies_to_all_plans: true
          }));
          this.form.fee_schedule_name.setValue(filteredList);
          const idList = filteredList.map(x => x.id);
          const idString = idList.length>0 ? idList.join(',') : '';
          this.form.fee_schedule.setValue(idString);
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
   isFeeScheduleRemoved() {
    const existing = this.existingFeeSchedule ? this.existingFeeSchedule : [];
    const current = this.planForm.get('fee_schedule_name').value ? this.planForm.get('fee_schedule_name').value : [];
    const currentIds = current.map(item => item.id);

    for (let i = 0; i < existing.length; i++) {
      if (currentIds.indexOf(existing[i].fee_schedule_id) == -1) {
        return true;
      }
    }
    return false;
  }
}
