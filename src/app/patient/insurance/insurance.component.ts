import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '../../../../node_modules/@angular/router';
import { PatientService, SettingService, api_params } from '../../shared/services';
import { Insurance } from '../../shared/models/Insurance/Insurance';
import { map, debounceTime, distinctUntilChanged, switchMap, filter, pluck } from 'rxjs/operators';
import { FormBuilder, Validators } from '@angular/forms';
import { InsuranceData } from '../../shared/models/Insurance/Insurance_Data';
import { InsuranceAddress } from '../../shared/models/Insurance/Insurance_Address';
import { insuranceCompany } from '../../shared/models/Insurance/Insurance_Company';
import { CommonService } from '../../shared/services/common/common.service';
import { NgbDateParserFormatter, NgbModal, NgbModalOptions, NgbCalendar, NgbActiveModal, NgbTypeahead, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from '../../shared/common/common-lib';
import { Observable, of, Subject, merge, Subscription, fromEvent } from 'rxjs';
import { Patient } from '../../shared/models/Patient';
import { ShareDataService } from '../../shared/services/share-data/share-data.service';
import { PatientEligibility } from '../../shared/models/PatientEligibility';
import { Subscriber } from '../../shared/models/PatientEligibility/Subscriber';
import { Provider } from '../../shared/models/PatientEligibility/Provider';
import { OtherBenifits } from '../../shared/models/PatientEligibility/OtherBenifits';
import { ToastrService } from 'ngx-toastr';
import { Payer } from '../../shared/models/PatientEligibility/Payer';
import { groupValidator } from '../../shared';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { environment } from 'src/environments/environment';
import { HttpParams, HttpHeaders, HttpClient } from '@angular/common/http';
import { AcuantService } from 'src/app/shared/services/3rdParty/acuant-scanning.service';
import { alphaNumericMask, alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
import { Practice } from 'src/app/shared/models/Practice';
import { PolicyNumberFormatDirective } from 'src/app/shared/directives/policy-number-format.directive/policy-number-format.directive';

@Component({
  selector: 'app-insurance',
  templateUrl: './insurance.component.html',
  styleUrls: ['./insurance.component.css']
})
export class InsuranceComponent implements OnInit , OnDestroy{

  copayType = [
    {name: 'Primary Care', id: 'Primary_Care'},
    {name: 'Urgent Care', id: 'Urgent_Care'},
    {name: 'Specialist', id: 'Specialist'},
    {name: 'Emergency Room', id: 'Emergency_Room'},
    {name: 'Procedure Room', id: 'Procedure'},
    {name: 'Other', id: 'Other'}
  ]

  private isScanInsuranceCardEnableSubscription:Subscription;
  response:any;
  isInsuranceScanCardEnabled: boolean = false;
  uploadedFrontImage: any = null;
  formatedResponseParams: HttpParams;
  deductiblesRemaining = 0;
  oopRemaining = 0;
  @Input('p_id') p_id = '';
  @Input('isOpenFromBatch') isOpenFromBatch = false;
  @Input('insurance_id') insurance_id = '';
  isDental:boolean = false;
  isAuditLogEnabled:boolean = false;
  currentPracticeId : String;
  isFromPatientModule = false;
  patientHeaderInfo: any = {
    Patient: {},
  };
  policy_number_formats = [];
  is_pcc = false;
  pccInsurances = [];
  pccInsuranceModalRef: NgbModalRef;
  is_from_pcc_insurance  = false;
  pcc_planName = '';
  ppc_PlanAddress = null;
  pcc_insuredParty = null;
  @ViewChild(PolicyNumberFormatDirective) appPolicyNumberFormat: PolicyNumberFormatDirective;
  policyNumbrWarningMessage = '';
  @ViewChild('policyNumberWarningPopup') policyNumberWarningPopup;
  effectiveDatesOverlapWarningMessage = '';
  @ViewChild('effectiveDatesOverlapWarningPopup') effectiveDatesOverlapWarningPopup;
  encounterEsuperbillsWarningMessage = '';
  @ViewChild('encounterEsuperbillsWarningPopup') encounterEsuperbillsWarningPopup;
  constructor(
    private router : Router ,
    private route : ActivatedRoute ,
    private patientService : PatientService,
    private formBuilder: FormBuilder,
    private commonService : CommonService,
    private dateParser : NgbDateParserFormatter ,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    public dateCalender:NgbCalendar,
    private toasterService : ToastrService,
    private settingService : SettingService,
    private http:HttpClient,
    private acuantService : AcuantService,
    private claimScrubberService : ClaimScrubberService
        ) {
           this.formatedResponseParams = new HttpParams();
           this.formatedResponseParams = this.formatedResponseParams.append('isformatedResponse', 'false');
        }

  ngOnInit() {
    this.currentPracticeId = localStorage.getItem('current_practice_id');
    this.getListOptionUtilities();
    this.is_pcc = localStorage.getItem('is_pcc')? JSON.parse(localStorage.getItem('is_pcc')) : false;
    if (this.router.url.indexOf('/patient/') > -1){
      this.isFromPatientModule = true;
    }
    this.subscribeCurrentPractice();
    this.form.plan_type.disable();
    this.subscribeFinancialClassStatus();
    this.subscribeScanInsuranceCardUpdate();
    this.getStateUtility();
    this.getTitleUtility();
    this.getRelationshipUtility();
    this.getInsuranceTypeList();
    this.subscribeDentalPracticeStatus();
    this.getLocationUtility();
    this.getDeductibleTypeUtilities();
    if(this.view=='template'){
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
  
      });
    }else if(this.view=='popup'){
      this.pid = this.patientID;
    }
    if(this.isOpenFromBatch){
      this.pid = this.p_id;
    }
    this.getInsuranceList(this.view=='popup' ? this.popupSettings['id'] : this.insurance_id);
    this.getPatientDocuments();
    // console.log('Insurance init:',this.pid);
    
    this.currInsuranceIndex = -1;
    this.insuranceForm.reset();
    var insureObj = new InsuranceData();
            
    this.insuranceForm.patchValue(insureObj);
    this.addressArr = [];

    this.formSubmitted = false;
    this.currentPlanID = '';
    
    this.getCurrentPatient();
    //this.getDemographicsForm();
    this.checkEffectiveDateStatus();
    // this.insuranceForm.get('plan_name').disable();
    this.subscribeOOPVal();
    this.subscribeOOPMETVal();
    this.subscribeRelationshipValue();
    this.subscribeTitleValue();
    this.subscribePriorityValue();
    if(this.is_pcc){
      this.getPccInsurances();
    }
    if(this.currentPracticeId != '1104' && this.currentPracticeId != '1218'){
      this.insuranceForm.get("date").setValidators([Validators.required]);
      this.insuranceForm.get("date").updateValueAndValidity();
    }
  }
  
  subscribeScanInsuranceCardUpdate(){
    this.isScanInsuranceCardEnableSubscription = this.shareData.is_scan_insurance_card_enabled.subscribe(status=>{
      this.isInsuranceScanCardEnabled = status;
    });
  }



 createDocumentInstance(base64image,uploadedFrontImage) {
   this.shareData.showHideLoader('show');
   this.acuantService.createDocumentInstance().subscribe(res=>{
    this.shareData.showHideLoader('hide');
    console.log("Doc Instance response..", res);
    this.postImage(this.shareData.getBase64ImgToBlob(base64image),this.shareData.getBase64ImgToBlob(uploadedFrontImage),res);
   },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
   });
  }

  loadForm(){

  }
  pid : string="";
  // currentPracticeId : String;
  // actor_id : String;
  insuranceList : Array<Insurance>=[] ;
  insuranceObj : InsuranceData = {} as any;
  addressArr = [];
  insuranceTypesOriginalArr = [];
  insuranceTypesFilteredArr = [];
  Patient : Patient;
  relationshipOriginalArr = [];
  relationshipSelfStatus : boolean = false;
  demographicsForm = {
    titlesOriginalList:[],
    titlesFilteredList: [],
  };
  currInsuranceIndex = -1;
  formSubmitted : boolean = false;
  error_arr = [];
  searchPlanKey : string = "";
  searchField : string = "";
  filterParams = ['plan_name' ,'policy_number' , 'type' ,'date' , 'expiry_date' , 'type_ordinal'];
  patient_inactive_status = false;
  patient_expiry_insurance_status = false;
  effectiveDateSubscription;
  patientSubscription;
  expiry_date_status : boolean = false;
  @Input('selfPayCheck') selfPayCheck;
  addState : boolean = false;
  headerInfoObj = {
    Status : '',
    EligibilityDate : '',
    EligibilityStatus : false,
    ServiceTypeName : ''
  };
  subscriberZipLoader : boolean = false;
  employeeZipLoader : boolean = false;
  modalRef: NgbModalRef;
  primaryCareProvider = {
    pcp_name : '',
    service_provider : '',
    npi : ''
  };
  addressPatterns = alphaNumericSpaceMask();
  noAndCharPatterns = alphaNumericMask();
  cardSide:any;
  //isBackSideScanningEnabled : boolean = false;

  token=localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  frontImgAttachment : string = "";
  backImgAttachment : string = "";
  imageBaseUrl = this.shareData.getOrganizationBaseURL() + api_params.READ_ATTACHMENT_URL+'?token='+this.token+'&tz='+this.tzOffset;


  @ViewChild('eligibilityHistoryView') eligibilityHistoryPopup: ElementRef;
  @ViewChild('planLookupInstance') planLookupInstance: NgbTypeahead;
  @Input('InputFields') InputFields = [];
  @Input('popupSettings') popupSettings:any = {view:'popup'};

  @ViewChild('addAddressPopup') addAdressPopupRef: NgbTypeahead;
  modalConfig : NgbModalOptions = {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false};
  otherBenifitMsgStatus : any  = {}
  serviceBenifitMsgStatus : any  = {}
  locationList = [];
  currentPlanID:string = '';
  currentAddressId = '';
  copaySettings = {
    copayTypeClass : 'col-md-6',
    copayAmountClass : 'col-md-5',
    // showCheckBox : true,
    // showPopup : true,
    view:'popup',
    type : 'charge'

  };
  // addressExist : boolean = false;
  @Input('view') view:string = 'template';
  @Input('patientID') patientID:string = '';
  @Input('current_patient') current_patient = null;
  @Output('updatedInsuranceList') updatedInsuranceList = new EventEmitter<any>();
  @Output('updatedSelfPayCheckEvent') updatedSelfPayCheckEvent = new EventEmitter<any>();


  @ViewChild('addressLookup') addressLookup: NgbTypeahead;
  showInputLoader : boolean = false;
  copay_options = [
    {id : 'Primary_Care', name : 'Primary Care'},
    {id : 'Urgent_Care', name : 'Urgent Care'},
    {id : 'Specialist', name : 'Specialist'},
    {id : 'Emergency_Room', name : 'Emergency Room'},
    {id : 'Procedure', name : 'Procedure'},
    {id : 'Other', name : 'Other'},
  ];
  deductible_options= [];
  paramSubscription;
  insurance_plan_id:string = '';
  currInsurance = null;
  relationshipFilteredArr = [];
  relationshipValSubscription;
  subscriberTitleValSubscription;
  priorityValSubscription;
  getInsuranceList(selected_insurance_id = null){
    
    var paramObj = {
      params : {
        pid : this.pid,
      }
    };
    // this.currInsuranceIndex = -1;
    this.insuranceForm.reset();
    var insureObj = new InsuranceData();
            
    this.insuranceForm.patchValue(insureObj);
    this.addressArr = [];

    
    this.patientService.getInsuranceListing(paramObj).pipe(map(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data && response.data.length>0){
          var insuranceArr : Array<Insurance> = [];
          var preSelectedInsuranceCount = 0;
          var insurance_count = 0;
          var expiry_date_count = 0;
          // console.log('Selected Index:',this.currInsuranceIndex);
         // console.log('RR:',response.data);
          response.data.forEach((insurance,index) => {

            if(selected_insurance_id ){
              if(insurance['id'] == selected_insurance_id){
                this.currInsuranceIndex=index;
                this.getInsuranceData(selected_insurance_id);
              }
            }
            else{

              if(preSelectedInsuranceCount==0) {

                //To pre-select the last insurnace after save
               if(response.data[this.currInsuranceIndex]){
                 this.getInsuranceData(response.data[this.currInsuranceIndex].id);
               }else if(response.data[0]){
                 this.currInsuranceIndex = 0;
                 this.getInsuranceData(insurance['id']);
                 
               }
            
              //To get Ist Insurance Data
              // this.getInsuranceData(response.data[0]['id']);
  
              //To Get the Last Saved Insurance Data and it's selected index
              // if(insurance_id==''){
              //   console.log('Empty Insurance ID:',insurance_id);
              //   this.getInsuranceData(insurance['id']);
              // }else{
              //   console.log('Not Empty Insurance ID:',insurance_id);
              //   this.getInsuranceData(insurance_id);
  
              // }
  
  
  
              //PreSelected Index from list
              // this.currInsuranceIndex = 0;
                preSelectedInsuranceCount++;
              }

            }
          
            
            if(!insurance['active']){
              insurance_count++;
              this.patient_inactive_status = true;
            }
            // console.log('Ex Date:',new Date() > new Date(insurance['expiry_date']));
            if(new Date() > new Date(insurance['expiry_date'])){
              expiry_date_count++;
              this.patient_expiry_insurance_status = true;
            }
            
            // var plan_name = insurance.company ? (this.isFinancialClassEnabled && insurance.company.financial_clause ? insurance.plan_name + ' - ' + insurance.company.financial_clause:insurance.plan_name  ) :  insurance.plan_name ;

            insuranceArr.push(new Insurance(
              insurance['id'],
              insurance['date'],
              insurance['expiry_date'],
              insurance['group_name'],
              insurance['group_number'],
              insurance['active'],
              insurance['is_default'],
              insurance['pid'],
              insurance.plan_name,
              insurance['policy_number'],
              insurance['priority'],
              insurance['provider'],
              insurance['provider_name'],
              insurance['subscriber_relationship'],
              insurance['type'],
              insurance['type_ordinal'],
              insurance['subscriber_relationship_title'],
              insurance['subscriber_policy_number'],
              insurance.company && insurance.company.financial_clause?insurance.company.financial_clause : '',
              insurance['plan_type'],
              insurance['plan_type_name']
               ));
              
          });
          if(insurance_count != insuranceArr.length){
            this.patient_inactive_status = false;
          }
          if(expiry_date_count != insuranceArr.length){
            this.patient_expiry_insurance_status = false;
          }
          response.data = insuranceArr
          return response;
        }
        else{
          this.addInsurance(null);
          response.data = []
          return response;

        }
      }else{
        return response;
      }
    })).subscribe(res=>{
      if(res.code==0){
        this.insuranceList = res.data;
        // console.log('Insurance:',this.insuranceList);

      }
    },err=>{

    });
    
  }

  // Phone Number FormGroup
  // We will get the object of phone numbers from DB that's why 
  // We have to create seperate phone number group in order to avoid 
  // Object to property conversions to patch the value to form

  phone_number_group = this.formBuilder.group({
    home : ['',[]],
    work : ['',[]],
    mobile : ['',[]],
    fax : ['',[]],

  });
  
 
  planAddressForm = this.formBuilder.group({
    // {value : '' , disabled : true}
    company_id : ['',[]],
    line1 : ['',[Validators.required]],
    line2 : ['',[]],
    city : ['' , [Validators.required]],
    state  : ['' , [Validators.required]],
    zip  : ['' , [Validators.required]],
    phone:this.formBuilder.group({
      home: ['',[]],
      mobile: ['',[]],
      work: ['',[]],
    },{validator: groupValidator}),
    fax : ['',[]]
  })
  //Insurance FormGroup
  insuranceForm = this.formBuilder.group({
    // {value : '' , disabled : true}
    plan_name : ['',[Validators.required]],
    insurance_name : ['',[]],
    provider : ['',[]],
    address_text : ['' , [Validators.required]],
    address_id : ['' , []],
    active  : ['' , []],
    is_default : ['',[Validators.required]],
    type : ['' , [Validators.required]],
    front_image  : ['' , []],
    back_image  : ['' , []],
    subscriber_relationship : ['' , [Validators.required]],
    msp_type : [null , []],
    subscriber_policy_number : ['' , []],
    policy_number : ['' , []],
    group_number : ['' , []],
    group_name : ['' , []],
    file_sign_date : ['' , []],
    date : ['' , []],
    expiry_date : ['' , []],
    copay : ['' , []],
    copay_amount : ['' , []],
    copay_values : this.formBuilder.group({
      Emergency_Room: ['0',[]],
      Other: ['0',[]],
      Primary_Care: ['0',[]],
      Procedure: ['0',[]],
      Specialist: ['0',[]],
      Urgent_Care: ['0',[]]
    }),
    deductible : ['' , []],
    deductible_amount : ['' , []],
    deductible_values : this.formBuilder.group({
      In_Network: ['0',[]],
      Out_Of_Network: ['0',[]]
    }),
    subscriber_title : ['' , []],
    subscriber_fname : ['' , []],
    subscriber_mname : ['' , []],
    subscriber_lname : ['' , []],
    subscriber_gender : ['' , []],
    subscriber_ss : ['' , []],
    subscriber_DOB : ['' , []],
    subscriber_street : ['' , []],
    subscriber_street2 : ['' , []],
    subscriber_city : ['' , []],
    subscriber_state : ['' , []],
    subscriber_postal_code : ['' ,{
      updateOn: 'blur'
   }],
    subscriber_phone : this.phone_number_group,
    subscriber_email : ['' , []],
  
    subscriber_employer : ['' , []],
    subscriber_employer_id : ['' , []],
    subscriber_employer_city : ['' , []],
    // subscriber_employer_country : ['' , []],
    subscriber_employer_postal_code : ['' ,{
      updateOn: 'blur'
   }],
    subscriber_employer_state : [null , []], 
    subscriber_employer_street : ['' , []], 
    subscriber_employer_street2 : ['' , []], 
    plan_type : ['',[]],
    co_insurance : ['',[]],
    is_oop  : [false , []], 
    total_oop : ['' , []], 
    oop_met : ['',[]],
    deductible_met : ['',[]],
    comments : ['',[]]
   // selfPayCheck : ['',[]],
    
  })
  getInsuranceTypeList(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      this.insuranceTypesOriginalArr = [];
      if(response.code==0){
        if(response.data){
          var data = response.data;
          for(let i=0;i<data.length;i++){
            if(data[i].option_id!="PA"){
              this.insuranceTypesOriginalArr.push(data[i]);

            }

          }
          this.insuranceTypesFilteredArr = [...this.insuranceTypesOriginalArr];
        }
      }
    },err=>{

    });
  }
  getInsuranceData(insurance_id){
    //console.log('openEditAddress getInsurance Data');
    this.is_from_pcc_insurance  = false;
    this.pcc_planName  = '';
    this.pcc_insuredParty  = null;
    this.shareData.showHideLoader('show');
  // this.insuranceForm.get('plan_name').disable();

    var params = {
      params : {
        id : insurance_id
      }
    }
    var addressObj = {name : '' , id : ''};

    this.patientService.getInsuranceData(params).pipe(map(res=>{
      var response = res['response'];
       this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          // console.log('Final Res:',response.data);
          var data = response.data;
          if(data && data['allowInsurancePlanUpdate']){
            this.insuranceForm.get('plan_name').enable();
          }else{
            this.insuranceForm.get('plan_name').disable();
          }
          if(data.pid && !this.isFromPatientModule){
            this.getDemographicsData(data.pid);
          }
          var address = null;
          var iCmp = null;
          var employer_id = "";
          if(data.Address){
            var addrs = data.Address;
            this.currentAddressId = addrs.id;
            addressObj.name = addrs.address_text;
            addressObj.id = addrs.id;
            address = new InsuranceAddress(addrs.id ,addrs.foreign_id ,addrs.address_text , addrs.country ,addrs.city,addrs.state,addrs.line1,addrs.line2,addrs.email,addrs.contact_person,addrs.plus_four,addrs.phone,addrs.zip,addrs['home']?addrs['home']:'',addrs['mobile']?addrs['mobile']:'',addrs['work']?addrs['work']:'' )
          }
          
          if(data.InsuranceCompany){
            var cmp = data.InsuranceCompany;
            iCmp = new insuranceCompany(cmp.Address,cmp.active,cmp.alt_cms_id,cmp.attn,cmp.billing_provider_id,cmp.category,cmp.claim_indicator,cmp.claim_indicator_title,cmp.cms_id,cmp.freeb_type,cmp.cob_claims,cmp.id,cmp.name,cmp.payer_id,cmp.payer_name,cmp.rendering_provider_id,cmp.required_rendering,cmp.service_location_id,cmp.x12_default_partner_id,cmp.x12_receiver_id,cmp.plan_type)
            
            if (data.InsuranceCompany.PolicyNumberFormat && data.InsuranceCompany.PolicyNumberFormat.length > 0) {
              this.policy_number_formats = data.InsuranceCompany.PolicyNumberFormat.map(item => item.InsurancePolicyNumberFormat.format);
            } else {
              this.policy_number_formats = [];
            }
          }
          if(data.subscriber_employer_id){
            employer_id = data.subscriber_employer_id;
          }
          
          if(data.copay==""){
            data.copay = null;
          }
          if(data.deductible==""){
            data.deductible = null;
          }
          data.total_oop =  data.total_oop? data.total_oop : 0;
          data.oop_met = data.oop_met? data.oop_met : 0;
          data.deductible_met = data.deductible_met? data.deductible_met : 0;
          data.deductible_amount = data.deductible_amount? data.deductible_amount : 0;
          data.msp_type = data.msp_type? data.msp_type.split(',') : [];
          // var plan_name = data.InsuranceCompany ? (data.InsuranceCompany.financial_clause ? data.plan_name + ' - ' + data.InsuranceCompany.financial_clause:data.plan_name  ) :  data.plan_name ;

          var iData = new InsuranceData(
            address,
            iCmp,
            data.accept_assignment,
            data.active,
            data.address_id ,
            data.back_image ,
            data.copay ,
            data.copay_amount,
            data.copay_values,
            data.deductible ,
            data.deductible_amount,
            data.deductible_values,
            data.date ,
            data.expiry_date ,
            data.file_sign_date ,
            data.front_image ,
            data.group_name ,
            data.group_number ,
            data.id ,
            data.insurance_type_code ,
            data.is_default,
            data.pid,
            data.plan_name ,
            data.policy_number ,
            data.policy_type ,
            data.priority ,
            data.provider ,
            data.subscriber_DOB ,
            data.subscriber_city ,
            data.subscriber_country ,
            data.subscriber_employer ,
            employer_id,
            data.subscriber_employer_city ,
            data.subscriber_employer_country ,
            data.subscriber_employer_postal_code ,
            data.subscriber_employer_state ,
            data.subscriber_employer_street ,
            data.subscriber_employer_street2 ,
            data.subscriber_fname ,
            data.subscriber_gender ,
            data.subscriber_lname ,
            data.subscriber_mname ,
            data.subscriber_phone ,
            data.subscriber_phone_type,
            data.subscriber_policy_number ,
            data.subscriber_postal_code ,
            data.subscriber_relationship ,
            data.subscriber_sex ,
            data.subscriber_ss ,
            data.subscriber_state ,
            data.subscriber_street ,
            data.subscriber_street2 ,
            data.subscriber_title ,
            data.type ,'',
            data.msp_type,
            data.plan_type,
            data.co_insurance,
            data.is_oop,
            data.total_oop,
            data.oop_met,
            data.deductible_met,
            data.comments
          )
          response.data = iData
          return response;
        }
      }else{
        return response;
      }
    })).subscribe(res=>{
    
    //console.log('openEditAddress Insurance Data:',res);
      if(res.code==0){
    //console.log('openEditAddress RES Data:',res);
        this.insuranceObj = res.data;
        this.addressArr = [];
        //General Insurance service call return all addresses but we need to 
        //display only Active addresses. So address lookup service call added here.
        if(this.insuranceObj.InsuranceCompany && this.insuranceObj.InsuranceCompany.id){
          this.getPlanAddressList(this.insuranceObj.InsuranceCompany.id);
        }


      
        this.insuranceForm.reset();
        if(this.insuranceObj.subscriber_employer_state==""){
          this.insuranceObj.subscriber_employer_state = null;
        }
        if(this.insuranceObj.subscriber_state==""){
          this.insuranceObj.subscriber_state = null;
        }
        this.insuranceForm.patchValue(this.insuranceObj);
        
        if(this.policy_number_formats && this.policy_number_formats.length>0){
          //Validate Policy Number Format in Edit case
          this.validatePolicyNumberFormat();
        }
        this.form.insurance_name.setValue(this.insuranceObj.plan_name);
        this.form.subscriber_DOB.setValue(this.shareData.convertDate(this.insuranceObj.subscriber_DOB,true));
        this.form.file_sign_date.setValue(this.shareData.convertDate(this.insuranceObj.file_sign_date,true));
        this.form.date.setValue(this.shareData.convertDate(this.insuranceObj.date,true));
        this.form.expiry_date.setValue(this.shareData.convertDate(this.insuranceObj.expiry_date,true));
        if(this.insuranceObj.subscriber_relationship=="18"){
          this.relationshipSelfStatus = true;
        }else{
          this.relationshipSelfStatus = false;
        }
        // To apply validation for relationship
        this.changeRelationship(this.insuranceObj.subscriber_relationship);
        this.currentPlanID = this.insuranceObj.provider;
        this.insuranceForm.get('address_text').setValue(addressObj);
        if(this.insuranceObj.plan_type == '2'){
          this.isDental = true;
        }else{
          this.isDental = false;
        }

        // console.log('Plan id:',this.insuranceObj);
        
        // BELOW FUNCTION IS NOT IN USE ANYMORE BECAUSE IF DENTAL IS
        // ENABLED PLAN TYPE DROPDOWN WILL BE DISABLED NOT MATTER WHAT.
        // this.changePlanTypeState(this.insuranceObj.InsuranceCompany);
        this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
        this.frontImgAttachment = this.insuranceObj.front_image;
        this.backImgAttachment = this.insuranceObj.back_image;
        this.validateOOPFieldStatus();
        this.validateDeductibleFieldStatus();
        this.calculateDeductibleRemaining();
        this.calculateOOPRemaining();
        this.updatePatientBannerInsurances();
      }
    },err=>{
    });
  }
  get form(){
    return this.insuranceForm.controls;
  }
  get phone_form(){
    return this.phone_number_group.controls;
  }

  beforeSavingInsurance(obj : InsuranceData){
    
    obj.pid = this.pid
    if(obj.plan_name){
      if(obj.plan_name['name'] && obj.plan_name['id'] ){
        var label = obj.plan_name['name'];
        var val = obj.plan_name['id'];
        obj.plan_name = label;
        obj.provider = val;
      }
      if(obj['address_text']['name'] && obj['address_text']['id'] ){
        var label = obj['address_text']['name'];
        var val = obj['address_text']['id'] ;
        obj.address_id = val;
        if(this.is_from_pcc_insurance){
          obj['address'] = label;
        }
      }
    }else{
      obj['plan_name'] = obj['insurance_name'];
      obj.provider = obj['provider'];
    }
    
    obj.plan_name = obj.plan_name.indexOf(' - ') ? obj.plan_name.split(' -')[0] : obj.plan_name;
    obj.insurance_name = obj.insurance_name.indexOf(' - ') ? obj.insurance_name.split(' -')[0] : obj.insurance_name;


    if(this.insuranceObj['id']){
      obj.id = this.insuranceObj.id;
    }
    if(this.insuranceObj.Address){
      obj.Address = this.insuranceObj.Address;
    }
    if(this.insuranceObj.InsuranceCompany){
    obj.InsuranceCompany = this.insuranceObj.InsuranceCompany;
    }
    //Convert yyyy-mm-dd format DOB
     var tempDate : any = obj.subscriber_DOB;
     if(tempDate){
      obj.subscriber_DOB = this.dateParser.format(tempDate);
      obj.subscriber_DOB = convertDate(obj.subscriber_DOB);
     }

     //Convert yyyy-mm-dd format for file sign date.
     tempDate = obj.file_sign_date;
     if(tempDate){
      obj.file_sign_date = this.dateParser.format(tempDate);
      obj.file_sign_date = convertDate(obj.file_sign_date);
     }

     //Convert yyyy-mm-dd format for effective date.
     tempDate = obj.date;
     if(tempDate){
      obj.date = this.dateParser.format(tempDate);
      obj.date = convertDate(obj.date);
     }

     //Convert yyyy-mm-dd format for Expiry date.
     tempDate = obj.expiry_date;
     if(tempDate){
      obj.expiry_date = this.dateParser.format(tempDate);
      obj.expiry_date = convertDate(obj.expiry_date);
     }
     if(!obj.copay){
      obj.copay = '';
     }
    if(!obj.copay){
      obj.copay = "";
    }
    if(!obj.deductible){
      obj.deductible = "";
      obj.deductible_amount = 0;
    }
    obj['front_image'] = this.frontImgAttachment;
    obj['back_image'] = this.backImgAttachment;
    if(obj['plan_type']=='1'){
      obj['plan_type_name'] = 'Professional';
    }else if(obj['plan_type']=='2'){
      obj['plan_type_name'] = 'Dental';
    }else if(obj['plan_type']=='3'){
      obj['plan_type_name'] = 'Both';
    }else if(obj['plan_type']=='4'){
      obj['plan_type_name'] = 'Institutional';
    }
    if(this.is_from_pcc_insurance){
      obj['record_id'] = '1';
    }
    if(obj.msp_type && obj.msp_type.length>0){
      obj.msp_type = obj.msp_type.toString();
    }else{
      obj.msp_type = null;
    }
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  saveInsurance(isPolicyNmbrSame:boolean=false,isFromEncounterEsuperbillsWarningPopup = false){
    let saveObj : InsuranceData = null;
    this.formSubmitted = true;
    this.error_arr = [];
    //For Relationship other than Self add 
    //subscriber form and it's validators
    this.checkInDefault();
    // const value = this.insuranceForm.get('plan_name').value;
    // if((typeof value == 'string' || typeof value != 'undefined') &&  this.insuranceForm.get('plan_name').dirty){
    //   this.insuranceForm.get('plan_name').setValue('');
    //   this.clearAddressList();
    //   this.toasterService.error('Please select plan from the list.');
    // }
    if(this.insuranceForm.valid){
      saveObj = Object.assign({},this.insuranceForm.getRawValue());
      this.beforeSavingInsurance(saveObj);
      if(isPolicyNmbrSame){
        saveObj['force_save']=1;
      }else{
        delete saveObj['force_save'];
      }
      if(isFromEncounterEsuperbillsWarningPopup){
        saveObj['key']=true;
      }else{
        delete saveObj['key'];
      }
      this.shareData.showHideLoader('show');
      this.patientService.saveInsurance(saveObj).subscribe(res=>{
        var response = res['response'];
        this.formSubmitted = false;
        if(response.code==0){
          /****************************************************
            CC-32619 - If any new insurance added for new patient.
            It shouldn't be on selfpay.
           *****************************************************/
          if(this.insuranceList && this.insuranceList.length<=0 && this.currentPracticeId != '165'){
            this.selfPayCheck = false;
            this.setSelfPatientStatus(true);
          }

          //this.uploadPatientDocs();
          if(saveObj['id']){
            this.getInsuranceList(saveObj['id']);
            this.toasterService.success('Insurance updated successfully.');
          }else{
            this.getInsuranceList();
            this.toasterService.success('Insurance saved successfully.');
          }
          this.shareData.showHideLoader('hide');
          if(this.currentPracticeId != '165'){
            this.checkSelfPay({id :saveObj.id , active : saveObj.active , expiry_date : saveObj.expiry_date});
          }
          if(this.view=='popup'){
            this.updatedInsuranceList.emit({
              pid : this.pid,
              inputFields:this.InputFields
            });
            if(this.popupSettings && this.popupSettings.modal){
              this.popupSettings.modal.close();
            }
          }
         

        }else if(response.code==-1){
          this.toasterService.error(response.msg);
          this.shareData.showHideLoader('hide');
        }else if(response.code==-20){
          this.shareData.showHideLoader('hide');
          this.policyNumbrWarningMessage=response.msg;
          this.modalService.open(this.policyNumberWarningPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=>{
          if(popRes == 'yes'){
            this.saveInsurance(true);
          }
        })  
       }
       else if(response.code==-98){
        this.shareData.showHideLoader('hide');
        this.effectiveDatesOverlapWarningMessage=response.msg;
        this.modalService.open(this.effectiveDatesOverlapWarningPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=>{
      })  
     }
     else if(response.code==-99){
        this.shareData.showHideLoader('hide');
        this.encounterEsuperbillsWarningMessage=response.msg;
        this.modalService.open(this.encounterEsuperbillsWarningPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=>{
        if(popRes == 'yes'){
          this.saveInsurance(false,true);
        }
      })  
    }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

  
      })
    }else{
      console.log(this.insuranceForm);
      console.log(this.insuranceForm.getRawValue());
    }
   
  }
  checkInDefault()
  {
    if(!this.form.is_default.value && this.form.type.value){
     
      let is_any = this.insuranceList.filter(p=>p.type ==this.form.type.value 
        && p.is_default == true 
        && p.active == true
        && this.insuranceObj.id != p.id );
      if(is_any.length<=0)
      {
        var type_= this.insuranceTypesOriginalArr.filter(p=>p.option_id == this.form.type.value);
        type_ = type_.length > 0 ? type_[0].title: '';
        this.toasterService.info('Atlest one default '+ type_ +' Insurance is required.');
        this.form.is_default.setValue(null,{emitEvent:false});
      }
    }  
  }
  checkEffectiveDateStatus(){
    if(this.form.date.value==""){
      this.form.expiry_date.disable();
    }
    this.effectiveDateSubscription = this.form.date.valueChanges.subscribe(val=>{
      if(val!=null && val!=''){
        if(this.form.date.hasError('ngbDate')){
          //this.expiry_date_status = true;
          this.form.expiry_date.disable();
        }else{
          //this.expiry_date_status = false;
          this.form.expiry_date.enable();
        }
      }else{
        //this.expiry_date_status = true;
        this.form.expiry_date.disable();
      }
    });
  }
  changeRelationship(event){
    // console.log('Change Relation:',event.target.value);
    if(event=="18"||event==""){
      this.relationshipSelfStatus = true;
      this.form.subscriber_fname.clearValidators();
      this.form.subscriber_lname.clearValidators();
      // this.form.subscriber_gender.clearValidators();
      // this.form.subscriber_DOB.clearValidators();
      this.form.subscriber_street.clearValidators();
      this.form.subscriber_city.clearValidators();
      this.form.subscriber_state.clearValidators();
      this.form.subscriber_postal_code.clearValidators();
      this.form.subscriber_policy_number.clearValidators();
      this.phone_number_group.get('home').clearValidators();

      this.form.policy_number.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.policy_number.setErrors({required : true});
    }else{
      this.relationshipSelfStatus = false;
      this.form.subscriber_fname.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.subscriber_policy_number.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.subscriber_lname.setValidators([Validators.required,NoWhitespaceValidator()]);
     
      this.form.subscriber_street.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.subscriber_city.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.subscriber_state.setValidators([Validators.required]);
      this.form.subscriber_postal_code.setValidators([Validators.required]);
      this.form.subscriber_fname.setErrors({required : true});
      this.form.subscriber_lname.setErrors({required : true});

      // this.form.subscriber_gender.setValidators([Validators.required]);
      // this.form.subscriber_DOB.setValidators([Validators.required]);
      // this.form.subscriber_gender.setErrors({required : true});
      // this.form.subscriber_DOB.setErrors({required : true});

      this.form.subscriber_street.setErrors({required : true});
      this.form.subscriber_city.setErrors({required : true});
      this.form.subscriber_state.setErrors({required : true});
      this.form.subscriber_postal_code.setErrors({required : true});
      this.form.subscriber_policy_number.setErrors({required : true});
      this.form.policy_number.clearValidators();

      if(this.phone_form.home.value=='' && this.phone_form.work.value=='' && this.phone_form.mobile.value==''){
        this.phone_number_group.get('home').setValidators([Validators.required]);
        this.phone_number_group.get('home').setErrors({required : true})
      }
    }

    this.form.subscriber_fname.updateValueAndValidity();
    this.form.subscriber_lname.updateValueAndValidity();
    this.form.subscriber_gender.updateValueAndValidity();
    this.form.subscriber_DOB.updateValueAndValidity();
    this.form.subscriber_street.updateValueAndValidity();
    this.form.subscriber_city.updateValueAndValidity();
    this.form.subscriber_state.updateValueAndValidity();
    this.form.subscriber_postal_code.updateValueAndValidity();
    this.form.subscriber_policy_number.updateValueAndValidity();
    this.form.policy_number.updateValueAndValidity();

    this.phone_number_group.get('home').updateValueAndValidity();
    if(this.policy_number_formats && this.policy_number_formats.length>0){
      this.validatePolicyNumberFormat();
    }
  }
  
  setSelfPatientStatus(showToaster :boolean = false){
   if(showToaster){
     this.shareData.showHideLoader('show');
   }
    let pay_status = this.selfPayCheck;
    if(pay_status==null || pay_status==false){
      pay_status = 0;
    }
    if(pay_status==true){
      pay_status = 1;
    }

    var obj = {
        pid : this.pid,
        self_pay : pay_status
    }
    this.patientService.savePatientSelfPay(obj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.selfPayCheck = obj.self_pay;
        if(this.Patient){
          
          if(this.Patient.self_pay || this.Patient.self_pay=='0'){
            this.Patient.self_pay = obj.self_pay;
            this.shareData.setPatient(this.Patient);
          }
        
        }
        
        if(showToaster){
          this.toasterService.success(response.msg);
          this.shareData.showHideLoader('hide');

        }
        if(this.view=='popup'){
          this.updatedSelfPayCheckEvent.emit({
            pid : this.pid,
            self_pay : this.selfPayCheck
          });
        }

      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);


    });
  }
  checkSelfPay(obj){
    var insurance_count = 0;
    var expiry_date_count = 0;
    this.patient_expiry_insurance_status=false;
    this.patient_inactive_status=false;
    for(var i=0; i<this.insuranceList.length;i++){
      if(this.insuranceList[i].id==obj.id){
        if(!obj['active']){
          insurance_count++;
          this.patient_inactive_status = true;
        }
        if(obj['expiry_date'] && (new Date() > new Date(obj['expiry_date']))){
          expiry_date_count++;
          this.patient_expiry_insurance_status = true;
         
        }
      }else{
        if(!this.insuranceList[i]['active']){
          insurance_count++;
          this.patient_inactive_status = true;
        }
        if(this.insuranceList[i]['expiry_date'] && (new Date() > new Date(this.insuranceList[i]['expiry_date']))){
          expiry_date_count++;
          this.patient_expiry_insurance_status = true;
        }
      }

    }
  

    if(insurance_count!=this.insuranceList.length){
      this.patient_inactive_status = false;
    }
    if(expiry_date_count!=this.insuranceList.length){
      this.patient_expiry_insurance_status = false;
    }
   
    if(this.patient_expiry_insurance_status==true || this.patient_inactive_status==true){
      //this.form.selfPayCheck.setValue(1);
      this.selfPayCheck = 1;
    }else{
     this.selfPayCheck = 0;

    }
    this.setSelfPatientStatus();
  }
  getCurrentPatient(){
    if(this.view!='popup'){
      this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
        this.Patient = res;
        if(this.Patient!=null){
          // //These are called here bcz pid is required to get data
          // //from them.
          // this.getInsuranceList();
          if(this.Patient.self_pay=="1"){
          this.selfPayCheck = 1;
          }else if(this.Patient.self_pay=="0"){
            this.selfPayCheck = 0;
          }
        }
      },err=>{
      });
    }else{
      this.Patient = this.current_patient;
    }
  }
 
  updateInsuranceCard(file,card_side){
    if(file.target.files && file.target.files[0]){
      this.cardSide = card_side;
      
      var fileObj = file.target.files[0];
      var file_type = fileObj.type;
      if (file_type != "image/jpeg" && file_type != "image/jpg" && file_type != "image/bmp" && file_type != "image/gif" && file_type != "image/png") {
        this.toasterService.error('Please upload only JPEG,JPG,BMP,GIF,PNG file.');
        return false;
      }
      var data = {'file': fileObj, 'file_type': file_type};
      
      var fd = new FormData();
      fd.append('file', data.file);
      fd.append('type', 'image');
      fd.append('file_type', data.file_type);
      var paramsObj = {
       params : {
         pid : this.pid,
       }
     }
     this.shareData.showHideLoader('show');
      this.patientService.uploadAttachment(fd,paramsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.toasterService.success(response.msg);
          if(response.data){
            if(card_side == 'front'){
              if(this.frontImgAttachment != '' && this.backImgAttachment != '') {
                
                this.clearBackSideImage();
                this.frontImgAttachment = response.data.attachment_id;

                  if(this.isInsuranceScanCardEnabled) {
                    this.postImageByCardSide(data.file,this.uploadedFrontImage);
                  }
                  else {
                   // this.frontImgAttachment = '';
                    this.toasterService.error('Insurance scan card is not configured. Please contact your administrator.');
                  }
              }
              else {
                
                    this.frontImgAttachment = response.data.attachment_id;

                    if(this.isInsuranceScanCardEnabled) {
                      this.postImageByCardSide(data.file,this.uploadedFrontImage);
                    }
                    else {
                      //this.clearFrontSideImage();
                      this.shareData.showHideLoader('hide');
                      this.toasterService.error('Insurance scan card is not configured. Please contact your administrator.');
                    }
              }
              
              
      }else if(card_side == 'back'){
              if(this.frontImgAttachment == '') {
                this.shareData.showHideLoader('hide');
                this.toasterService.error('Please upload front image first');
                this.clearBackSideImage();       
              }
              else {
                this.backImgAttachment = response.data.attachment_id;
                if(this.isInsuranceScanCardEnabled) {
                  this.postImageByCardSide(data.file,this.uploadedFrontImage);
                  }
                  else {
                    this.shareData.showHideLoader('hide');
                    this.toasterService.error('Insurance scan card is not configured. Please contact your administrator.');
                  }
              }
            }
          }
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{  
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
   

    }
   
  }
  postImageByCardSide(imageToUpload,uploadedFrontImage) {
    const fileReader = new FileReader();
    this.imageToBase64(fileReader, imageToUpload).subscribe(base64image => {
      if(this.cardSide == 'front') {
        this.uploadedFrontImage = base64image;
      }
      this.createDocumentInstance(base64image,this.uploadedFrontImage);
    });
  }
  imageToBase64(fileReader: FileReader, fileToRead: File): Observable<string> {
    fileReader.readAsDataURL(fileToRead);
    return fromEvent(fileReader, 'load').pipe(pluck('currentTarget', 'result'));
  }
  postImage(blobData,uploadedFrontImage,instanceID) {
    let imageSide = 0;
    let imageToUpload;
    if(this.cardSide == 'front' || (this.cardSide == 'back' && uploadedFrontImage != null)) {
      imageSide = 0;
    }
    if(this.cardSide == 'back' && uploadedFrontImage == null) {
      imageSide = 1;
    }
    if(this.cardSide == 'front' || (this.cardSide =='back' && uploadedFrontImage == null)){
      imageToUpload = blobData;
    }else{
      imageToUpload = uploadedFrontImage;
    }
    this.shareData.showHideLoader('show');
    this.acuantService.uploadImageOnAcuantInstance(instanceID,imageToUpload,imageSide).subscribe(res =>{
      this.shareData.showHideLoader('hide');
      if(this.cardSide =='back' && uploadedFrontImage != null) {
        uploadedFrontImage = null;
        this.postImage(blobData,uploadedFrontImage,instanceID);
      }else{
        //this.getImageQualityMetric(this.instanceID,this.cardSide);
        this.getMedicalCardData(instanceID);
      }
    },err => {
      this.shareData.showHideLoader('hide');
      console.log("posttImage Error" + err.message);
    })
  }
  getImageQualityMetric(instanceID,side) {
    this.acuantService.getImageQualityMetric(instanceID,side).subscribe(res =>{
      console.log("getImageQualityMetric  response: ", res);
      let response = res;

      //  if(response.SharpnessMetric < 50 || response.GlareMetric < 50) {
      //   this.shareData.showHideLoader('hide');
      //   if(side == 'front') {
      //     this.resetInsuranceFormAndSetDefaults();
      //   }
      //   this.toasterService.error('Please upload a clear picture of your medical card.');
      //   this.deleteInstance();
      //   if(side == 'front')
      //       this.clearFrontSideImage();
      //    else 
      //        this.clearBackSideImage();   
      // }
      // else {
      //   this.shareData.showHideLoader('hide');
      //   this.getMedicalCardData(this.instanceID,this.subscriptionId);
      // }            
    },err => {
      this.shareData.showHideLoader('hide');
      console.log("getImageQualityMetric Error: " + err.message);
    })   
  }
  getMedicalCardData(instanceID){
    this.shareData.showHideLoader('show');
    this.acuantService.scanMedicalCardData(instanceID).subscribe(res =>{
      this.shareData.showHideLoader('hide');
      console.log("getMedicalCardData  response: ", res);
      this.resetInsuranceFormAndSetDefaults();
      this.response = res;
      //this.deleteInstance();
      // if(this.response.GroupNumber && this.response.GroupNumber != '') {
        this.insuranceForm.controls['subscriber_lname'].setValue(this.response.LastName);
        this.insuranceForm.controls['subscriber_fname'].setValue(this.response.FirstName);
        if(this.response.MiddleName != '' || this.response.MiddleName != null) {
          this.insuranceForm.controls['subscriber_mname'].setValue(this.response.MiddleName);
        }
        this.insuranceForm.controls['group_number'].setValue(this.response.GroupNumber);
        if(this.response.GroupName != '') {
          this.insuranceForm.controls['group_name'].setValue(this.response.GroupName);
        }
        if(this.response.DateOfBirth != '') {
          this.insuranceForm.controls['subscriber_DOB'].setValue(this.dateParser.parse(this.response.DateOfBirth));
        }
        if(this.response.EffectiveDate != '') {
          this.insuranceForm.controls['date'].setValue(this.dateParser.parse(this.response.EffectiveDate));
        }
        if(this.response.ExpirationDate != '') {
          this.insuranceForm.controls['expiry_date'].setValue(this.dateParser.parse(this.response.ExpirationDate));
        }
        
        if(this.response.Employer != '') {
          this.insuranceForm.controls['subscriber_employer'].setValue(this.response.Employer);
        }
        
        if(this.response.PlanProvider != '') {
          this.insuranceForm.controls['plan_name'].setValue(this.response.PlanProvider);
          this.getCompaniesList(this.response.PlanProvider).subscribe(res=> {
            if(res && res.length > 0) {
              this.currentPlanID = res[0].id;
            this.insuranceForm.get('provider').setValue(res[0].id);
            this.form.plan_type.setValue(res[0].plan_type);
            var addressObj;
              this.getPlanAddressListByPlanID(res[0].id).subscribe(addressList=> {
                this.addressArr = addressList;

                if(this.addressArr.length > 0 && this.response.ListAddress.length > 0) {
                  const filteredAddress = this.addressArr.filter(obj => {
                    let addr = obj.name.replace(/,/g, '').replace(/ /g,'');
                    let acuant_addr = this.response.ListAddress[0].FullAddress.replace(/,/g, '') + ' USA';
                    acuant_addr = acuant_addr.replace(/ /g,'');
                    return addr == acuant_addr;
                  });
                  if(filteredAddress.length > 0) {
                    addressObj = {id : filteredAddress[0].id , name : filteredAddress[0].name};
                    this.insuranceForm.get('address_text').setValue(addressObj);
                    this.insuranceForm.get('address_id').setValue(filteredAddress[0].id);
                    this.currentAddressId = filteredAddress[0].id;
                  }
                  else {
                    addressObj = {id : this.addressArr[0].id , name : this.addressArr[0].name};
                    this.insuranceForm.get('address_text').setValue(addressObj);
                    this.insuranceForm.get('address_id').setValue(this.addressArr[0].id);
                    this.currentAddressId = this.addressArr[0].id;
                    this.saveAddressByPlanId(this.response.ListAddress,this.response.ListTelephone,res[0].id,true);
                  }
                }
                else if(this.addressArr.length > 0 && this.response.ListAddress.length == 0) {
                    addressObj = {id : this.addressArr[0].id , name : this.addressArr[0].name};
                    this.insuranceForm.get('address_text').setValue(addressObj);

                    this.insuranceForm.get('address_id').setValue(this.addressArr[0].id);
                    this.currentAddressId = this.addressArr[0].id;
                }
                else if(this.addressArr.length == 0 && this.response.ListAddress.length > 0) {
                  this.saveAddressByPlanId(this.response.ListAddress,this.response.ListTelephone,res[0].id,false);
                }
                else {
                  this.saveAddressByPlanId(this.response.ListAddress,this.response.ListTelephone,res[0].id,false);
                }
                
              })
              
            }else{
              this.createPlan(this.response.PlanProvider,this.response.PayerId,this.response.ListAddress,this.response.ListTelephone);
            }
          
          },err=>{
            this.toasterService.error(err.message);
            this.shareData.showHideLoader('hide');
          })
        }

        // if(this.response.ListAddress.length > 0) {
        //   this.insuranceForm.controls['subscriber_street'].setValue(this.response.ListAddress[0].FullAddress);
        //   this.insuranceForm.controls['subscriber_city'].setValue(this.response.ListAddress[0].City);
        //   this.insuranceForm.controls['subscriber_state'].setValue(this.response.ListAddress[0].State);
        //   this.insuranceForm.controls['subscriber_postal_code'].setValue(this.response.ListAddress[0].Zip);
        // }
        
        if(this.response.ListTelephone.length > 0) {
          if(this.response.ListTelephone[0])
                this.phone_form.home.setValue(this.response.ListTelephone[0].Value);
          if(this.response.ListTelephone[1])
                  this.phone_form.mobile.setValue(this.response.ListTelephone[1].Value);
          if(this.response.ListTelephone[2])
                  this.phone_form.work.setValue(this.response.ListTelephone[2].Value);
        }
        
        if(this.response.CopayEr != '' && this.response.CopayEr.indexOf('%') == -1)
              this.insuranceForm.get(['copay_values','Emergency_Room']).setValue(this.response.CopayEr.replace("$", ""));
        if(this.response.CopayUc != '' && this.response.CopayUc.indexOf('%') == -1)
              this.insuranceForm.get(['copay_values','Urgent_Care']).setValue(this.response.CopayUc.replace("$", ""));
        if(this.response.CopaySp != '' && this.response.CopaySp.indexOf('%') == -1)
              this.insuranceForm.get(['copay_values','Specialist']).setValue(this.response.CopaySp.replace("$", ""));

        if(this.response.MemberId != '') 
              this.insuranceForm.controls['policy_number'].setValue(this.response.MemberId);

        this.insuranceForm.controls['type'].setValue('');
        this.insuranceForm.controls['msp_type'].setValue(null);
      // }
      // else {
      //   this.shareData.showHideLoader('hide');
      //   this.clearFrontSideImage();
      //   this.resetInsuranceFormAndSetDefaults();
      //   this.toasterService.error('Unable to scan. Please Upload valid medical card image');
      // }
      
      
    },err => {
      console.log('Closing getMedicalCardData Loader Start:');

      this.clearFrontSideImage();
      this.shareData.showHideLoader('hide');
      this.resetInsuranceFormAndSetDefaults();
      console.log("getMedicalCardData Error: " + err.message);
      //this.toasterService.error(err.message);
      this.toasterService.error('Unable to scan. Please Upload valid medical card image');
    })
  }
  coverImgLoaded(){
    this.shareData.showHideLoader('hide');
  }
  editItem(event){
    event.stopPropagation();
    
  }
  deleteItem(e){
    e.stopPropagation();
  }
  getCompaniesList(keyword?:string){
    // Lookup Api is removed from here
    // Because if any inactive plan could not be search from lookup
    // during scanning process. 

    var paramObj = {
      params : {
        role : '1',
        page : 1,
        start : '0',
        limit : 10,
        all : 'true',
        keyword : keyword,
        ipms:true,
      }
    }
    this.shareData.showHideLoader('show');
    var result= this.settingService.getPlanListByKeyword(paramObj);
     return result.pipe(map(res=>{
       this.shareData.showHideLoader('hide');
       let response = res['response'];
       if(response.code==0){
          return response['data'];
       }else if(response.code==-1){
          this.toasterService.error(response.msg);
          return null; 
       }
    }))
  }
  //Type Ahead function for Provider Search
  // searchPlan = (text$: Observable<string>) =>
  //     text$.pipe(
  //       debounceTime(200),
  //       distinctUntilChanged(),
  //       switchMap(term =>term.length<3?[]:this.companiesList.length!=0 && this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
  //     term==""?of(this.companiesList):this.getCompaniesList(term))
  //     )

    

    eligibilityHistoryList : Array<PatientEligibility> = [];
    subscriberObj = new Subscriber('','','','','','','');
    payerObj = new Payer('','','');
    providerObj = new Provider('','','','');
    otherBenifits : OtherBenifits =  {} as any;
    benifitErrors =  {} as any;
    otherBenifitKeys = [];
    errorKeys = [];
    serviceTypeBenifits : OtherBenifits =  {} as any;
    serviceTypeBenifitKeys = [];
    patientObj = {
      subscriber_name : '',
      gender : '',
      dob : '',
      address : '',
      relationship : ''
    };
    // activeCoverageArr : Array<EligibilityBenifit> = [];
    // benifitDescriptionArr : Array<EligibilityBenifit> = [];
    // coInsuranceArr : Array<EligibilityBenifit> = [];
    // coPayment : Array<EligibilityBenifit> = [];
    // Deductible : Array<EligibilityBenifit> = [];

    providerList = [];


  showEligibilityHistory(event,currInsurance){
      console.log('planList:',this.insuranceList);
      event.stopPropagation();
      this.currInsurance = currInsurance;
      this.insurance_plan_id = currInsurance.provider;
      this.modalService.open(this.eligibilityHistoryPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }
    
    getProvidersList(providerKeyword){
      this.showInputLoader = true;
      var result= this.patientService.getProviderListing({
        params:{
        keyword : providerKeyword,
        provider_type : 'rendering'
        // actor_id : this.actor_id,
        // practice_id : this.currentPracticeId,
        //role : this.role
      }});
      return result.pipe(map(res=>{
      this.showInputLoader = false;

        this.providerList = res['response']['data'];
        return res['response']['data']
      }))
  
    }
    
    //Type Ahead function for Provider Search

    searchProvider = (text$: Observable<string>) =>
      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term =>term.length<3?[]:this.providerList.length!=0 && this.providerList.filter(p=>p.User.name.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.providerList.filter(p=>p.User.name.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
      term==""?of(this.providerList):this.getProvidersList(term))
      )

    formatter = (x) =>{
      //console.log('Foor:',x);
      if(x){
        if(x.User){
          return  x.User.name;
        }else if(x.title){
          return  x.title;
        }else if(x.name){
          return x.name;
        }else if(x.label){
          return x.label;
        }if(x.plan_name){
          return x.plan_name;
        }else{
          return  x;
        }
      }
      return "";
    } 
   
    clearAddressLookup(val,instanceRef,controlName,ctrlName){
      
      setTimeout(() => {
        var value = this.insuranceForm.controls[controlName].value;
        if(typeof(value)=='object'){
      
        }else if((typeof value=='string'||typeof value=='undefined') && this.insuranceForm.controls[controlName].dirty){
          
          instanceRef.dismissPopup();
          this.insuranceForm.controls[controlName].setValue('');
          this.insuranceForm.controls[ctrlName].setValue('');
        }
      }, 200); 
    }
    planFormatter = (plan) =>{
      // if(plan==""){
      // console.log('P Plan Formatter:',plan);
      // console.log('FOCUS O:',this.insuranceForm.get('plan_name').value);
      //   return null;

      // }
      // else 
      if(plan){
        if(plan.id && plan.name){
          // console.log('Plan val plan Format:',plan);
          return plan.name;

        }
        else{
          return plan;
        }
      }
      // else{
      //   console.log('No Plan:',plan);
      //   return "";
      // }
    } 
    
    addInsurance(unsavedPopupRef){
      this.isDental = false;
      this.is_from_pcc_insurance  = false;
      this.pcc_planName  = '';
      this.ppc_PlanAddress = null;
      this.pcc_insuredParty = null;
      if(this.insuranceForm.dirty&& this.insuranceForm.touched && unsavedPopupRef){
        this.modalService.open(unsavedPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(resp=>{
          if(resp=='reset'){

            this.currInsuranceIndex = -1;
            this.addState = true;
            this.insuranceObj = new InsuranceData();
            
            this.insuranceForm.patchValue(this.insuranceObj);
             this.addressArr = [];
            this.insuranceForm.get('plan_name').enable();
            this.insuranceForm.get('active').setValue(true);
            this.insuranceForm.get('is_default').setValue(true);
            this.insuranceForm.controls['address_text'].setValue(null);

            this.clearFrontSideImage();
            this.clearBackSideImage();
            var id = this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self').length > 0 ? this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self')[0].option_id:0;
            if(id>0){
              this.insuranceForm.controls['subscriber_relationship'].setValue(id);
              this.changeRelationship(id);
            }
            if(this.insuranceList.length > 0) {
              this.insuranceForm.controls['type'].setValue('S');
            }
            this.setPriorityBasedOnTypeOrdinal();
            this.formSubmitted = false;
            this.currentPlanID = '';
            this.deductiblesRemaining = 0;
            this.oopRemaining = 0;
            this.validateOOPFieldStatus();
            this.validateDeductibleFieldStatus();
          }
        });
      }else{

          this.currInsuranceIndex = -1;
          this.addState = true;
          this.insuranceObj = new InsuranceData();
          // console.log('Insure Obj:',this.insuranceObj);
          this.insuranceForm.patchValue(this.insuranceObj);
          this.addressArr = [];
          //this.insuranceForm.reset();
          this.insuranceForm.get('plan_name').enable();
          //this.insuranceForm.get('is_default').enable();
          this.insuranceForm.get('active').setValue(true);
          this.insuranceForm.get('is_default').setValue(true);
          this.insuranceForm.controls['address_text'].setValue(null);
          this.clearFrontSideImage();
          this.clearBackSideImage();

          // this.insuranceForm.controls['subscriber_relationship'].setValue(this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self')[0].option_id);
          var id = this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self').length > 0 ? this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self')[0].option_id:0;
          if(id>0){
            this.insuranceForm.controls['subscriber_relationship'].setValue(id);
            this.changeRelationship(id);
          }

          this.setPriorityBasedOnTypeOrdinal();
          this.formSubmitted = false;
          this.deductiblesRemaining = 0;
          this.oopRemaining = 0;
          this.validateOOPFieldStatus();
          this.validateDeductibleFieldStatus();
      }
      // this.insuranceForm.get('plan_name').enable();
      // this.insuranceForm.get('active').setValue(true);
      // this.insuranceForm.get('is_default').setValue(true);
      // console.log('AStatus:',this.insuranceForm.dirty);

      //this.insuranceForm.patchValue({});
      
    }
    setPriorityBasedOnTypeOrdinal() {
        if(this.insuranceList.length > 0) {
          let isPrimary = this.filterAndCheckMatchedObj('P');
          if(isPrimary) {
            let isSecondary = this.filterAndCheckMatchedObj('S');
            if(isSecondary) {
              let isTertiary = this.filterAndCheckMatchedObj('T');
              if(isTertiary) {
                this.insuranceForm.controls['type'].setValue('A');
                return;
              }
              else {
                this.insuranceForm.controls['type'].setValue('T');
                return;
              }
            }
            else {
              this.insuranceForm.controls['type'].setValue('S');
              return;
            }
          }
          else {
            this.insuranceForm.controls['type'].setValue('P');
            return;
          }
        }
        else {
          this.insuranceForm.controls['type'].setValue('P');
        }
    }
    filterAndCheckMatchedObj(type) {
      return this.insuranceList.some((obj:any) => obj.type == type && obj.active == true);
  }
    planAddressLoader : boolean;
    getPlanAddressList(planID){
      if(planID && planID.plan_id){
        this.currentPlanID = planID.plan_id

      }else{
        this.currentPlanID = planID

      }
      //console.log('Selected Plan ID:',planID);
      var paramObj = {params  :{plan_id : this.currentPlanID}}
      this.planAddressLoader = true;
      this.patientService.getPlanAddressList(paramObj).subscribe(res=>{
        var response = res['response'];
        this.planAddressLoader = false;
        
        if(response.code==0){
          if(response.data){
            //console.log('NewAddressList:',response.data);
            this.addressArr = response.data;
            if(this.is_from_pcc_insurance && this.ppc_PlanAddress){
              this.addressArr.unshift(this.ppc_PlanAddress);
            }
            this.insuranceForm.get('provider').setValue(this.currentPlanID);
            if(this.insuranceObj.id==''){
              if(this.addressArr.length==1 && !this.form.address_text.value){
                this.form.address_text.setValue(this.addressArr[0]);
                this.changePlanAddress(this.addressArr[0]);
              }else{
                this.clearSelectedPlanAddress();
              }
            }

            // var count=0;
            // this.addressArr.forEach(adrss=>{
            //   if(adrss.id==this.insuranceForm.get('address_id').value){
            //     //console.log('Address Found');
            //     count++;

            //   }
            // });
            // if(count>0){
            //   this.addressExist = true;
            // }else{
            //   this.addressExist = false;
            //   //If for the selected plan, the selected address become inactive 
            //   //then after closing popup the address field becomes empty 
            //   //It's value must be empty so that Choose value must be 
            //   //selected instead of empty field
            //   //this.insuranceForm.get('address_id').setValue('');

            // }


          }
        }else if(response.code==1){
          this.toasterService.info(response.msg);

        }else if(response.code==-1){
          this.toasterService.error(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
        this.planAddressLoader = false;

      });
      
    }
   

    clearAddressList(){
      this.addressArr =[];
      this.insuranceForm.get('address_id').setValue('');
      // this.insuranceForm.get('address_text').setValue('');
      this.insuranceForm.get('address_text').setValue(null);
    }
    
    ngOnDestroy(){
      if(this.effectiveDateSubscription){
        this.effectiveDateSubscription.unsubscribe();
      }
      if(this.patientSubscription){
        this.patientSubscription.unsubscribe();
      }
      if(this.isdentalEnableSubscription){
        this.isdentalEnableSubscription.unsubscribe();
      }
      if(this.isScanInsuranceCardEnableSubscription){
        this.isScanInsuranceCardEnableSubscription.unsubscribe();
      }
      if(this.paramSubscription) {
        this.paramSubscription.unsubscribe();
      }
      if(this.OOPValSubscription){
        this.OOPValSubscription.unsubscribe();
      }
      if(this.OOPMETValSubscription){
        this.OOPMETValSubscription.unsubscribe();
      }
      if(this.financialClassSubscription){
        this.financialClassSubscription.unsubscribe();
      }
      if(this.relationshipValSubscription){
        this.relationshipValSubscription.unsubscribe();
      }
      if(this.subscriberTitleValSubscription){
        this.subscriberTitleValSubscription.unsubscribe();
      }
      if(this.priorityValSubscription){
        this.priorityValSubscription.unsubscribe();
      }
    }


    openEditPlan(editPlanRef){
      //console.log('openEditPlanPopup:',this.parentForm.value);
      this.popupSettings.plan = this.insuranceForm.get('provider').value;
      this.popupSettings.modal = this.modalService.open(editPlanRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.popupSettings.modal.result.then(popupRes=>{
        // console.log('PopupRes:',popupRes);

      });
      }
    
    //If Selected Plan has it's status updated ie: "Inactive"
    //Then we have to clear the Plan field.
    onClosingModal(){
      
      // console.log('Plan ID:',this.insuranceForm.get('provider').value);
      var param = {params :{id : this.insuranceForm.get('provider').value}}
      this.getPlanAddressList(this.insuranceForm.get('provider').value);

      this.settingService.getPlanListing(param).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          // console.log('Planning:',response.data);
          if(response.data){
            if(response.data.plan){
              if(response.data.plan.active==false){
                this.insuranceForm.get('plan_name').setValue('');
                this.insuranceForm.get('provider').setValue('');
                this.insuranceForm.get('address_id').setValue('');
                this.insuranceForm.get('address_text').setValue(null);
                // this.insuranceForm.get('address_text').setValue('');

              }
            }
          }
        }
      });
    }
    updatePlanAddress(obj){
      // console.log('Address Added:',obj);
      this.getPlanAddressList(obj.plan_id);
      var addressObj = {id : obj.saved_address.id , name : obj.saved_address.address_text};
      this.insuranceForm.get('address_text').setValue(addressObj);
    }
    planAdded(evt){
      if(evt && evt.updatedPlan){
        //If its Add Insurance case
        if(!this.insuranceObj.id){
          this.form.plan_type.setValue(evt.updatedPlan['plan_type']);
        }
        // this.changePlanTypeState(evt.updatedPlan);
        if(this.insuranceList && this.insuranceList[this.currInsuranceIndex]){
          this.getInsuranceList(this.insuranceList[this.currInsuranceIndex]['id']? this.insuranceList[this.currInsuranceIndex]['id'] : null);
        }
         if(this.view=='popup'){
            this.updatedInsuranceList.emit({
              pid : this.pid,
              inputFields:this.InputFields
            });
         }
      }
      //this.getInsuranceData(this.insuranceForm.get('provider'))
      this.popupSettings.modal.close('plan_added');
    }
    addressAdded(){
      this.getPlanAddressList(this.insuranceForm.get('provider').value);
      // console.log('Address Added:');
    }
    changePlanAddress(evt){
      if(evt && evt.id){
        this.insuranceForm.get('address_id').setValue(evt.id);
        this.currentAddressId = evt.id;


      }

    }
    clearSelectedPlanAddress(){
      this.insuranceForm.get('address_id').setValue('');
      this.insuranceForm.get('address_text').setValue(null);
      this.currentAddressId = '';


    }
    compareWithAddressFn = (item, selected) => {
       if(selected.id && item.id==selected.id){
          return true;
       }
       else if(item.name==selected) {
         return true;
       }
      
        return false
    // }
    };
   
    getRelationshipUtility(){
      var paramsObj = {params : {'cache' : true,is_ipms : true}};
      
      this.settingService.getClaimRelationshipUtilities(paramsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.relationshipOriginalArr = response.data;
          this.relationshipFilteredArr = [...this.relationshipOriginalArr];
        }else{
        this.toasterService.error(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getTitleUtility(){
      var paramsObj = { params : {cache : true,is_ipms : true}};

      this.settingService.getTitleUtilities(paramsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.demographicsForm['titlesOriginalList'] = response.data;
          this.demographicsForm['titlesFilteredList'] = [...this.demographicsForm['titlesOriginalList']];
        }else{
        this.toasterService.error(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getStateUtility(){
      var paramsObj = {params : {'cache' : true}};

      this.commonService.getStateList(paramsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.demographicsForm['state'] = response.data;
        }else{
        this.toasterService.error(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }


        /**************************************************************************************************** */
    /**************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    // setDentalSettings(){
    //   if(this.isDentalEnabled){
    //     this.form.plan_type.disable();
    //   }
    // }

    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        //this.setDentalSettings();
      });
    }
    /******************************************************/

    planSelected(evt){
      if(evt && evt.plan_type){
        this.form.plan_type.setValue(evt.plan_type);
        // this.changePlanTypeState(evt);
      }else{
        // this.form.plan_type.enable();
        this.form.plan_type.reset();

      }
      if(this.currentPracticeId=='165'){
        if(evt && evt.plan_category && (evt.plan_category.toLowerCase()=='medicare' || evt.plan_category.toLowerCase()=='medicaid')){
          var id = this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self').length > 0 ? this.relationshipOriginalArr.filter(p=>p.title.toLowerCase() == 'self')[0].option_id:0;
          if(id>0){
            this.insuranceForm.controls['subscriber_relationship'].setValue(id);
            this.changeRelationship(id);
            this.insuranceForm.controls['subscriber_relationship'].disable();
          }
        }else{
          this.insuranceForm.controls['subscriber_relationship'].enable();
        }
      }
      if(evt) {
        this.getPlanAddressList(evt);
      }
      if (evt && evt.PolicyNumberFormat && evt.PolicyNumberFormat.length > 0) {
        this.policy_number_formats = evt.PolicyNumberFormat.map(item => item.InsurancePolicyNumberFormat.format);
      } else {
        this.policy_number_formats = [];
      }
    }

    //Enable/Disabe plan_type dropdown
    changePlanTypeState(plan){
     
      if(plan.plan_type!='3'){
        this.form.plan_type.disable();
      }else{
        this.form.plan_type.enable();
      }
    }
    clearFrontSideImage() {
      let frontImageElement = (<HTMLInputElement>document.getElementById('updateFrontInsuranceImg'));
          if(frontImageElement){
            frontImageElement.value = '';
          }
          this.frontImgAttachment = '';
    }
    clearBackSideImage() {
      let backImageElement = (<HTMLInputElement>document.getElementById('updateBackInsuranceImg'));
      if(backImageElement){
        backImageElement.value = '';
        }
        this.backImgAttachment = '';
    }
    
    createPlan(planProvider,payerId,addressList,telephoneList) {
      var planObj = {
        active: "true",
        billing_provider_id: null,
        category: "3985",
        claim_indicator: "4011",
        cob_claims: "",
        eligibility_insurance_id: "",
        eligibility_insurance_name: "",
        id: "",
        is_electronic_claim: false,
        name: planProvider,
        object_response: "true",
        payer_id: payerId,
        payer_name: planProvider,
        payment_typology_code: "5",
        planName: null,
        plan_type: "3",
        practice_id: "",
        rendering_provider_id: "",
        required_rendering: "",
        service_location_id: null,
        submit_insurance_id: "",
        submit_insurance_name: null
      }
      this.shareData.showHideLoader('show');
      this.settingService.saveNewPlan(planObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            this.currentPlanID = response.data.id;
            this.insuranceForm.get('provider').setValue(response.data.id);
            this.form.plan_type.setValue(response.data.plan_type);
            this.saveAddressByPlanId(addressList,telephoneList,this.currentPlanID,false);
          }
        }
        else {
          this.currentPlanID = '';
          this.insuranceForm.controls['plan_name'].setValue('');
          this.insuranceForm.get('provider').setValue('');
          this.toasterService.error(response.msg);
        }
      },err=>{
       this.shareData.showHideLoader('hide');
       this.toasterService.error(err.message);
      });
    }

    saveAddressByPlanId(addressList,telephoneList,planID,isBindAddressText) {
      if(addressList && addressList.length > 0) {
        let line1 = addressList[0].FullAddress.substring(0,addressList[0].FullAddress.indexOf(addressList[0].City)-1);
        let planAddressObj = {
            active: "true",
            city: addressList[0].City,
            company_id: planID,
            contact_person: "",
            email: "",
            id: "",
            line1: line1,
            line2: "",
            phone: {home: telephoneList[0]?telephoneList[0].Value:'', mobile: telephoneList[1]?telephoneList[1].Value:'', work: telephoneList[2]?telephoneList[2].Value:''},
            state: addressList[0].State,
            zip: addressList[0].Zip
        }
        this.shareData.showHideLoader('show');
        this.patientService.savePlanAddress(planAddressObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.getPlanAddressListByPlanID(planID).subscribe(addressList=> {
              this.addressArr = addressList;
              this.insuranceForm.get('provider').setValue(planID);
              if(!isBindAddressText) {
                var addressObj = {id : this.addressArr[0].id , name : this.addressArr[0].name};
                this.insuranceForm.get('address_text').setValue(addressObj);
                this.insuranceForm.get('address_id').setValue(this.addressArr[0].id);
                this.currentAddressId = this.addressArr[0].id;
              }
            });
          }
        },err=>{
          this.toasterService.error(err.message);
          this.shareData.showHideLoader('hide');
        });
      }
    }

    getPlanAddressListByPlanID(planID){
       var result= this.patientService.getPlanAddressList({
        params:{
          plan_id : planID
      }});
      return result.pipe(map(res=>{
        return res['response']['data']
      }))
    }

    resetInsuranceFormAndSetDefaults() {
        this.insuranceForm.reset();
        this.insuranceForm.controls['subscriber_relationship'].setValue('18');
        this.insuranceForm.controls['subscriber_employer_id'].setValue('');
        this.insuranceForm.controls['plan_name'].setValue('');
        this.insuranceForm.controls['active'].setValue(true);
        this.insuranceForm.controls['is_default'].setValue(true);
    }
    getLocationUtility(){
      var paramObj = {params : {
        response: 'list',
      }}
      this.commonService.getLocationListing(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.locationList = response.data;
        }else{
        this.toasterService.error(response.msg);
  
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    zoomInInsuraceCard(popupRef){
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title'  , keyboard : true,windowClass: 'md-modal-window' , size:'lg'});
    }
    patientDocsList = [];
    getPatientDocuments(){
      this.patientDocsList = [];
      let paramObj = {params:{
        flat_docs : true,
        pid : this.pid,
        category : 396,
      }}
      this.patientService.getPatientDocuments(paramObj).subscribe(res=>{
        let response = res['response'];
        if(response.code == 0){
          this.patientDocsList = response.data;
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.error.message);
      });
    }
    uploadPatientDocs(){
      let docs : Array <any> = [];
      let self = this;
      if(this.frontImgAttachment){
        let frontAttachmentIdx : any = this.patientDocsList.findIndex(function(item){
          return item.uuid == self.frontImgAttachment
        });
        if(frontAttachmentIdx == -1){
          docs.push({"title":"Insurance Card","category_id":"396","description":"Insurance Scan Card","url":"","uuid":this.frontImgAttachment})
        }
      }
      if(this.backImgAttachment){
        let backAttachmentIdx = this.patientDocsList.findIndex(function(item){
          return item.uuid == self.backImgAttachment
        });
        if(backAttachmentIdx == -1){
          docs.push({"title":"Insurance Card","category_id":"396","description":"Insurance Scan Card","url":"","uuid":this.backImgAttachment})
        }
      }
      if(docs.length>0){
        let obj = {
          "assign_uid":"",
          "date": "",
          "pid":this.pid,
          "documents":docs,"create_task":false
        }
        this.patientService.uplaoadPatientDocuments(obj).subscribe(res=>{
          let response = res['response'];
          if(response.code == 0){
  
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.toasterService.error(err.error.message);
        });
      }
    }
    getDeductibleTypeUtilities(){
      var paramObj = {params : {cache : true}};
      this.settingService.getDeductibleTypeUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          var data = response.data;
        for(let index in data){
          var item = data[index];
          if(item.option_id=='1'){
            data[index]['deductible'] = "In_Network";
          }else if(item.option_id=='2'){
            data[index]['deductible'] = "Out_Of_Network";
          }

        }
          this.deductible_options = data;

        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }else if(response.code==1){
          this.toasterService.info(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
  
    }
    changeDeductible(event){
      if(event && event.deductible!=""){
        var currVal = this.form.deductible_values.get(event.deductible).value;
        if(currVal && currVal!=''){
          this.form.deductible_amount.setValue(currVal);
        }else{
          this.form.deductible_amount.setValue(0);
        }
      }
      this.form.deductible_met.setValue(0);
      this.calculateDeductibleRemaining();
      this.validateDeductibleFieldStatus();
    }

    changeDeductibleAmount(){
      let deductibleAmount = this.form.deductible_amount.value;
      let id = this.form.deductible.value;
      let val = "";
      if(id=='1'){
        val = "In_Network";
      }else if(id=='2'){
        val = "Out_Of_Network";
      }
      if(id){
        if(deductibleAmount==''||deductibleAmount==null){
          this.form.deductible_values.get(val).setValue('0');
        }else{
          this.form.deductible_values.get(val).setValue(deductibleAmount);
        }
      }
      this.calculateDeductibleRemaining();
    }
    OOPValSubscription : Subscription;
    OOPMETValSubscription : Subscription;

    subscribeOOPVal(){
      this.OOPValSubscription = this.insuranceForm.get('total_oop').valueChanges.subscribe(val=>{
        this.calculateOOPRemaining();
      });
    }
    subscribeOOPMETVal(){
      this.OOPMETValSubscription = this.insuranceForm.get('oop_met').valueChanges.subscribe(val=>{
        this.calculateOOPRemaining();
      });
    }
    calculateOOPRemaining(){
      this.oopRemaining = this.insuranceForm.get('total_oop').value - this.insuranceForm.get('oop_met').value;
    }
    validateOOPFieldStatus(){
      if(this.insuranceForm.get('is_oop').value){
        this.insuranceForm.get('total_oop').enable();
        this.insuranceForm.get('oop_met').enable();
      }else{
        this.insuranceForm.get('total_oop').setValue(0);
        this.insuranceForm.get('oop_met').setValue(0);
        this.insuranceForm.get('total_oop').disable();
        this.insuranceForm.get('oop_met').disable();
      }
    }
    validateDeductibleFieldStatus(){
      if(this.insuranceForm.get('deductible').value){
        this.insuranceForm.get('deductible_amount').enable();
        this.insuranceForm.get('deductible_met').enable();
      }else{
        this.insuranceForm.get('deductible_amount').setValue(0);
        this.insuranceForm.get('deductible_met').setValue(0);
        this.insuranceForm.get('deductible_amount').disable();
        this.insuranceForm.get('deductible_met').disable();
      }
    }
    calculateDeductibleRemaining(){
      this.deductiblesRemaining = this.insuranceForm.get('deductible_amount').value - this.insuranceForm.get('deductible_met').value;
    }
    updatePatientBannerInsurances(){
      if(this.Patient && this.Patient['Insurance']){
        if(this.insuranceObj && this.insuranceObj['type'] == 'P'){
          if(this.insuranceObj.is_default && this.insuranceObj.active){
            this.Patient['Insurance']['primary'] = {
              id : this.insuranceObj.id,
              provider_name : this.insuranceObj.plan_name,
              phone : {
                work  : (this.insuranceObj['Address'].work?this.insuranceObj['Address'].work : ''),
                mobile  : (this.insuranceObj['Address'].mobile?this.insuranceObj['Address'].mobile : ''),
                home  : (this.insuranceObj['Address'].home?this.insuranceObj['Address'].home : ''),
              }
            }
          }else if((!this.insuranceObj.is_default || !this.insuranceObj.active) &&  this.Patient['Insurance']['primary'] && this.Patient['Insurance']['primary']['id'] == this.insuranceObj.id){
            this.Patient['Insurance']['primary'] = null;
          }
          this.shareData.setPatient(this.Patient);
        }
      }
    }
    financialClassSubscription : Subscription;
    isFinancialClassEnabled : boolean = false;
    subscribeFinancialClassStatus(){
      this.financialClassSubscription = this.shareData.financialClassStatusObs.subscribe(status=>{
        this.isFinancialClassEnabled = status;
        console.log('isFinancialClassEnabled:',this.isFinancialClassEnabled);
      });
    }
    closeInsurance(){
      if(this.isOpenFromBatch){
        this.router.navigate(['/batch/patients-insurances']);
      }
    }
    subscribeRelationshipValue(){
      this.relationshipValSubscription = this.insuranceForm.get('subscriber_relationship').valueChanges.subscribe(
        value => {
          this.relationshipFilteredArr = this.relationshipOriginalArr.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
          );
        }
      );
    }
    subscribeTitleValue(){
      this.subscriberTitleValSubscription = this.insuranceForm.get('subscriber_title').valueChanges.subscribe(
        value => {
          this.demographicsForm['titlesFilteredList'] = this.demographicsForm['titlesOriginalList'].filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
          );
        }
      );
    }
    subscribePriorityValue(){
      this.priorityValSubscription = this.insuranceForm.get('type').valueChanges.subscribe(
        value => {
          this.insuranceTypesFilteredArr = this.insuranceTypesOriginalArr.filter(
            obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
          );
        }
      );
    }
  
    openSyncInsurancesPopup(popupRef){
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title'  , keyboard : true,windowClass: 'max-modal-window' , size:'lg'});
    }
    openAuditLog(popupRef){
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }

    /**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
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
/******************************************************/
  getDemographicsData(pid){
    var params = {
      params : {
        pid : pid
      }
    }
    this.shareData.showHideLoader('show');
    this.patientService.getDemographicsData(params).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];  
      if(response.code == 0){
        if(response.data){
          this.patientHeaderInfo['Patient'] = response.data.demographics.patient;
        }
      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
      else if(response.code==-1){
        this.toasterService.error(response.msg);
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);

    });
  }
  isEmpty(obj): boolean {
    return Object.keys(obj).length === 0;
  }
  hasCharacter(char): boolean {
    // Check if any of the policyIDFormats contain the character
    return this.policy_number_formats.some(format => format.includes(char));
  }
  validatePolicyNumberFormat() {
    // Trigger the format validation when the form loads
    setTimeout(() => {
      if (this.appPolicyNumberFormat){
        this.appPolicyNumberFormat.onFocusOut();
      }
    }, 1000);
  }
  getPccInsurances(){
    var params = {
      params : {
        pid : this.pid
      }
    }
    this.shareData.showHideLoader('show');
    this.patientService.getPccInsurances(params).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];  
      if(response.code == 0){
        if(response.data && response.data.length > 0){
          this.pccInsurances = response.data;
        }
      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
      else if(response.code==-1){
        this.toasterService.error(response.msg);
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);

    });
  }
  openPCCInsurancePopup(popupRef){
    this.pccInsuranceModalRef = this.modalService.open(popupRef, { size: 'lg', windowClass: 'mid-modal-window', });
 }
 populatePccInsurance(pccInsuranceObj){
    this.pccInsuranceModalRef.close();
    this.addInsurance(null);
    this.is_from_pcc_insurance  = true;
    this.pcc_planName  = pccInsuranceObj.plan_name;
    this.fillPccInsuranceData(pccInsuranceObj);
 }
 fillPccInsuranceData(pccInsuranceObj){
  if(pccInsuranceObj){
    this.insuranceForm.controls['plan_name'].setValue(pccInsuranceObj.plan_name);
    this.insuranceForm.controls['insurance_name'].setValue(pccInsuranceObj.plan_name);
    this.insuranceForm.controls['plan_type'].setValue('1');
    this.insuranceForm.controls['provider'].setValue(-1);
    this.currentPlanID = '-1';
    if(pccInsuranceObj.ins_data){
      const issuerData = pccInsuranceObj.ins_data.issuer;
      if(issuerData){
        this.insuranceForm.controls['policy_number'].setValue(issuerData.planNumber);
        if(issuerData.issuerAddress) {
          const issuerAddress = issuerData.issuerAddress;
          const address_text = `${issuerAddress.addressLine1}, ${issuerAddress.city}, ${issuerAddress.state}, ${issuerAddress.postalCode}, ${issuerAddress.country}`;
          this.ppc_PlanAddress = {id : '-1' , name : address_text};
          this.addressArr = [this.ppc_PlanAddress];
          this.insuranceForm.get('address_text').setValue(this.ppc_PlanAddress);
          this.insuranceForm.get('address_id').setValue(this.ppc_PlanAddress.id);
          this.currentAddressId = this.ppc_PlanAddress.id;
        }
        if(issuerData.planEffectiveDate != '') {
          this.insuranceForm.controls['date'].setValue(this.dateParser.parse(issuerData.planEffectiveDate));
        }
      }
      const insuredParty = pccInsuranceObj.ins_data.insuredParty;
      this.pcc_insuredParty = pccInsuranceObj.ins_data.insuredParty;
      if(insuredParty){
        if(insuredParty.relationship.toLowerCase() == 'self'){
          this.insuranceForm.controls['subscriber_relationship'].setValue('18');
          this.changeRelationship('18');
        }
        if(insuredParty.relationship.toLowerCase() != 'self'){
          if(insuredParty.firstName){
            this.insuranceForm.controls['subscriber_fname'].setValue(insuredParty.firstName);
          }
          if(insuredParty.middleName){
            this.insuranceForm.controls['subscriber_mname'].setValue(insuredParty.middleName);
          }
          if(insuredParty.lastName){
            this.insuranceForm.controls['subscriber_lname'].setValue(insuredParty.lastName);
          }
          if(insuredParty.birthDate != '') {
            this.insuranceForm.controls['subscriber_DOB'].setValue(this.dateParser.parse(insuredParty.birthDate));
          }
        }
      }
    }
  }
 }
 onClickPCCPlan(){
    this.insuranceForm.controls['plan_name'].setValue(this.pcc_planName);
    this.insuranceForm.controls['insurance_name'].setValue(this.pcc_planName);
    this.insuranceForm.controls['plan_type'].setValue('1');
    this.insuranceForm.controls['provider'].setValue(-1);
    this.currentPlanID = '-1';
    this.addressArr = [this.ppc_PlanAddress];
    this.insuranceForm.get('address_text').setValue(this.ppc_PlanAddress);
    this.insuranceForm.get('address_id').setValue(this.ppc_PlanAddress.id);
    this.currentAddressId = this.ppc_PlanAddress.id;
    if(this.pcc_insuredParty){
      if(this.pcc_insuredParty.relationship.toLowerCase() == 'self'){
        this.insuranceForm.controls['subscriber_relationship'].setValue('18');
        this.changeRelationship('18');
      }
      if(this.pcc_insuredParty.relationship.toLowerCase() != 'self'){
        if(this.pcc_insuredParty.firstName){
          this.insuranceForm.controls['subscriber_fname'].setValue(this.pcc_insuredParty.firstName);
        }
        if(this.pcc_insuredParty.middleName){
          this.insuranceForm.controls['subscriber_mname'].setValue(this.pcc_insuredParty.middleName);
        }
        if(this.pcc_insuredParty.lastName){
          this.insuranceForm.controls['subscriber_lname'].setValue(this.pcc_insuredParty.lastName);
        }
        if(this.pcc_insuredParty.birthDate != '') {
          this.insuranceForm.controls['subscriber_DOB'].setValue(this.dateParser.parse(this.pcc_insuredParty.birthDate));
        }
      }
    }
 }
 getInsuranceTypeTitle(){
    let type = this.form.type.value;
    let title = '';
    if(type){
       title = this.insuranceTypesFilteredArr.filter(obj => obj.option_id == type)[0].title;
    }
    return title;
 }
 deleteInsurance(deleteAlertPopup,insurance=null,event){
  event.stopPropagation();
  var params = {
    params : {
      id : insurance.id
    }
  }
  this.modalService.open(deleteAlertPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
  if(res=='delete'){
      this.shareData.showHideLoader('show');
      this.patientService.deletePatientInsurance(params).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.getInsuranceList();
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
  originalList = [];
  filteredList = [];
  getListOptionUtilities(){
    var paramObj = {params : {cache : true,is_ipms:true}};
    this.settingService.getMSPTypesUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.originalList = response.data;
        this.filteredList = [...this.originalList];
      }else{
      this.toasterService.error(response.msg);
  
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  
  mspTypeTooltip(item) {
    if (item && item.option_id && item.title) {
      return `${item.option_id} - ${item.title}`;
    }
  }
  onMspTypeCheckboxChange(evt){
    if(evt && evt.length>0){
      let updatedEvt = evt.length>1 ? evt.slice(1):evt;
        if(updatedEvt.length > 0){
          this.insuranceForm.get('msp_type').reset(null);
          this.insuranceForm.get('msp_type').setValue([updatedEvt[0].option_id]);
        } else {
          this.insuranceForm.get('msp_type').reset(null);
        }
    }
  }
}
