
import { Component, OnInit, Input, Output ,EventEmitter, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonService } from '../../shared/services/common/common.service';
import { FormBuilder, FormGroup, Validators , FormsModule, AbstractControl } from '@angular/forms';
import { Demographics } from '../../shared/models/demographics';
import { PatientService, SettingService, api_params, UserService } from '../../shared/services';
import { fromEvent, Observable, of, Subscription} from 'rxjs';
import { debounceTime, distinctUntilChanged, map, pluck, switchMap} from 'rxjs/operators';
import { ToastrService } from '../../../../node_modules/ngx-toastr';
import { NgbModal,NgbDateParserFormatter, NgbModalRef, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from '../../shared/common/common-lib';
import { ShareDataService } from '../../shared/services/share-data/share-data.service';
import { NoWhitespaceValidator } from '../../shared/components/validators/custom-validator';
import { groupValidator } from 'src/app/shared';
import { Patient } from 'src/app/shared/models/Patient';
import { AcuantService } from 'src/app/shared/services/3rdParty/acuant-scanning.service';
import { defaultUrlMatcher } from '@angular/router/src/shared';
import { alphaNumericSpaceMask, ssnMask,alphabetSpaceMask, alphabetSpaceHyphenApostropheMask, namesCustomSpecialCharactersMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Practice } from 'src/app/shared/models/Practice';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-demographics',
  templateUrl: './demographics.component.html',
  styleUrls: ['./demographics.component.css']
})
export class DemographicsComponent implements OnInit , OnDestroy  {

  inputLoader = {
    language_title : false,
    race_title : false,
    ethnicity_title : false
  };
  btnQuickLinksStatus : boolean = false;
  showZipLoader : boolean = false;
  addressPatterns = alphaNumericSpaceMask();
  alphabetPatterns = namesCustomSpecialCharactersMask();
  patientSubscription;
  @Input('popupSettings') popupSettings:any = null;
  @Input('InputFields') InputFields = [];
  editFormState : boolean = false;
  view:string = 'template';
  @Output() patientAdded = new EventEmitter<any>();
  Patient : Patient;
  contactList = [];
  searchingContactLoader : boolean = false;
  showSSNFlag : boolean = false;
  hiddenSSN = '';
  paramSubscription;
  @Input('showPatientLedgerMenu') showPatientLedgerMenu = true;
  isSocialDemographicsEnabled : boolean = false;
  patientEducationOriginalList = [];
  patientEducationFilteredList = [];
  patientOccupationOriginalList = [];
  patientOccupationFilteredList = [];
  isFromDemographics : boolean = true;
  hasPreviousAddress:boolean=false;
  patientPreviousAddress = [];
  modalRef: NgbModalRef
  activeModal:NgbActiveModal
  current_address:any= { street: '', street2: '', city: '', state: '', postal_code: '', county: '' };
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  isAuditLogEnabled: boolean = false;
  family_planning_only: boolean = false;
  constructor(
    private router: Router , 
    private commonService : CommonService , 
    private formBuilder: FormBuilder , 
    private patientService : PatientService , 
    private toastr: ToastrService ,
    private modalService: NgbModal , 
    private dateParser : NgbDateParserFormatter, 
    private route : ActivatedRoute,
    private settingService : SettingService,
    private shareData : ShareDataService,
    private userService : UserService,
    private acuantService : AcuantService,
    private claimScrubberService : ClaimScrubberService
  ) { }
 
