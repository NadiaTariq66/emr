import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { Observable, of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { CommonService, PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { Patient } from 'src/app/shared/models/Patient';
import { environment } from 'src/environments/environment';
import { isArray } from 'util';

@Component({
  selector: 'app-check-eligibility-form',
  templateUrl: './check-eligibility-form.component.html',
  styleUrls: ['./check-eligibility-form.component.css']
})
export class CheckEligibilityFormComponent implements OnInit {

  constructor(private formBuilder: FormBuilder,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    public dateCalender:NgbCalendar,
    private route : ActivatedRoute ,
    private modalService : NgbModal,
    private commonService : CommonService,
    private patientService : PatientService,
    ) { }
    patientSubscription;
    providerSubscription;
    serviceTypeValSubscription;
    Patient : Patient;
    serviceTypesOriginalCodes = [];
    serviceTypesFilteredCodes = [];
    clearingHouseList = [];
    error_arr = [];
    eFormSubmitted : boolean = false;
    isCheckEligibility:boolean = false;
    eligibilityFormValue:any;
    popupSettings:any = {view:'popup'};
    locationList = [];
    insuranceList = [];
    @Input() pid:string = '';
    @Input() insurance_plan_id:string = '';
    @Input() currentInsurance = null;
    @Input('view') view:string = 'template';
    @Input('current_patient') current_patient = null;
    current_practice_id = localStorage.getItem('current_practice_id');
    CPTs$: Observable<any[]>;
    cptLookup$ = new Subject<string>();
    cptLookupLoader = false;
    cptLookupSearchFailed = false;
    isFromIMO = true;
    default_service_id='';
    ngOnInit() {
      // this.eligibilityForm.get('eligibilty_check').setValue('service');
      this.subscribeBillingSettingSubscribtion();
      this.getCurrentPatient();
      this.getInsuranceList();
      this.getLocationUtility();
      this.detectProviderChanges();
      this.subscribeServiceTypeValue();
      this.loadCPTLookupSearch();
  }

  eligibilityForm = this.formBuilder.group({
    patient_name : ['',[Validators.required]],
    dos : ['' , [Validators.required]],
    mrn  : ['' , [Validators.required]],
    provider_name : [null,[Validators.required]],
    provider_id : ['',[Validators.required]],
    insurance_plan : ['' , [Validators.required]],
    service_type  : ['' , [Validators.required]],
    location_id  : ['' , [Validators.required]],
    clearing_house_id : [{value : '',disabled : true}, [Validators.required]],
    eligibilty_check : ['service',[]],
    cpt_codes : [null,[Validators.required]],

  });
  get eForm(){
    return this.eligibilityForm.controls;
  }

  getCurrentPatient(){
    if(this.view!='popup'){
      this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
        this.Patient = res;
      },err=>{
      });
    }else{
      this.Patient = this.current_patient;
    }
  }
  detectProviderChanges(){
    this.providerSubscription = this.eligibilityForm.get('provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'provider_id');
    });
   
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.eligibilityForm.controls[type].reset('');
    }else {
      let id,name;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.eligibilityForm.controls[type].setValue(id);
      }
    }
  }
  getLocationUtility(){
    var paramObj = {params : {
      response: 'list',
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationList = response.data;
        this.showEligibilityHistory(this.currentInsurance);
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  showEligibilityHistory(currInsurance){
    var rendObj = {id :'',name :''};
    var currentPatientData = {pid:'',name:'',MRN:'',default_location:''}
 
    if(this.Patient){
      if(this.Patient.pid==this.pid){
        if(this.Patient.rendering_id && this.Patient.rendering_name){
          rendObj.name = this.Patient.rendering_name; 
          rendObj.id = this.Patient.rendering_id; 

        }
        currentPatientData.pid = this.Patient.pid;
        currentPatientData.name =this.Patient.full_name?this.Patient.full_name: this.Patient.name;
        currentPatientData.MRN = this.Patient.MRN;
        currentPatientData.default_location  = this.Patient['default_location'];

      }
    }
    var currRenderingProvider : any = null;

    if(rendObj.id && rendObj.id!=''){
      currRenderingProvider = {'User': rendObj};
    }

    this.eligibilityForm.reset();
    this.eFormSubmitted = false;
    // this.eForm.patient_name.setValue(this.Patient.name);
    this.eForm.patient_name.setValue(currentPatientData.name);
    this.eForm.dos.setValue(this.dateCalender.getToday());
    this.eForm.mrn.setValue(currentPatientData.MRN);
    // this.eForm.mrn.setValue(this.Patient.MRN);
    this.eligibilityForm.get('insurance_plan').setValue(currInsurance.id);
    this.eligibilityForm.get('provider_name').setValue(currRenderingProvider);
    this.onChangeInsurancePlan(currInsurance.id);
    // this.eligibilityForm.get('insurance_plan').setValue(currInsurance);

    // if(this.current_practice_id == '102' || this.current_practice_id == '720'){
    //   if(!currRenderingProvider){
    //     this.getProviderListing();
    //   }
    // }
    if(!this.eligibilityForm.get('provider_id').value && (this.default_practice_provider.id && this.default_practice_provider.name)){
      let provider = {'User': this.default_practice_provider};
      this.eligibilityForm.get('provider_name').setValue(provider);
    }

  
    if(currentPatientData.default_location){
      this.eligibilityForm.get('location_id').setValue(this.locationList.filter(p=>p.id==currentPatientData.default_location)[0]);
    }

    this.eForm.patient_name.disable();
    if(this.eForm.mrn.value && this.eForm.mrn.value!=''){
      this.eForm.mrn.disable();
    }

    this.getServiceTypeList();
    this.getClearingHouseList();
    this.changePaymentDueRadio();
    //this.getEligibilityHistoryList();
  }
  getServiceTypeList(){
    // {params:{keyword : 'Hospital'}}
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getServiceTypesList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.serviceTypesOriginalCodes = response.data;
        this.serviceTypesFilteredCodes = [...this.serviceTypesOriginalCodes];

        //By default 30-Service Type code will be selected
        for(let i=0;i<this.serviceTypesOriginalCodes.length;i++){
          if(this.serviceTypesOriginalCodes[i].option_id=='30'){
            this.eligibilityForm.get('service_type').setValue(this.serviceTypesOriginalCodes[i].id);
            this.default_service_id = this.serviceTypesOriginalCodes[i].id;
            break;
          }
        }
      }
      //console.log('Eleible Res:',res);
    },err=>{

    });
  }
  getClearingHouseList(){
    this.settingService.getClearingHouseLookup({
      params : {
        cache : false,
        is_submitted_statement:0,
     }}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data) {
          this.clearingHouseList = response.data;
          var is_default = this.clearingHouseList.filter(p=>p.is_default == true);
          if(is_default.length > 0){
            this.eForm.clearing_house_id.setValue(is_default[0].id);
          }
          else if(this.clearingHouseList && this.clearingHouseList.length>0){
            this.eForm.clearing_house_id.setValue(this.clearingHouseList[0].id);
          }
        }
      }
    },err=>{
      this.toasterService.error(err.message);
    });
   
  }
  getInsuranceList(){
    
    var paramObj = {
      params : {
        pid : this.pid,
      }
    };

    this.patientService.getInsuranceListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.insuranceList = response.data;
        this.onChangeInsurancePlan(this.eForm.insurance_plan.value);
      }
    },err=>{

    });
    
  }
  isVerifyEligibility(event) {
    if(event == true) {
      this.isCheckEligibility = false;
      this.eFormSubmitted = false;
    }
  }
  verifyEligibility() {
    this.eFormSubmitted = true;
    if(this.current_practice_id == '165' && !this.eForm.location_id.value){
        this.eForm.location_id.setValue('1077');
    }
    if(this.eligibilityForm.valid) {
      this.isCheckEligibility = true;
      this.eFormSubmitted = false;
       this.eligibilityFormValue = Object.assign(this.eligibilityForm.getRawValue());
    }
    else{
      if(this.eForm.patient_name.hasError('required')){
        this.error_arr['patient_name'] = "Patient name is required";
      }else{
        this.error_arr['patient_name'] = "";
        
      }
      if(this.eForm.dos.hasError('required')){
        this.error_arr['dos'] = "Date of service is required";
      }else{
        this.error_arr['dos'] = "";
        
      }
      if(this.eForm.mrn.hasError('required')){
        this.error_arr['mrn'] = "MRN is required";
      }else{
        this.error_arr['mrn'] = "";
        
      }
      if(this.eForm.provider_id.hasError('required')){
        this.error_arr['provider_id'] = "Provider is required";
      }else{
        this.error_arr['provider_id'] = "";
        
      }
      if(this.eForm.insurance_plan.hasError('required')){
        this.error_arr['insurance_plan'] = "Insurance plan is required";
      }else{
        this.error_arr['insurance_plan'] = "";
        
      }
      if(this.eForm.eligibilty_check.value=='service' && this.eForm.service_type.hasError('required')){
        this.error_arr['service_type'] = "Service type is required";
      }else{
        this.error_arr['service_type'] = "";  
        
      }
      if(this.eForm.eligibilty_check.value=='cpt' && this.eForm.cpt_codes.hasError('required')){
        this.error_arr['cpt_codes'] = "Cpt Code is required";
      }else{
        this.error_arr['cpt_codes'] = "";       
      }
      if(this.eForm.clearing_house_id.hasError('required')){
        this.toasterService.error('Clearing House is not setup. Please contact your system admin.');
      }
    }
  }
  openEditProvider(content,name){
    let id = this.eligibilityForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  popupUserAdded(event){
    let paramObj:any = {
      params: {
        pid:this.pid
      }
    };
    if(event.data.input){
      let input = event.data.input;
      this.eligibilityForm.controls[input].setValue(event.data.userObj.id);
      this.eligibilityForm.controls['provider_name'].setValue(event.data.userObj.name);
    }
  }

  onChangeInsurancePlan(event,isManualChange=false){
      if(event){
        var plan = this.insuranceList.filter(p=>p.id==event);
        if(plan.length>0 && 
          plan[0].company.default_medicare_provider_id > 0 && 
          plan[0].company.default_medicare_provider_name){
            let default_medicare_provider_name : string = plan[0].company.default_medicare_provider_name;
            default_medicare_provider_name = default_medicare_provider_name.trim();
            this.eForm.provider_id.setValue(plan[0].company.default_medicare_provider_id);
            this.eForm.provider_name.setValue(default_medicare_provider_name);
        }
      }
      if(!isManualChange && !this.eligibilityForm.get('provider_id').value && (this.default_practice_provider.id && this.default_practice_provider.name)){
        let provider = {'User': this.default_practice_provider};
        this.eligibilityForm.get('provider_name').setValue(provider);
      }
  }

  ngOnDestroy() {
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
    if(this.providerSubscription){
      this.providerSubscription.unsubscribe();
    }
    if(this.serviceTypeValSubscription){
      this.serviceTypeValSubscription.unsubscribe();
    }
  }
  subscribeServiceTypeValue(){
    this.serviceTypeValSubscription = this.eligibilityForm.get('service_type').valueChanges.subscribe(
      value => {
        this.serviceTypesFilteredCodes = this.serviceTypesOriginalCodes.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
  getProviderListing(keyword='',currPage=1){
    this.shareData.showHideLoader('show');
    var paramObj:any = {
      params : {
        referrer: 'pms',
        page : 1,
        start : '0',
        limit : 1,
        all : true,
        keyword:'',
        keyword_search : 1, // It will apply all coolumns params in keyword search
        provider_type : 'rendering',
        role : '1',
        user_status: true
      }
    }
    this.patientService.getProviderListing(paramObj).subscribe(res=>{
      var response = res['response'];
         this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data && response.data.length>0){
          let provider = response.data[0];
          if(provider['User']){
            let currRenderingProvider = {'User': {id : provider['User']['id'], name : provider['User']['name']}};
            this.eligibilityForm.get('provider_name').setValue(currRenderingProvider);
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
  /**************************************************
            Billing Settings SUBSCRIPTION
  **************************************************/

    billingSettingSubscription : Subscription;
    default_practice_provider = {id: '',name:''};;
    subscribeBillingSettingSubscribtion(){
      this.billingSettingSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
        this.default_practice_provider['id'] = obj['practice_provider_id']?obj['practice_provider_id']:'';
        this.default_practice_provider['name'] = obj['practice_provider']?obj['practice_provider']:'';
      })
    }
    changePaymentDueRadio(){
      if(this.eligibilityForm.get('eligibilty_check').value=='service'){
        this.eligibilityForm.get('service_type').setValue(this.default_service_id);
        this.eligibilityForm.get('service_type').setValidators([Validators.required]);
        this.eligibilityForm.get('service_type').updateValueAndValidity({ emitEvent: false });
        this.eligibilityForm.get('cpt_codes').clearValidators();
        this.eligibilityForm.get('cpt_codes').updateValueAndValidity();
        this.eligibilityForm.get('cpt_codes').setValue(null);
      }else if(this.eligibilityForm.get('eligibilty_check').value=='cpt'){
        this.eligibilityForm.get('service_type').clearValidators();
        this.eligibilityForm.get('service_type').updateValueAndValidity();
        this.eligibilityForm.get('service_type').setValue('');
        this.eligibilityForm.get('cpt_codes').setValidators([Validators.required]);
        this.eligibilityForm.get('cpt_codes').updateValueAndValidity({ emitEvent: false });
      }else{
        this.eligibilityForm.get('eligibilty_check').setValue('service');
        this.eligibilityForm.get('service_type').setValue(this.default_service_id);
        this.eligibilityForm.get('cpt_codes').clearValidators();
        this.eligibilityForm.get('cpt_codes').updateValueAndValidity();
      }
    }
      loadCPTLookupSearch(){
        this.CPTs$ =  this.cptLookup$.pipe(
          debounceTime(200),
          distinctUntilChanged(),
          switchMap(
            term=>
            this.getCPTCodeList(term)
          )
        )
    
      }
      getCPTCodeList(key){
        if(key){
          if(key.length>=3){
            this.cptLookupLoader = true
            let practice_id = localStorage.getItem('current_practice_id');
            if(practice_id == '67'){
              this.isFromIMO = false;
            }
            let queryParams:any = {
              keyword : key,
              is_imo : this.isFromIMO,
            }
            var result = this.settingService.getProcedureLookup({params:queryParams},true);
            return result.pipe(
              tap((res) => {
                this.cptLookupSearchFailed = false;
                this.cptLookupLoader = false;
                return res;
              }),
              catchError(() => {
                this.cptLookupSearchFailed = true;
                this.cptLookupLoader = false;
                return of([]);
              }));
          }else{
            return of([]);
          }
    
        }else{
          return of([]);
        }
      }
      onFocusOutCPT(selectRef : NgSelectComponent){
    
        let control:any = this.eligibilityForm.get('cpt_codes');
        if(control.value){
          if(
            (isArray(control.value) ||  
            typeof control.value == 'undefined') &&
            control.dirty
          ){
            this.cptLookupLoader = false;
            this.cptLookup$.next(null);
            selectRef.filterValue = null;
          }
        }else{
          control.reset();
          this.cptLookupLoader = false;
          this.cptLookup$.next(null);
          selectRef.filterValue = null;
        }
        
      }
      onChangeCPT(){
        this.cptLookup$.next(null);
      }
}