  // @Input('modeParam') modeParams:any;
  ngOnInit() {
    this.currentLocationId = localStorage.getItem('current_location_id');
    this.currentPracticeId = localStorage.getItem('current_practice_id');
    // if(environment.name == 'production' && this.currentPracticeId == '165'){
    //   this.alphabetPatterns = alphabetSpaceHyphenApostropheMask();
    // }
    this.subscribeCurrentPractice();
    this.getLocationUtility();
    this.getReferralSourceUtility();
    this.getMaritalUtility();
    this.getGenderIdentityUtility();
    this.getStateUtility();
    this.getCountryUtility();
    this.getSexualOrientationUtility();
    this.getLanguageUtility();
    this.getEthnicityUtility();
    this.getRaceUtility();
    this.getCurrentPatient();
    this.getPatientEducationUtility();
    this.getPatientOccupationUtility();
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ this.modeParams = p.get('mode') })
    if(this.popupSettings){
      this.pid = this.popupSettings.patient;
      this.view = 'popup';
      if(this.pid){
        this.modeParams = '';
      }else{
        this.modeParams = 'add';

      }
    }else{
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
  
      });
      if(this.pid && this.pid!=null && this.pid!=''){
        this.editFormState = true;
        
      }else{
        this.editFormState = false;

      }
    }
    
    if(environment.name == 'production' && this.currentPracticeId == '165'){
      this.form.phoneNumbers.get('phone_cell').setValidators([Validators.required]);
      this.form.phoneNumbers.get('phone_cell').setErrors({required:true});
      this.form.phoneNumbers.get('phone_cell').updateValueAndValidity();

      // this.form.email.setValidators([Validators.email,Validators.required]);
      // this.form.email.setErrors({required:true});
      // this.form.email.updateValueAndValidity();
      this.form.default_location.clearValidators();
      this.form.default_location.updateValueAndValidity();
    }
    if(environment.name == 'qa' && this.currentPracticeId == '102'){
      this.form.default_location.clearValidators();
      this.form.default_location.updateValueAndValidity();
    }
    this.compareFormObj = this.demoForm.value;
    var paramObj = {
      params : {
        // 'actor_id' : this.actor_id,
        // 'practice_id' : this.currentPracticeId
      }
    }
    //Included in both Add/Edit Mode
    //this.getDemographicsFormFields();
    if(this.modeParams=="add"){
      // console.log('Default Location');
      this.getResindentialStatusList();
      this.onGenderIdentityChange('');
      this.onSexualOrientationChange('');
      this.onChangeGender('');
      this.demoForm.get('default_location').setValue(this.currentLocationId);
      this.contactList = [];
      this.subscribeScanInsuranceCardUpdate();
      this.showSSNFlag = true;
      this.setSSNStatus();
      this.onChangeLocation();
      this.registerFamilyMemberAsPatient()
    }else{
      paramObj.params['pid'] = this.pid;
      
      /* Included in Edit Mode To populate
       the demographics form */
      this.getResindentialStatusList().then(() => {
      this.getDemographicsData(paramObj);
      });
      this.contactUpdateSubscription()
    }
    this.detectProviderChanges();
    this.subscribeEthnicityValue();
    this.subscribeLanguageValue();
    this.subscribeMaritalStatusValue();
    this.subscribePatientEducationValue();
    this.subscribeOccupationValue();
    this.subscribeRaceValue();
    this.subscribeReferralSourceValue();
    this.subscribeResidentialStatusValue();
    this.subscribeSexualOrientationValue();
    this.subscribeGenderIdentityValue();
    this.subscribeUserPermissions();
  }
  detectProviderChanges(){
    let nameControl:any;
    let fieldNames = ['primary_care','referring_care','rendering_care'];
    fieldNames.forEach(name => {
      nameControl = this.careProviderForm.controls[name+'_name'];
      this.careProviderChange[name+'_change'] = nameControl.valueChanges.subscribe(change => {
          this.checkProviderModel(change,name);
      });
    });
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.careProviderForm.controls[type].reset('');
    }else {
      let id,name;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.careProviderForm.controls[type].setValue(id);
      }
    }
  }
  careProviderChange:any = {};
  showEditLink:any = {
    primary:false,
    referring:false,
    rendering:false
  }
  currentPracticeId : String;
  currentLocationId : String;
  // actor_id : String;
  pid : String;
  role = 1;
  modeParamSubscription;
  contactUpdatedSubscription;
  modeParams;
  formSubmitted : boolean = false;
  demographicsObj : Demographics = {} as any;
  demographicsForm={
    maritalOriginalList:[],
    maritalFilteredList: [],
    refsourceOriginalList:[],
    refsourceFilteredList: [],
    sexual_orientationOriginalList:[],
    sexual_orientationFilteredList: [],
    gender_identityOriginalList:[],
    gender_identityFilteredList: []
  };
  formChangesSubscription;
  providerList = [];
  referringProviderList = [];
  languageOriginalList = [];
  languageFilteredList = [];
  raceOriginalList = [];
  raceFilteredList = [];
  ethnicityOriginalList = [];
  ethnicityFilteredList = [];
  ethnicityValSubscription;
  languageValSubscription;
  maritalStatusValSubscription;
  patientEducationValSubscription;
  occupationValSubscription;
  raceValSubscription;
  referralSourceValSubscription;
  residentialStatusValSubscription;
  sexualOrientationValSubscription;
  genderIdentityValSubscription;

  error_arr = [];
  today;
  providerKey : String;
  phoneValidatorArr = []
  compareFormObj : Demographics;
  activePreviousName : boolean = false;
  @ViewChild('addPatientPopup') addPatientPopup : ElementRef;
  @ViewChild('updateDemographics') updateDemographics : ElementRef;
  careProviderForm = this.formBuilder.group({
    primary_care: ['',[]],
    primary_care_name: ['',[]],
    referring_care:['',[]],
    referring_care_name:['',[]],
    rendering_care: ['',[]],
    rendering_care_name: [null,[]],
    primary_care_type: ['referring',[]],
  });
  demoForm = this.formBuilder.group({
    title  : ['' , []],
    fname  : ['' , [Validators.required,NoWhitespaceValidator()]],
    mname : ['' , []],
    lname : ['' , [Validators.required,NoWhitespaceValidator()]],
    previous_fname : ['' , []],
    previous_lname : ['' , []],
    
    suffix : ['' , []],
    sex : ['' , [Validators.required]],
    gender_identity : ['' , []],
    gender_identity_displayfield : ['',[]],
    sexual_orientation : ['' , []],
    sexual_orientation_displayfield : ['',[]],
    ss : ['' , []],
    full_ssn:['',[]],
    DOB : [null , [Validators.required ]],
    marital_status : ['' , []],
    marital_status_title: ['' , []],
    language: [null , []],
    language_title: ['' , []],
    races: [null , []],
    race_title: ['' , []],
    ethnicties: [null , []],
    ethnicity_title:['' , []],
    default_location : ['' , [Validators.required]],
    mothersname:['' , []],
    mother_lname:['' , []],
    street:['' , [Validators.required]],
    street2:['' , []],
    city:['' , [Validators.required]],
    state:[null , [Validators.required]],
    country_code : ['USA',[]],
    postal_code : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
   }],
   county:[null , []],
   county_id:['0' , []],
   county_fips:['' , []],
    phone_biz_ext:['',[]],
    fax:['',[]],
    referral_source:['',[]],
    external_id : ['',[]],
    email:['',[Validators.email]],
    CareProvider : this.careProviderForm,
    phoneNumbers:this.formBuilder.group({
      phone_home: [''],
      phone_biz: [''],
      phone_cell: [''],
    },{validator: groupValidator}),
    deliver_statement_to : ['0',[]],
    discontinue_statement : [false,[]],
    discontinue_statement_reason : ['',[]],
    sex_assigned_at_birth : ['',[]],
    is_patient_alert : [false,[]],
    patient_alert : ['',[]],
    social_demographics : this.formBuilder.group({
      housing_situation : [null,[]],
      last_moved_date : [null,[]],
      receiving_food_stamps : [false,[]],
      receiving_child_support : [false,[]],
      receiving_none : [false,[]],
      receiving_disability_support : [false,[]],
      receiving_ssi : [false,[]],
      is_a_veteran : ['',[]],
      has_limited_eng_proficiency : ['',[]],
      last_stay_location : ['',[]],
      is_aco_patient: [false,[]],
      is_qmb_patient: [false,[]]
    }),
    education_id : ['',[]],
    occupation_id : ['',[]],
    billing_address1:['' , [Validators.required]],
    billing_address2:['' , []],
    billing_city:['' , [Validators.required]],
    billing_state:[null , [Validators.required]],
    billing_postal_code : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
   }],

    same_billing_address: [false,[]],
    // pharmacy_name : [null,[]],
    // pharmacy_id : ['',[]],
   age : ['' , []],
   is_test_patient : [false,[]]
  });
  providerPopupSettings:any = {
    view:'popup'
  }
  get form(){
    return this.demoForm.controls;
  }
  isMobileNumberInValid = false;

  hasFormChanged(){
    return this.demoForm.dirty;
  }
  // this.phoneNumberRequiredValidator
  phoneNumberRequiredValidator(control : AbstractControl):{[key : string]:boolean}|null{
    
    return {'required' : true}
  }
  
  // get primary_care_name(){
  //   return this.demoForm.get('')
  // }
  beforeSavingDemographics(obj){
      if(this.modeParams=='add'){
      }else{
        obj.pid = this.pid;
      }

      // when we are registering a family member as patient.
      if(this.popupSettings && this.popupSettings.familyMember){
        obj.pid = this.popupSettings.familyMember.pid;
        obj.family_pid =  "0";
        obj.unregister_family_id = this.popupSettings.familyMember.unregister_family_id;
        obj.patient_family_id = this.popupSettings.familyMember.id;
        obj.is_patient="";
        obj.family_id = this.popupSettings.familyMember.id;
      }

      obj.practice_id = this.currentPracticeId;
      obj.DOB = this.dateParser.format(obj.DOB);
      obj.DOB = convertDate(obj.DOB);

      //For TypeAhead values we will recieve objects which will be parsed into String value in here
      if(obj.CareProvider.primary_care_name){
        let primaryCare = obj.CareProvider.primary_care_name;
        console.log("primaryCare ----------------",primaryCare);
        if(primaryCare.User){
          obj.CareProvider.primary_care =primaryCare.User.id;
          obj.CareProvider.primary_care_name = primaryCare.User.name;
        }else{
          obj.CareProvider.primary_care =primaryCare.id;
          obj.CareProvider.primary_care_name = primaryCare.name;
        }
      // obj.CareProvider.primary_care = obj.CareProvider.primary_care_name.User.id;
      }else{
        obj.CareProvider.primary_care="";
        obj.CareProvider.primary_care_name="";
      }
      if(obj.CareProvider.referring_care_name){
        let refCare = obj.CareProvider.referring_care_name;
        if(refCare.User){
          obj.CareProvider.referring_care_name = refCare.User.name;
          obj.CareProvider.referring_care = refCare.User.id;
        }else if(refCare.label){
          obj.CareProvider.referring_care_name = refCare.label;
          obj.CareProvider.referring_care = refCare.value;
        }else if(refCare.full_name){
          obj.CareProvider.referring_care_name = refCare.full_name;
          obj.CareProvider.referring_care = refCare.id;
        }else if(refCare.name){
          obj.CareProvider.referring_care_name = refCare.name;
          obj.CareProvider.referring_care = refCare.id;
        }
      }else{
        obj.CareProvider.referring_care="";
        obj.CareProvider.referring_care_name="";
      }
      if(obj.CareProvider.rendering_care_name){
        if(obj.CareProvider.rendering_care_name.User){
          obj.CareProvider.rendering_care = obj.CareProvider.rendering_care_name.User.id;
          obj.CareProvider.rendering_care_name = obj.CareProvider.rendering_care_name.User.name;
        }
      }else{
        obj.CareProvider.rendering_care="";
        obj.CareProvider.rendering_care_name="";
      }
      if(obj.language){
      }else{
        obj.language = "";
      }
      if(obj.race){
      }else{
        obj.race = "";
      }
      if(obj.ethnicity){
      }else{
        obj.ethnicity = "";
      }
      obj['phone_home'] = obj.phoneNumbers['phone_home']?obj.phoneNumbers['phone_home'] :'';
      obj['phone_biz'] = obj.phoneNumbers['phone_biz']?obj.phoneNumbers['phone_biz'] :'';
      obj['phone_cell'] = obj.phoneNumbers['phone_cell']?obj.phoneNumbers['phone_cell'] :'';
      if(!this.showSSNFlag){
        obj['ss'] = obj['full_ssn'];
      }
      if(obj['sex']){
        obj['sex'] = obj['sex'].toLowerCase();
      }
      if(!obj['driving_license_front_image']){
        obj['driving_license_front_image'] = "";
      }
      if(!obj['driving_license_back_image']){
        obj['driving_license_back_image'] = "";
      }
      obj['residential_status'] = obj['social_demographics']['housing_situation']?obj['social_demographics']['housing_situation']['id'] : '';
      obj['social_demographics']['residential_status'] = obj['social_demographics']['housing_situation']?obj['social_demographics']['housing_situation']['id'] : '';
      obj['social_demographics']['housing_situation'] = obj['social_demographics']['housing_situation']?obj['social_demographics']['housing_situation']['id'] : '';
      if(obj['social_demographics'] && obj['social_demographics']['last_moved_date']){
        obj['social_demographics']['last_moved_date'] = this.dateParser.format(obj['social_demographics']['last_moved_date']);
        obj['social_demographics']['last_moved_date'] = convertDate(obj['social_demographics']['last_moved_date']);
      }else{
        obj['social_demographics']['last_moved_date'] = "";
      }
      
      if(obj.county && obj.county.id) {
        obj['county_id'] = obj.county.id;
        obj['county_fips'] = obj.county.county_fips;
        obj['county'] = obj.county.county_name;
      }
      delete obj['age'];
      if(obj['is_test_patient']){
        obj['is_test_patient'] = 1;
      }else{
        obj['is_test_patient'] = 0;
      }
  }
  async saveDemographics(){
    this.formSubmitted = true;
    console.log('Demo Form:',this.demoForm);
    this.isMobileNumberInValid = false;
    if(!this.demoForm.valid){
    }else{
        var obj = Object.assign({},this.demoForm.getRawValue());
        this.beforeSavingDemographics(obj);
        if(obj['phone_cell']){
          try {
            let phoneParams = {params : {number : obj['phone_cell']}};
            this.shareData.showHideLoader('show');
            let phNumValidation = await this.patientService.validateMobileNumber(phoneParams).toPromise();
            console.log("phoneValidationResponse:", phNumValidation);
            if(phNumValidation['response'] && phNumValidation['response']['data']){
              this.isMobileNumberInValid = false;
              this.shareData.showHideLoader('hide');
            }else{
              this.isMobileNumberInValid = true;
              this.toastr.error('Please enter a valid mobile number.');
              this.shareData.showHideLoader('hide');
              return;  
            }
          } catch (err) {
            this.isMobileNumberInValid = true;
            console.error("Phone validation failed:", err);
            this.toastr.error('Please enter a valid mobile number.');
            return;
          }
        }
        if(this.modeParams=='add'){
          this.shareData.showHideLoader('show');
          this.patientService.searchPatientIfExist(obj).subscribe(res=>{
            var response = res['response'];
            this.shareData.showHideLoader('hide');

            if(response.code==0){
              console.log('Patient Exist Res:',response);
    
              if(response.data.length==0){
                  this.shareData.showHideLoader('show');

                  this.patientService.addPatient(obj).subscribe(res=>{
                  var newRes = res['response'];
                  this.shareData.showHideLoader('hide');

                  if(newRes.code==0){
                    this.pid = newRes.data.Patient.pid;
                    this.toastr.success('Patient added Successfully');
                    if(this.currentFileObj.file!=''){
                      var fd = new FormData();
                      fd.append('file', this.currentFileObj.file);
                      fd.append('type', 'image');
                      fd.append('file_type', this.currentFileObj.file_type);
                      this.uploadProfilePicture(fd,newRes);
                    }else{
                      if(this.view=='popup'){
                        this.patientAdded.emit(newRes.data);
                      }else{
                        this.router.navigate(['/patient',this.pid]);
                      }
                    }
                  }else if(newRes.code==-1){
                    this.toastr.error(newRes.msg);
                  }
                },err=>{
                  this.shareData.showHideLoader('hide');
                  this.toastr.error(err.message);
                });
              }else{
                this.modalService.open(this.addPatientPopup);
              }
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toastr.error(err.message);
          });
        }else{
          this.previousAddressChanges(obj).then(()=>{
          this.shareData.showHideLoader('show');
          this.patientService.saveDemograhics(obj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');

          if(response.code==0){
              this.formSubmitted = false;
              //Clear cache to update patient summary
              var resetParams = {'pid' : this.pid};
              this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
              this.loadPatient();
              this.toastr.success('Patient Updated Successfully');
              if(this.view=='popup'){
                // this.shareData.discardPatientRoutes(this.pid);
                obj['InputFields'] = this.InputFields
                this.patientAdded.emit(obj);
                this.popupSettings.modal.close();
              }
            }else if(response.code==-1){
              this.toastr.error(response.msg);

            }else if(response.code==1){
              this.toastr.info(response.msg);

            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toastr.error(err.message);

            // console.log('Saving Demo Form Err:',err.message);
          });
        })  
      }  
    }
  }
  previousAddressSave(object){

 return new Promise((resolve, reject) => {
    var obj = {
      pid : this.pid,
      street: object.street,
      street2: object.street2,
      city: object.city,
      state: object.state,
      zip_code: object.postal_code,
      county_code: object.county,
      from_date: ' ',
      to_date: ' '
    };
    this.modalRef=this.modalService.open(this.updateDemographics,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
     this.modalRef.result.then(resultRes=>{
      if(resultRes=='save'){
        this.shareData.showHideLoader('show');
        this.patientService.savePreviousAddress(obj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toastr.success(response.msg);
            this.savePreviousAddress();
            this.modalRef.close();
          }else{
            this.toastr.error(response.msg); 
          }
         resolve(response);
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toastr.error(err.message);
         resolve(err);
        });
      }else{
        resolve(null);
      } 
    });
   });
  }
  loadPatient(){
    this.shareData.showHideLoader('show');
    this.patientService.getPatientSummary({params:{
      'pid' : this.pid,
      // cache : true
    }}).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          var patObj = response['data']['Patient'];
          if(patObj.Address1){
           this.current_address.street=patObj.Address1;
          }
          if(patObj.Address2){
           this.current_address.street2=patObj.Address2;
          }
          if(patObj.city){
            this.current_address.city=patObj.city;
          }
          if(patObj.state){
            this.current_address.state=patObj.state;
          }
          if(patObj.postal_code){
            this.current_address.postal_code=patObj.postal_code;
          }
          if(patObj['county']){
            this.current_address.county=patObj['county'];
          }else{
            this.current_address.county='';
          }
          patObj['hospice_organization'] = response['data']['hospice_organization']?response['data']['hospice_organization'] : null;
          patObj['Insurance'] = response.data['demographic']['Insurance']? response.data['demographic']['Insurance'] : null;
          patObj['level_of_care_label'] = response.data['level_of_care_label']? response.data['level_of_care_label'] : "";
          patObj['level_of_care'] = response.data['level_of_care']? response.data['level_of_care'] : "";

          this.shareData.setPatient(patObj);
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toastr.error(err.message);


    });
  }
  openDatePicker(){}
  getProvidersList(providerKeyword){
    var result= this.patientService.getProviderListing({
      params:{
      keyword : providerKeyword,
      role : this.role
    }});
    return result.pipe(map(res=>{
      this.providerList = res['response']['data'];
      return res['response']['data']
    }))

  }
  getReferringProvidersList(providerKeyword){
    var result= this.patientService.getReferringProviderListing({
      params:{
      keyword : providerKeyword,
      // actor_id : this.actor_id,
      // practice_id : this.currentPracticeId,
      role : this.role
    }});
    return result.pipe(map(res=>{
      this.referringProviderList = res['response']['data'];
      return res['response']['data']
    }))

  }
  getDemographicsFormFields(){
    this.commonService.getDemographicsForm().subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.demographicsForm = response.data;
      }
    },err=>{

    });
  }

  
  getDemographicsData(params){
    this.shareData.showHideLoader('show');
    this.patientService.getDemographicsData(params).pipe(map(res=>{
      var obj = res['response']['data']['demographics']['patient'];
      return res;
    })).subscribe(res=>{
      var response = res['response'];  
      if(response.code == 0){
        this.shareData.showHideLoader('hide');
        if(response.data){
          this.demographicsObj = response.data.demographics.patient;
          this.demographicsObj.CareProvider = response.data.demographics.CareProvider;
          console.log("response demographics--- ",this.demographicsObj);
          if(this.demographicsObj.street){
            this.current_address.street=this.demographicsObj.street;
          }
          if(this.demographicsObj.street2){
            this.current_address.street2=this.demographicsObj.street2;
          }
          if(this.demographicsObj.city){
            this.current_address.city=this.demographicsObj.city;
          }
          if(this.demographicsObj.state){
            this.current_address.state=this.demographicsObj.state;
          }
          if(this.demographicsObj.postal_code){
            this.current_address.postal_code=this.demographicsObj.postal_code;
          }
          if(this.demographicsObj['county']){
            this.current_address.county=this.demographicsObj['county'];
          }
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
          var phone_obj = {
            phone_home : this.demographicsObj.phone_home,
            phone_biz : this.demographicsObj.phone_biz,
            phone_cell : this.demographicsObj.phone_cell,
          }
          if(this.demographicsObj.previous_fname!=''){
            this.activePreviousName = true;
          }else{
            this.activePreviousName = false;

          }
          if(this.demographicsObj.sex){
            this.demographicsObj.sex = this.demographicsObj.sex.charAt(0).toUpperCase() + this.demographicsObj.sex.slice(1);
          }
          // let phData = response.data.demographics.patient;
          // this.demographicsObj['pharmacy_id'] = phData['pharmacy_id'];
          // if(phData['pharmacy_id']){
          //     if(phData['pharmacy'].length>0 && phData['pharmacy_id']==phData['pharmacy'][0]['id']){
          //       this.demographicsObj['pharmacy_name'] = phData['pharmacy'][0]['name'];
          //     }
          //   }
          if(!this.demographicsObj['social_demographics']){
            this.demographicsObj['social_demographics'] = {};
          }
          if(this.demographicsObj['social_demographics'] && this.demographicsObj['social_demographics']['receiving_child_support'] == "1"){
            this.demographicsObj['social_demographics']['receiving_child_support'] = true;
          }else{
            this.demographicsObj['social_demographics']['receiving_child_support'] = false;
          }
          if(this.demographicsObj['social_demographics'] && this.demographicsObj['social_demographics']['receiving_disability_support'] == "1"){
            this.demographicsObj['social_demographics']['receiving_disability_support'] = true;
          }else{
            this.demographicsObj['social_demographics']['receiving_disability_support'] = false;
          }
          if(this.demographicsObj['social_demographics'] && this.demographicsObj['social_demographics']['receiving_food_stamps'] == "1"){
            this.demographicsObj['social_demographics']['receiving_food_stamps'] = true;
          }else{
            this.demographicsObj['social_demographics']['receiving_food_stamps'] = false;
          }
          if(this.demographicsObj['social_demographics'] && this.demographicsObj['social_demographics']['receiving_none'] == "1"){
            this.demographicsObj['social_demographics']['receiving_none'] = true;
          }else{
            this.demographicsObj['social_demographics']['receiving_none'] = false;
          }
          if(this.demographicsObj['social_demographics'] && this.demographicsObj['social_demographics']['receiving_ssi'] == "1"){
            this.demographicsObj['social_demographics']['receiving_ssi'] = true;
          }else{
            this.demographicsObj['social_demographics']['receiving_ssi'] = false;
          }
          this.demographicsObj.education_id = this.demographicsObj.education_id == '0'?'':this.demographicsObj.education_id;
          this.demographicsObj.occupation_id = this.demographicsObj.occupation_id == '0'?'':this.demographicsObj.occupation_id;
          if(this.demographicsObj.default_location=="0"){
            this.demographicsObj.default_location = "";
          }
          this.demoForm.patchValue(this.demographicsObj);
          this.form.phoneNumbers.patchValue(phone_obj);
         
          response.data.demographics.CareProvider['primary_care_type'] = this.demographicsObj.pcp_type;
          this.careProviderForm.patchValue(response.data.demographics.CareProvider);
          this.patientStatus = this.demographicsObj.is_active;

          this.form.DOB.patchValue(this.dateParser.parse(this.demographicsObj.DOB));
          this.disableDemographicsFormControls();

          if(this.demographicsObj['is_patient_alert']){
            this.form.patient_alert.disable();
          }
          
          this.searchContactList({
            params : {
            type : '!self',
            pid : this.pid,
            encounter : '' 
          }});

          this.setSSNStatus();
          if(this.demographicsObj['social_demographics']['last_moved_date']){
            this.demoForm.get('social_demographics').get('last_moved_date').setValue(this.shareData.convertDate(this.demographicsObj['social_demographics']['last_moved_date'],true));
          }
          this.onChangeLocation();
          this.onGenderIdentityChange(this.demographicsObj.gender_identity);
          this.onSexualOrientationChange(this.demographicsObj.sexual_orientation);
          this.onChangeGender(this.demographicsObj.sex);
          if(this.demographicsObj['has_previous_address']){
            this.hasPreviousAddress = true;
          }else{
            this.hasPreviousAddress=false;  
          }
          if(this.demographicsObj['social_demographics']['housing_situation']){
            let data=this.residentialStatusOriginlList.filter(item=>item.id==this.demographicsObj['social_demographics']['housing_situation']);
            this.demoForm.get('social_demographics').get('housing_situation').setValue(data[0]);
          }
          if(this.demographicsObj['social_demographics']['last_stay_location']){
            this.isShowLastStay=true;
            this.demoForm.get('social_demographics').get('last_stay_location').setValue(this.demographicsObj['social_demographics']['last_stay_location']);
          }else{
            this.isShowLastStay=false;
          }
          if(this.demographicsObj['social_demographics']['is_aco_patient']=='1'){
            this.demoForm.get('social_demographics').get('is_aco_patient').setValue(1);
          }else{
            this.demoForm.get('social_demographics').get('is_aco_patient').setValue(0);
          }
          if(this.demographicsObj['social_demographics']['is_qmb_patient']){
            this.demoForm.get('social_demographics').get('is_qmb_patient').setValue(1);
          }else{
            this.demoForm.get('social_demographics').get('is_qmb_patient').setValue(0);
          }
          this.changeBillingAddress(null,this.form.same_billing_address.value);
          this.formatFormFieldsToProperCase();
        }
      }else if(response.code==1){
        this.toastr.info(response.msg);


      }
      else if(response.code==-1){
        this.toastr.error(response.msg);


      }

      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);

    });
  }
  savePreviousAddress(){
   this.previousAddressListing(); 
  }
  editPreviousAddress(){
    this.previousAddressListing();
  }
  // getLanguageList(keyword){
  //   this.inputLoader['language_title'] = true;
  //   var result= this.commonService.getLanguageListing({
  //     params:{
  //     keyword : keyword,
  //   }});
  //   return result.pipe(map(res=>{
  //   this.inputLoader['language_title'] = false;


  //     this.languageList = res['response']['data'];
  //     return res['response']['data']
  //   },err=>{
  //     console.log('Cancel Language:',err);
  //   this.inputLoader['language_title'] = false;
  //   }))

  // }
  // getRaceList(keyword){
  //   this.inputLoader['race_title'] = true;
  //   var result= this.commonService.getRaceListing({
  //     params:{
  //     keyword : keyword,
  //    practice_id : this.currentPracticeId,
  //   }});
  //   return result.pipe(map(res=>{
  //   this.inputLoader['race_title'] = false;


  //     this.raceList = res['response']['data'];
  //     return res['response']['data'];
  //   },err=>{
  //   this.inputLoader['race_title'] = false;

  //      this.toastr.error(err.message);

  //   }))

  // }
  // getEthnicityList(keyword){
  //   // this.showInputLoader = true;
  //   this.inputLoader['ethnicity_title'] = true;
  //   var result= this.commonService.getEthnicityListing({
  //     params:{
  //     keyword : keyword,
  //   }});
  //   return result.pipe(map(res=>{
  //   this.inputLoader['ethnicity_title'] = false;


  //     this.ethnicityList = res['response']['data'];
  //     return res['response']['data'];
  //   },err=>{
  //   this.inputLoader['ethnicity_title'] = false;

  //     this.toastr.error(err.message);
  //   }))

  // }

  //Type Ahead function for Provider Search
  searchProvider = (text$: Observable<string>) =>
      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term =>term.length<3?[]:this.providerList.length!=0 && this.providerList.filter(p=>p.User.name.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.providerList.filter(p=>p.User.name.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
      term==""?of(this.providerList):this.getProvidersList(term))
      )

  searchReferringProvider = (text$: Observable<string>) =>
  
      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term =>term.length<3?[]:this.referringProviderList.length!=0 && this.referringProviderList.filter(p=>p.label.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.referringProviderList.filter(p=>p.label.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
      term==""?of(this.referringProviderList):this.getReferringProvidersList(term))
      )
  
  // searchLanguage = (text$: Observable<string>) =>
  //     text$.pipe(
  //       debounceTime(200),
  //       distinctUntilChanged(),
  //     switchMap(term =>term.length<3?[]:this.getLanguageList(term))
  //     )
  // searchRace = (text$: Observable<string>) =>
  //     text$.pipe(
  //       debounceTime(200),
  //       distinctUntilChanged(),
  //     switchMap(term =>term.length < 3 ? [] : this.getRaceList(term))
  //     )
  // searchEthnicity = (text$: Observable<string>) =>
  //     text$.pipe(
  //       debounceTime(200),
  //       distinctUntilChanged(),
  //     switchMap(term =>term.length<3?[]:this.getEthnicityList(term))
  //     )

      //To empty the search field after patient selection from list
      formatter = (x) =>{
        // console.log("x demographics --- ",x);
        if(x){
          if(x.User){
            return  x.User.name;
          }else if(x.label){
            return x.label;
          }else if(x.name){
            return x.name;
          }else{
            return  x;
          }
        }
        return "";
      } 
      formattingUtility= (x)=>{
        if(x.title){
         return x.title;
        }else{
          return x;
        }
      }
      patientStatus;
      disableDemographicsFormControls(){
        if(this.patientStatus){
         this.demoForm.enable();
        }else{
          if(this.currentPracticeId != '204' && this.currentPracticeId != '449' && this.currentPracticeId != '686' && this.currentPracticeId != '4286'){
            this.demoForm.disable();
            this.demoForm.get('fname').enable();
            this.demoForm.get('lname').enable();
            this.demoForm.get('mname').enable();
            this.demoForm.get('DOB').enable();
            this.demoForm.get('street').enable();
            this.demoForm.get('street2').enable();
            this.demoForm.get('city').enable();
            this.demoForm.get('state').enable();
            this.demoForm.get('postal_code').enable();

            this.demoForm.get('billing_address1').enable();
            this.demoForm.get('billing_address2').enable();
            this.demoForm.get('billing_city').enable();
            this.demoForm.get('billing_state').enable();
            this.demoForm.get('billing_postal_code').enable();
            this.demoForm.get('patient_alert').enable();
            this.demoForm.get('is_patient_alert').enable();
            this.demoForm.get('is_test_patient').enable();
            this.demoForm.get('ss').enable();
            this.demoForm.get('default_location').enable();
          }
        }
      }
      onDateSelect(date){
        // console.log('On Selectinbg Date:',this.dateParser.format(date));
        this.checkRoleBasedFieldValidations();
      }
      closePatient(){
        // 
        var obj = this.shareData.getLocalData('add-patient');
        if(obj && obj['redirect-url']){
          this.router.navigate([obj['redirect-url']]);
        }else{
          this.router.navigate(['/user']);
        }
      }
      getToday(){
        var d = new Date();
        var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
        return this.dateParser.parse(newDate);
      }
      openEditProvider(content,name){
        let id = this.careProviderForm.controls[name].value;
        this.providerPopupSettings.user = id; 
        this.providerPopupSettings.input = name;
        this.providerPopupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
        
      }
      popupUserAdded(event){
        let paramObj:any = {
          params: {
            pid:this.pid
          }
        };
        if(event.data.input){
          let input = event.data.input;
          this.careProviderForm.controls[input].setValue(event.data.userObj.id);
          this.careProviderForm.controls[input+'_name'].setValue(event.data.userObj.name);
          if(input != 'rendering_care'){
            let counterPart = input == 'referring_care'?'primary_care':'referring_care';
            if(this.careProviderForm.controls[counterPart].value == this.careProviderForm.controls[input].value){
              this.careProviderForm.controls[counterPart+'_name'].setValue(event.data.userObj.name);
            }
            // console.log("input ---", input, 'counterpart', counterPart);
          }
        }
      }
      ngOnDestroy(){

        this.modeParamSubscription.unsubscribe();
        if(this.careProviderChange){
          Object.keys(this.careProviderChange).forEach(key => {
            this.careProviderChange[key].unsubscribe();  
          });
        }
        if(this.patientSubscription){
          this.patientSubscription.unsubscribe();
        }
        this.shareData.clearLocalData('add-patient');
        if(this.isScanInsuranceCardEnableSubscription){
          this.isScanInsuranceCardEnableSubscription.unsubscribe();
        }
        if(this.paramSubscription) {
          this.paramSubscription.unsubscribe();
        }
        if(this.contactUpdatedSubscription) {
          this.contactUpdatedSubscription.unsubscribe();
        }
        if(this.ethnicityValSubscription) {
          this.ethnicityValSubscription.unsubscribe();
        }
        if(this.languageValSubscription) {
          this.languageValSubscription.unsubscribe();
        }
        if(this.maritalStatusValSubscription) {
          this.maritalStatusValSubscription.unsubscribe();
        }
        if(this.patientEducationValSubscription) {
          this.patientEducationValSubscription.unsubscribe();
        }
        if(this.occupationValSubscription) {
          this.occupationValSubscription.unsubscribe();
        }
        if(this.raceValSubscription) {
          this.raceValSubscription.unsubscribe();
        }
        if(this.referralSourceValSubscription) {
          this.referralSourceValSubscription.unsubscribe();
        }
        if(this.residentialStatusValSubscription) {
          this.residentialStatusValSubscription.unsubscribe();
        }
        if(this.sexualOrientationValSubscription) {
          this.sexualOrientationValSubscription.unsubscribe();
        }
        if(this.genderIdentityValSubscription) {
          this.genderIdentityValSubscription.unsubscribe();
        }
        if(this.permissionSubscription){
          this.permissionSubscription.unsubscribe();
        }
      }
      // clearLookupSearch(form , ctrlName , ctrl){
      //   form.controls[ctrlName].setValue('');
      //   form.controls[ctrl].setValue('');
        
      // }
      // clearAddressLookup(val,instanceRef,controlName,ctrlName){
      
      //   setTimeout(() => {
      //     var value = this.demoForm.controls[controlName].value;
      //     if(typeof(value)=='object'){
        
      //     }else if((typeof value=='string'||typeof value=='undefined') && this.demoForm.controls[controlName].dirty){
            
      //       instanceRef.dismissPopup();
      //       this.demoForm.controls[controlName].setValue('');
      //       this.demoForm.controls[ctrlName].setValue('');
      //     }
      //   }, 200); 
      // }
    
      getReferralSourceUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getReferralSourceUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['refsourceOriginalList'] = response.data;
            this.demographicsForm['refsourceFilteredList'] = [...this.demographicsForm['refsourceOriginalList']];
            //do this to filter Referral Source Lookup data on first load
            this.form.referral_source.setValue(this.form.referral_source.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getLocationUtility(){
        var paramObj = {params : {
          response: 'detailed',
          // response: 'list',
        }}
        this.commonService.getLocationListing(paramObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['location'] = response.data;
            this.onChangeLocation();
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getMaritalUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getMaritalUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['maritalOriginalList'] = response.data;
            this.demographicsForm['maritalFilteredList'] = [...this.demographicsForm['maritalOriginalList']];
            //do this to filter Marital Status Lookup data on first load
            this.form.marital_status.setValue(this.form.marital_status.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getGenderIdentityUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getGenderIdentityUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['gender_identityOriginalList'] = response.data;
            this.demographicsForm['gender_identityFilteredList'] = [...this.demographicsForm['gender_identityOriginalList']];
            //do this to filter Gender Identity Lookup data on first load
            this.form.gender_identity.setValue(this.form.gender_identity.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getStateUtility(){
        var paramsObj = {params : {'cache' : true}};
        this.commonService.getStateList(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['state'] = response.data;
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getCountryUtility(){
        var paramsObj = {params : {'cache' : true}};
        this.settingService.getCountryUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['country'] = response.data;
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getSexualOrientationUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getSexualOrientationUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.demographicsForm['sexual_orientationOriginalList'] = response.data;
            this.demographicsForm['sexual_orientationFilteredList'] = [...this.demographicsForm['sexual_orientationOriginalList']];
            //do this to filter Sexual Orientation Lookup data on first load
            this.form.sexual_orientation.setValue(this.form.sexual_orientation.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getLanguageUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getLanguageUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.languageOriginalList = response.data;
            this.languageFilteredList = [...this.languageOriginalList];
            //do this to filter Language Lookup data on first load
            this.form.language.setValue(this.form.language.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getRaceUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getRaceUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.raceOriginalList = response.data;
            this.raceFilteredList = [...this.raceOriginalList];
            //do this to filter Race Lookup data on first load
            this.form.races.setValue(this.form.races.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      getEthnicityUtility(){
        var paramsObj = { params : {cache : true,is_ipms : true}};
        this.settingService.getEthnicityUtilities(paramsObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.ethnicityOriginalList = response.data;
            this.ethnicityFilteredList = [...this.ethnicityOriginalList];
            //do this to filter Ethnicity Lookup data on first load
            this.form.ethnicties.setValue(this.form.ethnicties.value);
          }else{
          this.toastr.error(response.msg);
  
          }
        },err=>{
          this.toastr.error(err.message);
        });
      }
      updatePatientStatus(event){
        this.getDemographicsData(event);
        if(this.view=='popup'){
          this.patientAdded.emit(true);
          if(event && event.pid){
            this.shareData.discardPatientRoutes(event.pid);
          }
          else if(event && event.params && event.params.pid){
            this.shareData.discardPatientRoutes(event.params.pid);

          }
          this.patientAdded.emit(false);

        } 
        else{
          var resetParams = {'pid' : this.pid};
          this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
          this.loadPatient();
        }

      }
      
      openReferrals(popupRef)
      {
        //this.popupSettings.view='popup';
        this.modalService.open(popupRef, { size: 'lg' });
      }

      currentFile = '';
      currentFileObj = {file : '',file_type :''};
      updateProfilePicture(file){
        this.currentFileObj = {file : '',file_type :''};
        if(file.target.files && file.target.files[0]){
          var fileObj = file.target.files[0];
          var file_type = fileObj.type;
          var file_name = fileObj.name;
          if (file_type != "image/jpeg" && file_type != "image/jpg" && file_type != "image/bmp" && file_type != "image/gif" && file_type != "image/png") {
            console.log('Invalid File:',file_type);
            this.toastr.error('File format is not valid');
            return false;
          }
          this.currentFileObj.file = fileObj
          this.currentFileObj.file_type = fileObj.type;

          var file_name = fileObj.name;
          var reader = new FileReader();
          reader.onload = (file:any)=>{
            this.currentFile = file.target.result;
            
          }
          reader.readAsDataURL(file.target.files[0]);
        }
      }

      uploadProfilePicture(obj,newRes){
        this.shareData.showHideLoader('show');
        this.patientService.uploadAttachment(obj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
    
          if(response.code==0){
            // this.patient.file = "";
    
            // this.toastr.info(response.msg);
            if(response.data){
              var data = response.data;
              var paramObj = {};
              paramObj['file'] = data['attachment_id'];
              paramObj['pid'] = this.pid;
              this.shareData.showHideLoader('show');
    
              this.patientService.updatePatientData(paramObj).subscribe(res=>{
                var response = res['response'];
                this.shareData.showHideLoader('hide');
                if(this.view=='popup'){
                  this.patientAdded.emit(newRes.data);
      
                }else{
                  this.router.navigate(['/patient',this.pid]);
      
                }
                if(response.code==0){
    
                  this.toastr.success('Image uploaded successfully');
                }else if(response.code==1){
    
                  this.toastr.info(response.msg);
    
                }else if(response.code==-1){
                  this.toastr.error(response.msg);
                  
                }
    
              },err=>{
                this.toastr.error(err.message);
                this.shareData.showHideLoader('hide');
                if(this.view=='popup'){
                  this.patientAdded.emit(newRes.data);
      
                }else{
                  this.router.navigate(['/patient',this.pid]);
      
                }
    
              });
    
            }
    
          }else if(response.code==1){
            this.toastr.info(response.msg);
            if(this.view=='popup'){
              this.patientAdded.emit(newRes.data);
  
            }else{
              this.router.navigate(['/patient',this.pid]);
  
            }
            
          }else if(response.code==-1){
            this.toastr.error(response.msg);
            if(this.view=='popup'){
              this.patientAdded.emit(newRes.data);
  
            }else{
              this.router.navigate(['/patient',this.pid]);
  
            }
            
    
          }
        },err=>{
          this.toastr.error(err.message);
          this.shareData.showHideLoader('hide');
          if(this.view=='popup'){
            this.patientAdded.emit(newRes.data);

          }else{
            this.router.navigate(['/patient',this.pid]);

          }
    
        });
    
      }
      
      getCurrentPatient(){
        this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
         // console.log('Getting Patient:',res);
          this.Patient = res;
          if(this.Patient){
            this.family_planning_only = this.Patient['family_planning_only'];
          }
        })
     }

     searchContactList(obj){
      this.searchingContactLoader = true;
      this.userService.getContactListing(obj).subscribe(res=>{
        this.searchingContactLoader = false;
        let response = res['response'];
        this.contactList = [];
        if(response.code==0){
          if(response.data){
            let deliverStmtValue = this.form.deliver_statement_to.value;
            this.contactList = response.data;
            let contactExist : boolean = false;
            if(deliverStmtValue && deliverStmtValue!='0'){
              for(let i=0;i<this.contactList.length;i++){
                if(this.contactList[i]['id']==deliverStmtValue){
                  contactExist = true;
                  break;
                }
              }
              if(!contactExist){
                this.form.deliver_statement_to.setValue('0');
              }
            }
          }
        }else if(response.code==-1){
          this.toastr.error(response.msg);
        }
      },err=>{
        this.searchingContactLoader = false;
        this.toastr.error(err.message);
      });
    }
    changeDiscontinueStatement(evt){
      if(evt && evt.target.checked==false){
        this.demoForm.get('discontinue_statement_reason').setValue('');
      }
    }
    changePreviousNameStatus(){
      this.activePreviousName = !this.activePreviousName;
      this.form.previous_fname.setValue('');
      this.form.previous_lname.setValue('');

    }
    onGenderIdentityChange(evt){
      if(evt){
        let gender_id_opt_id = '';
        for(let i=0;i<this.demographicsForm['gender_identityOriginalList'].length;i++){
          if(evt==this.demographicsForm['gender_identityOriginalList'][i]['id']){
            gender_id_opt_id = this.demographicsForm['gender_identityOriginalList'][i]['option_id'];
            break;
          }
        }
        if(gender_id_opt_id=='Other, please specify'){
          this.form.gender_identity_displayfield.enable();
          this.form.gender_identity_displayfield.setValidators([Validators.required]);
          this.form.gender_identity_displayfield.setErrors({required : true});
        }else{
          this.form.gender_identity_displayfield.setValue('');
          this.form.gender_identity_displayfield.disable();
          this.form.gender_identity_displayfield.clearValidators();
        }
      }else{
        this.form.gender_identity_displayfield.setValue('');
        this.form.gender_identity_displayfield.disable();
        this.form.gender_identity_displayfield.clearValidators();
      }
      this.form.gender_identity_displayfield.updateValueAndValidity();
    }
    onSexualOrientationChange(evt){
      if(evt){
        let sexual_orientation = '';
        for(let i=0;i<this.demographicsForm['sexual_orientationOriginalList'].length;i++){
          if(evt==this.demographicsForm['sexual_orientationOriginalList'][i]['id']){
            sexual_orientation = this.demographicsForm['sexual_orientationOriginalList'][i]['option_id'];
            break;
          }
        }
        if(sexual_orientation=='Something else, please describe'){
          this.form.sexual_orientation_displayfield.enable();
          this.form.sexual_orientation_displayfield.setValidators([Validators.required]);
          this.form.sexual_orientation_displayfield.setErrors({required : true});
        }else{
          this.form.sexual_orientation_displayfield.setValue('');
          this.form.sexual_orientation_displayfield.disable();
          this.form.sexual_orientation_displayfield.clearValidators();
        }
      }else{
        this.form.sexual_orientation_displayfield.setValue('');
        this.form.sexual_orientation_displayfield.disable();
        this.form.sexual_orientation_displayfield.clearValidators();
      }
      this.form.sexual_orientation_displayfield.updateValueAndValidity();
    }
    onChangeGender(evt){
      if(evt && evt.toLowerCase() == 'unknown'){
        this.form.sex_assigned_at_birth.setValidators([Validators.required]);
        this.form.sex_assigned_at_birth.setErrors({required : true});
      }else{
        this.form.sex_assigned_at_birth.clearValidators();
      }
      this.form.sex_assigned_at_birth.updateValueAndValidity();
    }
    // selectedPharmacy(evt){
    //   if(evt && evt.pharmacy_id){
    //     this.demoForm.get('pharmacy_name').setValue(evt);
    //     this.demoForm.get('pharmacy_id').setValue(evt.pharmacy_id);
    //   }
    // }
    uploadAndScan(file){
      if(file.target.files && file.target.files[0]){
        
        var fileObj = file.target.files[0];
        var file_type = fileObj.type;
        if (file_type != "image/jpeg" && file_type != "image/jpg" && file_type != "image/bmp" && file_type != "image/gif" && file_type != "image/png") {
          this.toastr.error('Please upload only JPEG,JPG,BMP,GIF,PNG file.');
          return false;
        }
        var data = {'file': fileObj, 'file_type': file_type};
        
        var fd = new FormData();
        fd.append('file', data.file);
        fd.append('type', 'image');
        fd.append('file_type', data.file_type);

        const fileReader = new FileReader();
        fileReader.readAsDataURL(fileObj);
        fromEvent(fileReader, 'load').pipe(pluck('currentTarget', 'result')).subscribe(base64image => {
          console.log('Upload & Scan:',base64image);
          let blob = this.shareData.getBase64ImgToBlob(base64image);
          this.shareData.showHideLoader('show');
          this.acuantService.createDocumentInstance().subscribe(instanceID=>{
            console.log('uploadImageOnAcuantInstance:',instanceID);
            this.shareData.showHideLoader('show');
            this.acuantService.uploadImageOnAcuantInstance(instanceID,blob,0).subscribe(res=>{
              console.log('uploadImageOnAcuantInstance:',res);
              this.shareData.showHideLoader('show');
              this.acuantService.getDocumentFromInstanceID(instanceID).subscribe(docRes=>{
                this.shareData.showHideLoader('hide');
                console.log('getDocumentFromInstanceID:',docRes);
                let documentFieldMapper = {
                  'Address Line 1' : 'street',
                  'Address City' : 'city',
                  'Address Postal Code' : 'postal_code',
                  'Address State' : 'state',
                  'Birth Date' : 'DOB',
                  'First Name' : 'fname',
                  'Sex' : 'sex',
                  'Surname' : 'lname'
                }
                if(docRes && (docRes['Fields'] && docRes['Fields']['length']>0) && 
                (docRes['Classification'] && docRes['Classification']['ClassificationDetails'] && docRes['Classification']['ClassificationDetails']['Front'])){
                  for(let i=0;i<docRes['Fields']['length'];i++){
                    let field = docRes['Fields'][i];
                    if(field['Key'] == "Sex"){
                      field['Value'] = field['Value'] == "M"? "Male" : "Female"; 
                    }else if(field['Type'] == "datetime"){
                      field['Value'] = field['Value'].replace(/\/Date/g,'').replace(/\(/g,'').replace(/\)\//g,'');
                      field['Value'] = parseInt(field['Value']);
                      field['Value'] = this.shareData.convertDate(field['Value'],true);
                      field['Value'] = this.dateParser.parse(field['Value']);
                    }else if(field['Key'] == "Address Postal Code"){
                      field['Value'] = field['Value'].replace(/-/g, '');
                    }
                    if(documentFieldMapper[field['Key']]){
                      this.demographicsObj[documentFieldMapper[field['Key']]] = field['Value']; 
                    }
                  }
                  this.demoForm.patchValue(this.demographicsObj);
                  this.shareData.showHideLoader('show');
                  this.acuantService.getImageFromDocumentInstance(instanceID).subscribe(imageRes=>{
                    console.log('getImageFromDocumentInstance: ',imageRes);
                    this.shareData.showHideLoader('hide');
                    let fileObj = { target : {
                      files : [
                        imageRes
                      ]
                    }}
                    this.updateProfilePicture(fileObj);
                  },err=>{
                    this.shareData.showHideLoader('hide');
                    this.toastr.error(err.message);

                  });
                }else{
                  this.toastr.error('Invalid image, Unable to scan.');
                  return;
                }
                
              },err=>{
                this.shareData.showHideLoader('hide');
                this.toastr.error(err.message);
              });


            },err=>{
              this.shareData.showHideLoader('hide');
              this.toastr.error(err.message);
            });

          },err=>{
            this.shareData.showHideLoader('hide');
            this.toastr.error(err.message);
          });
        });
      }
    }
    isScanInsuranceCardEnableSubscription : Subscription;
    isInsuranceScanCardEnabled : boolean = false;
    subscribeScanInsuranceCardUpdate(){
      this.isScanInsuranceCardEnableSubscription = this.shareData.is_scan_insurance_card_enabled.subscribe(status=>{
        this.isInsuranceScanCardEnabled = status;
      });
    }
    public ssnRegexPattern = ssnMask();
    changeSSNType(){
      this.showSSNFlag = !this.showSSNFlag;
      let ss_val : string= this.demoForm.get('ss').value;
      let full_ssn_val = '';
      if(this.showSSNFlag){
        full_ssn_val= this.demoForm.get('full_ssn').value;
        this.form.ss.enable();
        this.form.ss.setValue(full_ssn_val);
        this.form.full_ssn.setValue(ss_val);
      }else{
        this.form.ss.disable();
        if(ss_val){
          full_ssn_val = '***-**-' + ss_val.slice(7);
        }
        this.form.ss.setValue(full_ssn_val);
        this.form.full_ssn.setValue(ss_val);
      }
    }
    setSSNStatus(){
      if(!this.demographicsObj.ss){
        this.showSSNFlag = true;
        this.form.ss.enable();
      }else{
        this.showSSNFlag = false;
        this.form.ss.disable();
      }
    }
    contactUpdateSubscription(){
      this.contactUpdatedSubscription = this.shareData.isContactUpdated.subscribe(res=>{
        if(res) {
          this.searchContactList({
            params : {
            type : '!self',
            pid : this.pid,
            encounter : '' 
          }});
        }
       })
    }

    IsPatientAlertChange(evt){
      if(evt && evt.target.checked==false){
        this.form.patient_alert.enable();
      }
      else{
        this.form.patient_alert.disable();
      }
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
    residentialStatusOriginlList = [];
    residentialStatusFilteredList = [];
    residentialStatusLoader : boolean = false;
    getResindentialStatusList(){
      return new Promise((resolve, reject) => {
      var paramsObj = { params : {cache : true,is_ipms : true}};
      this.residentialStatusOriginlList = [];
      this.residentialStatusLoader = true;
      this.settingService.getResidentialStatusUtilities(paramsObj).subscribe(res=>{
        this.residentialStatusLoader = false;
        let response = res['response'];
        if(response.code == 0){
          this.residentialStatusOriginlList = response.data;
          this.residentialStatusFilteredList = [...this.residentialStatusOriginlList];
          //do this to filter Resindential Status Lookup data on first load
          this.demoForm.get('social_demographics').get('housing_situation').setValue(this.demoForm.get('social_demographics').get('housing_situation').value);
        }else{
          this.toastr.error(response.msg);
        }
        resolve(response);
      },err=>{
        this.toastr.error(err.message?err.message : err.error.message);
        this.residentialStatusLoader = false;
        resolve(err);
      });
     });
    }
    onChangeLocation(){
      let default_location = this.demoForm.get('default_location').value;
      if(default_location && this.demographicsForm['location']){
        let locIdx = this.demographicsForm['location'].findIndex(loc=>loc.id == default_location);
        if(locIdx>-1){
          if(this.demographicsForm['location'][locIdx]['is_fqhc']){
            this.isSocialDemographicsEnabled = true;
          }else{
            this.isSocialDemographicsEnabled = false;
          }
        }else{
          this.isSocialDemographicsEnabled = false;
        }
      }else{
        this.isSocialDemographicsEnabled = false;
      }
      this.socialDemographicValidation();
      this.checkRoleBasedFieldValidations();
      this.raceAndEthnicityFieldValidation();
    }
    socialHistoryList = [];
    openSocialDemographicsHistory(popupRef){
      this.socialHistoryList = [];
      this.shareData.showHideLoader('show');
      let paramObj = {
        params : {
          pid : this.pid
        }
      }
      this.patientService.getSocialHistory(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          this.socialHistoryList = response.data;
          this.modalService.open(popupRef,{size:'lg'});
        }else{
          this.toastr.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err['message']);
      });
    }
    receivingNoneChange(evt){
      if(evt){
        this.demoForm.get('social_demographics').get('receiving_food_stamps').setValue(false);
        this.demoForm.get('social_demographics').get('receiving_disability_support').setValue(false);
        this.demoForm.get('social_demographics').get('receiving_child_support').setValue(false);
        this.demoForm.get('social_demographics').get('receiving_ssi').setValue(false);
      }
    }
    receivingOtherThanNoneChange(evt){
      if(evt){
        this.demoForm.get('social_demographics').get('receiving_none').setValue(false);
      }
    }

    registerFamilyMemberAsPatient(){
        if(this.popupSettings && this.popupSettings.familyMember){

          this.demographicsObj = this.popupSettings.familyMember
          // var patient = this.popupSettings.familyMember
          if(this.demographicsObj.language==""){
            this.demographicsObj.language = null;
          }

          if(this.demographicsObj.sex){
            this.demographicsObj.sex = this.demographicsObj.sex.charAt(0).toUpperCase() + this.demographicsObj.sex.slice(1);
          }

          this.patientStatus = this.demographicsObj.is_active;
          this.onChangeGender(this.demographicsObj.sex);

          this.pid = this.popupSettings.familyMember.pid;
          this.demoForm.patchValue(this.demographicsObj);
          this.form.DOB.patchValue(this.dateParser.parse(this.demographicsObj.DOB));

          var phone_obj = {
            phone_home : this.demographicsObj.phone_home,
            phone_biz : this.demographicsObj.phone_biz,
            phone_cell : this.demographicsObj.phone_cell,
          }
          this.form.phoneNumbers.patchValue(phone_obj);
          this.onChangeLocation();

        }
    } 
    socialDemographicValidation(){
      if(this.isSocialDemographicsEnabled && this.isSocialDemoOptional == 0){
        this.demoForm.get('social_demographics').get('housing_situation').setValidators([Validators.required]);
        this.demoForm.get('social_demographics').get('is_a_veteran').setValidators([Validators.required]);
        this.demoForm.get('social_demographics').get('has_limited_eng_proficiency').setValidators([Validators.required]);
      }else{
        this.demoForm.get('social_demographics').get('housing_situation').clearValidators();
        this.demoForm.get('social_demographics').get('is_a_veteran').clearValidators();
        this.demoForm.get('social_demographics').get('has_limited_eng_proficiency').clearValidators();
      }
      this.demoForm.get('social_demographics').get('housing_situation').updateValueAndValidity();
      this.demoForm.get('social_demographics').get('is_a_veteran').updateValueAndValidity();
      this.demoForm.get('social_demographics').get('has_limited_eng_proficiency').updateValueAndValidity();
  }
    getPatientEducationUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};
      this.shareData.showHideLoader('show');
      this.patientEducationOriginalList = [];
      this.settingService.getPatientEducationUtilityList(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.patientEducationOriginalList = response.data;
          this.patientEducationFilteredList = [...this.patientEducationOriginalList];
           //do this to filter Patient Education Lookup data on first load
           this.form.education_id.setValue(this.form.education_id.value);
        }else{
          this.shareData.showHideLoader('hide');
          this.toastr.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err.error.message);
      });
    }
    getPatientOccupationUtility(){
      var paramObj = { params : {cache : true,is_ipms : true}};
      this.shareData.showHideLoader('show');
      this.patientOccupationOriginalList = [];
      this.settingService.getPatientOccupationUtilityList(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.patientOccupationOriginalList = response.data;
          this.patientOccupationFilteredList = [...this.patientOccupationOriginalList];
          //do this to filter Patient Occupation Lookup data on first load
          this.form.occupation_id.setValue(this.form.occupation_id.value);
        }else{
          this.shareData.showHideLoader('hide');
          this.toastr.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err.error.message);
      });
    }
    previousAddressListing(){
      let paramObj = {params : {pid : this.pid}};
      this.shareData.showHideLoader('show');
      this.patientPreviousAddress = [];
      this.patientService.getPreviousAddressList(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.patientPreviousAddress = response.data;
        }else{
          this.shareData.showHideLoader('hide');
          this.toastr.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err.error.message);
      });
    }
    previousListAddress(popupRef){
      this.previousAddressListing();
      this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', size: 'lg', windowClass: 'md-modal-window', keyboard: false });
    }
  previousAddressChanges(obj){
   return new Promise((resolve, reject) => {
    if(this.current_address.street != obj.street || this.current_address.street2 != obj.street2
     || this.current_address.city != obj.city || this.current_address.state != obj.state 
    || this.current_address.postal_code != obj.postal_code || this.current_address.county != obj.county ){
      resolve(this.previousAddressSave(this.current_address).then(()=>{}));
     }else{
      resolve(null);
     }
   });
  }

   deleteAddress(id , popupRef){
    var obj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.patientService.deletePreviousAddress(obj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');       
          if(response.code==0){
            this.toastr.success(response.msg);
          }else{
            this.toastr.error(response.msg);         
          }
          this.previousAddressListing();
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toastr.error(err.message);
        });
      }
    });
    
  }
  compareWithFnMissing = (item, selected) => {
      if(item.option_id==selected.option_id ){
        return true;
      }
      return false;
    };
   isShowLastStay:boolean=false;
   residentialStatusChange = (evt) => {
     if(evt && evt.option_id.toLowerCase() == 'other'){
        this.isShowLastStay=true;
      }else{
        this.isShowLastStay=false;
      }
    };
   acoPatientState(evt){
    if(evt && evt.target.checked){
       this.demoForm.get('social_demographics').get('is_aco_patient').setValue(1);
    }else{
       this.demoForm.get('social_demographics').get('is_aco_patient').setValue(0);
    }
   }

  subscribeEthnicityValue(){
    this.ethnicityValSubscription = this.form.ethnicties.valueChanges.subscribe(
      value => {
        if(value){
          this.ethnicityFilteredList = this.ethnicityOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && value.filter(item=> item.option_id == obj.option_id).length > 0 )
          );
        }
      }
    );
  }
  subscribeLanguageValue(){
    this.languageValSubscription = this.form.language.valueChanges.subscribe(
      value => {
        this.languageFilteredList = this.languageOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeMaritalStatusValue(){
    this.maritalStatusValSubscription = this.form.marital_status.valueChanges.subscribe(
      value => {
        this.demographicsForm['maritalFilteredList'] = this.demographicsForm['maritalOriginalList'].filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribePatientEducationValue(){
    this.patientEducationValSubscription = this.form.education_id.valueChanges.subscribe(
      value => {
        this.patientEducationFilteredList = this.patientEducationOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeOccupationValue(){
    this.occupationValSubscription = this.form.occupation_id.valueChanges.subscribe(
      value => {
        this.patientOccupationFilteredList = this.patientOccupationOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeRaceValue(){
    this.raceValSubscription = this.form.races.valueChanges.subscribe(
      value => {
        if(value){
          this.raceFilteredList = this.raceOriginalList.filter(
            obj => (obj.active == '1') || (obj.active == '0' && value.filter(item=> item.option_id == obj.option_id).length > 0 )
          );
        }
      }
    );
  }
  subscribeReferralSourceValue(){
    this.referralSourceValSubscription = this.form.referral_source.valueChanges.subscribe(
      value => {
        this.demographicsForm['refsourceFilteredList'] = this.demographicsForm['refsourceOriginalList'].filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeResidentialStatusValue(){
    this.residentialStatusValSubscription = this.demoForm.get('social_demographics').get('housing_situation').valueChanges.subscribe(
      value => {
        this.residentialStatusFilteredList = this.residentialStatusOriginlList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeSexualOrientationValue(){
    this.sexualOrientationValSubscription = this.form.sexual_orientation.valueChanges.subscribe(
      value => {
        this.demographicsForm['sexual_orientationFilteredList'] = this.demographicsForm['sexual_orientationOriginalList'].filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  subscribeGenderIdentityValue(){
    this.genderIdentityValSubscription = this.form.gender_identity.valueChanges.subscribe(
      value => {
        this.demographicsForm['gender_identityFilteredList'] = this.demographicsForm['gender_identityOriginalList'].filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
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

  changeBillingAddress(evt,isSameBillingAddress:boolean=false){
    if((evt && evt.target.checked)||(isSameBillingAddress)){
     this.form.billing_address1.clearValidators();
     this.form.billing_city.clearValidators();
     this.form.billing_state.clearValidators();
     this.form.billing_postal_code.clearValidators();
    }else{
     this.form.billing_address1.setValidators([Validators.required]);
     this.form.billing_address1.setErrors({required : true});
     this.form.billing_city.setValidators([Validators.required]);
     this.form.billing_city.setErrors({required : true});
     this.form.billing_state.setValidators([Validators.required]);
     this.form.billing_state.setErrors({required : true});
     this.form.billing_postal_code.setValidators([Validators.required]);
     this.form.billing_postal_code.setErrors({required : true});
    }
    this.form.billing_address1.updateValueAndValidity();
    this.form.billing_city.updateValueAndValidity();
    this.form.billing_state.updateValueAndValidity();
    this.form.billing_postal_code.updateValueAndValidity();
  }
  get env(){
    return environment;
  }
  onChangeFamilyplanningOnly(evt){
    var obj = {pid:this.pid, family_planning_only:this.family_planning_only}
    this.patientService.markFamilyplanningOnly(obj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');       
        if(response.code==0){
          //Clear cache to update patient summary
          var resetParams = {'pid' : this.pid};
          this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
          this.loadPatient();
          this.toastr.success(response.msg);
        }else{
          this.toastr.error(response.msg);         
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err.message);
      });
  }
  permissionSubscription : Subscription;
  isSocialDemoOptional = 1;
  subscribeUserPermissions(){
    this.permissionSubscription = this.shareData.userPermissions.subscribe(per=>{
      console.log("Demo Permissions:",per);
      if(per && per['patient_profile'] && per['patient_profile']['demographics']){
        this.isSocialDemoOptional = per['patient_profile']['demographics']['social_demo_optional'];
        this.checkRoleBasedFieldValidations();
        this.socialDemographicValidation();
      }
    });
  }
  roleBasedFieldRequired = false;
  checkRoleBasedFieldValidations(){
    let dob = this.shareData.convertDate(this.form.DOB.value);
    let age = this.shareData.calculateAgeByDobWithoutYear(dob);
    if((this.isSocialDemographicsEnabled && this.isSocialDemoOptional == 0) || 
       (this.currentPracticeId == '165' && age > 18)){
        this.demoForm.get('gender_identity').setValidators([Validators.required]);
        this.demoForm.get('gender_identity').setErrors({required : true});

        this.demoForm.get('sexual_orientation').setValidators([Validators.required]);
        this.demoForm.get('sexual_orientation').setErrors({required : true});

        this.demoForm.get('language').setValidators([Validators.required]);
        this.demoForm.get('language').setErrors({required : true});

        this.roleBasedFieldRequired = true;
    }else{
      this.demoForm.get('gender_identity').clearValidators();
      this.demoForm.get('sexual_orientation').clearValidators();
      this.demoForm.get('language').clearValidators();
      this.roleBasedFieldRequired = false;
    }
    this.demoForm.get('gender_identity').updateValueAndValidity();
    this.demoForm.get('sexual_orientation').updateValueAndValidity();
    this.demoForm.get('language').updateValueAndValidity();

  }
  isRaceAndEthnicRequired = false;
  raceAndEthnicityFieldValidation(){
    if(this.isSocialDemographicsEnabled || this.currentPracticeId == '233' || this.currentPracticeId == '393'){
      this.demoForm.get('races').setValidators([Validators.required]);
      this.demoForm.get('ethnicties').setValidators([Validators.required]);
      this.isRaceAndEthnicRequired = true;
    }else{
      this.isRaceAndEthnicRequired = false;
      this.demoForm.get('races').clearValidators();
      this.demoForm.get('ethnicties').clearValidators();
    }
    this.demoForm.get('races').updateValueAndValidity();
    this.demoForm.get('ethnicties').updateValueAndValidity();
  }
  formatFormFieldsToProperCase() {
  const fields = [
    'fname', 'mname', 'lname', 'previous_fname', 'previous_lname',
    'mothersname', 'mother_lname', 'street', 'street2', 'city',
    'billing_address1', 'billing_address2', 'billing_city'
  ];
  fields.forEach(field => this.formatProperCase(field));
}
  formatProperCase(fieldName: string) {
    let value = this.demoForm.get(fieldName).value;
    if (value && typeof value === 'string') {
      const formatted = value
        .toLowerCase() // convert full input to lowercase
        .split(' ')    // split by spaces to get individual words
        .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // capitalize each word
        .join(' ');    // join words back together with space
      this.demoForm.get(fieldName).setValue(formatted, { emitEvent: false });
    }
  }
  resetmobileNumberError(){
    this.isMobileNumberInValid = false;
  }
  is_country_manually_changed = false;
  onCountryChange(evt){
    this.is_country_manually_changed = true;
  }
} 
