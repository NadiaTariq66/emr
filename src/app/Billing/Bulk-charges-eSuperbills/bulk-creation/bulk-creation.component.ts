import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDateParserFormatter, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService, PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Charge } from 'src/app/shared/models/Charges/Charge';
import { ChargeProcedure } from 'src/app/shared/models/Charges/ChargeProcedure';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { BillingService } from '../../billing.service';
import { ChargeProcedureComponent } from '../../Charges/charge-procedure/charge-procedure.component';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-bulk-creation',
  templateUrl: './bulk-creation.component.html',
  styleUrls: ['./bulk-creation.component.css']
})
export class BulkCreationComponent implements OnInit {

  @Input('type') type = 'charge'; // esuperbill or charge
  @Input('view') view = 'template';
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('onClose') onClose = new EventEmitter<any>();
  @ViewChild('chargeStatusPopup') chargeStatusPopupRef : TemplateRef<any>;
  chargeAlertData=[];
  Codes = {ChargeProcedure : [],icd_10_codes : [],pids:[]};
  @ViewChild(ChargeProcedureComponent ) charge_procedure: ChargeProcedureComponent; 
  btnQuickLinksESuperBill : boolean = true;
  Title="";
  btnQuickLinksStatus : boolean = true;
  formSubmitted = false;
  patientValueChanges : boolean = false;
  updatedPatient = null;
  renderingProviderID : any = '';
  billingProviderID : any = '';
  isPOS21 = false;
  posCodeOriginalList = [];
  posCodeFilteredList = [];
  locationList = [];
  total_icd_limit = 12;
  associated:any = {
    diagnosis:{setCount:1,setLimit:3,itemCount:1,itemPerSet:4,total : this.total_icd_limit},
  }
  dxPointerList = [];
  cptCollapsible : Array<any> = [false];
  eSuperBillTemplateSettings = {
    Title : '',
    ScreenType:'',
    pid:'',
    rendering_provider_id:'',
    speciality_id:''
  }
  insuranceCtrlSettings = {
    multiple : true,
    hideSelected : false,
    closeOnSelect : false,
    compareWith : true,
    allowDisable : true,
    class : 'col-md-12',
    pid : '',
    isRequired : true, //Optional
    formSubmitted : this.formSubmitted, //Optional
    uniqueCategory : true,
    current_patient :{pid:'',name:'',MRN:'',rendering_id:'',rendering_name:''},
    isDental:false,
  }
  selectedInsuranceID = '';
  modalRef: NgbModalRef;
  billingProviderSubscription;
  renderingProviderSubscription;
  orderingProviderSubscription : Subscription;
  diagnosisSubscription;
  insuranceLookupList = [];
  insuranceRelationList = [];
  claimInsuranceList = [];
  renderingProviderSpTitle="";
  is_hospice_enabled : boolean = false;
  posValSubscription;
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    private settingService : SettingService,
    private commonService : CommonService,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private patientService: PatientService,
    private shareAPI : ShareAPIService,
  ) { }

  statusAlertForm = this.fb.group({
    Procedures: this.fb.array([]),
   });

   private get AlertFromControlsArr(): FormArray {
    return this.statusAlertForm.get('Procedures') as FormArray;
   };

  miscForm = this.fb.group({
    claim_type: ['1',[Validators.required]],
    delay_reason_code: ['',[]],
    original_reference_no: ['',[]],
    special_program_code: ['',[]],
    supervising_provider: ['',[]],
    supervising_provider_name: [null,[]],
    payto_provider: ['',[]],
    payto_provider_name: [null,[]],
    is_pay_to_provider_individual: ['1',[]],
   });

   chargeForm = this.fb.group({
    id : ['' , []],
    patient_name : [null,[Validators.required]],
    pid : ['',[]],
    billing_provider_id : ['' , []],
    is_billing_provider_individual : ['1' , []],
    billing_provider_name : ['' , [Validators.required]],


    rendering_provider_id : ['' , []],
    rendering_provider_name : ['' , [Validators.required]],
    rendering_provider_specialty_id : [null,[]],
    insurance_name : [''],
    responsible_party : [''],
   
    referring_provider_name : ['',[]],
    referring_provider_id: ['',[]],

    location_id : [null,[Validators.required]],
    dos_date : ['',[]],
    dos_date_end : ['',[]],
    diagnosis: this.fb.array([]),
    ChargeProcedure: this.fb.array([]),
    admission_date : ['',[]],
    place_of_service_id : [null,[Validators.required]],
    prior_approval_no : ['',[]],
    accepts_assignment :[true,[]],
    submit_insurance_id :['',[]],
    cob_claims:[true,[]],
    plan_balance:['',[]],
    claim_amount:['',[]],
    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    misc_info : this.miscForm,
    claim_status : [6]
   });

  
  get form(){
    return this.chargeForm.controls;
  }

  get isSinglePatient(){
    return this.form.pid.value && this.form.pid.value.split(',').length==1;
  }

  ngOnInit() {
    if(this.type)
    {
      this.Title = this.type == "esuperbill" ? "Create eSuperBills in Bulk" : "Create Charges in Bulk";
      this.detectProviderChanges();
      this.getPlaceOfServiceUtilities();
      this.getLocationUtility();
      this.getCurrDiagnosis();
      this.getInsuranceTypeUtilities();
      this.addRemoveAssociatedControls('diagnosis','add',true);
      this.insuranceCtrlSettings['inputControl'] = this.form.insurance_name;
      let chargeObj = new Charge();
      chargeObj.dos_date = this.getToday();
      chargeObj.dos_date_end = this.getToday();
      this.chargeForm.patchValue(chargeObj,{emitEvent: false});
    }
    else{
      //do nothing
    }
    this.subscribePOSValue();
  }

  selectedPatient(obj){
    var patient  =  {pid : '',name : ''};
    this.getLastVisitedCodes(obj);
    if(obj && obj.length==1){
      
        obj = obj[0];
        patient.pid = obj.pid;
        patient.name = obj.name;
        this.getPatientAdmissionDateList(obj.pid);
        Object.keys(obj).forEach(key=>{
          if(key == 'is_hospice'){
            if(obj[key] != "0" && obj['hospice_organization']){
              this.is_hospice_enabled = true;
            }else{
              this.is_hospice_enabled = false;
            }
          }
        });
        this.insuranceCtrlSettings.pid = obj.pid;
        this.insuranceCtrlSettings.current_patient.pid = obj.pid;
        this.insuranceCtrlSettings.current_patient.name = obj.name;
        this.insuranceCtrlSettings.current_patient.MRN = obj.mrn;
        this.insuranceCtrlSettings.isRequired=true;
        this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
        this.form.insurance_name.setValidators([Validators.required]);
        this.form.insurance_name.setErrors({required:true});
        this.form.insurance_name.updateValueAndValidity();

      if(obj.provider_id)
      {
        if(!this.chargeForm.controls['rendering_provider_id'].value){
          this.chargeForm.controls['rendering_provider_id'].setValue(obj.provider_id);
          this.chargeForm.controls['rendering_provider_name'].setValue(obj.provider_name);
          this.renderingProviderID = obj.provider_id;
        }
        this.insuranceCtrlSettings.current_patient.rendering_id = obj.provider_id;
        this.insuranceCtrlSettings.current_patient.rendering_name = obj.provider_name;
      }

      if(obj.provider_specialty_id && !this.chargeForm.controls['rendering_provider_specialty_id'].value)
      {
        this.chargeForm.get('rendering_provider_specialty_id').setValue(obj.provider_specialty_id);
        this.renderingProviderSpTitle = obj.provider_specialty_name;
      }
      
      if(obj.referring_id)
      {
        this.chargeForm.controls['referring_provider_id'].setValue(obj.referring_id);
        this.chargeForm.controls['referring_provider_name'].setValue(obj.referring_name);
      }

      this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
      var location_id = obj.default_location ? obj.default_location :(obj.patient_location_id?obj.patient_location_id : obj.location_id) ; 
      var location_name = obj.location_name?obj.location_name : (obj.patient_location?obj.patient_location : ''); 
      var locObj = {id : location_id, name : location_name};
      if(locObj && locObj.id && !this.chargeForm.controls['location_id'].value){
        this.chargeForm.controls['location_id'].setValue(locObj);
        this.onLocationChange(locObj.id,true);
      }
    }
    else{
      this.is_hospice_enabled = false;
      //this.chargeForm.controls['location_id'].setValue(null);
      this.form.responsible_party.setValue('');
      this.form.responsible_party.clearValidators();
      this.form.responsible_party.updateValueAndValidity();
      this.form.insurance_name.setValue('');
      this.form.insurance_name.clearValidators();
      this.form.insurance_name.updateValueAndValidity();

      this.insuranceCtrlSettings.pid = "";
      this.insuranceCtrlSettings.current_patient.pid = "";
      this.insuranceCtrlSettings.current_patient.name ="";
      this.insuranceCtrlSettings.current_patient.MRN = "";
      this.insuranceCtrlSettings.current_patient.rendering_id = "";
      this.insuranceCtrlSettings.current_patient.rendering_name = "";
      this.insuranceCtrlSettings.isRequired=false;
      this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
      this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
      this.setValidationForIndividualOrGroup();
    }
  }

  getPatientAdmissionDateList(pid){
    let paramObj = {params:{pid:pid}};
    this.patientService.getPatientAdmissionDateList(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code == 0){
        let dateList = response.data?response.data : [];
        for(let i=0; i < dateList.length; i++){
          if(dateList[i]['admission_date'] && (!dateList[i]['discharge_date'] || dateList[i]['discharge_date']=='0000-00-00')){
           
            let date = this.shareData.convertDate(dateList[i]['admission_date'],true);
            this.chargeForm.get('admission_date').setValue(date);
            break;
          }
        }
      }else if(response.code == -1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err['message']);

    });
  }

  getLastVisitedCodes(patients){

    if(patients){
      patients.forEach(patient => {
      
        var pid = patient.pid;
        if(this.Codes.pids.indexOf(pid)<0){

          this.Codes.pids.push(pid);
          var paramObj = { 
            params : 
            {
              pid : pid,
              only_codes : 0,
              provider_id : this.form.rendering_provider_id.value,
              type : 1,
              active : 1
            }
          };
          this.shareData.showHideLoader('show');
          if(this.type == 'charge') {
            this.getBillingChargeLastVisitCods(paramObj);
          }
          else {
            this.billingService.getLastVisitCods(paramObj).subscribe(res=>{
              var response = res['response'];
              this.shareData.showHideLoader('hide');
              if(response.code==0){

                this.Codes.ChargeProcedure = this.Codes.ChargeProcedure.concat(response.data.ChargeProcedure);
                this.Codes.icd_10_codes = this.Codes.icd_10_codes.concat(response.data.icd_10_codes);
                
                this.formateData();
        
              }else{
                //this.toasterService.error(response.msg);
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toasterService.error(err.message);
            });
          }
        }

      });
    }
  
    
    

  }

  getBillingChargeLastVisitCods(paramObj) {
    this.billingService.getBillingChargeLastVisitCods(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
  
        this.Codes.ChargeProcedure = this.Codes.ChargeProcedure.concat(response.data.BillingChargeProcedure);
        this.Codes.icd_10_codes = this.Codes.icd_10_codes.concat(response.data.icd_10_codes);
        this.formateData();

      }else{
        //this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  formateData(){

    if(this.Codes['ChargeProcedure'] && this.Codes['ChargeProcedure'].length>0){
      this.Codes['ChargeProcedure'].forEach(element => {
        element.modifiersArr = element.modifiers && !Array.isArray(element.modifiers)?element.modifiers.split(',') : [];
        element.modifiers = element.modifiersArr;
      });

    }

    if(this.Codes['icd_10_codes'] && this.Codes['icd_10_codes'].length>0){
      this.Codes['icd_10_codes'].forEach(icd => {
        let is_icd = false;
        if(!icd['short_desc'] && !icd['long_desc'] && icd['name']){
          let dgName : string = icd['name'];
          let dgNameArr = dgName.split('-');
          if(dgNameArr.length==2){
            icd['short_desc'] = dgNameArr[1].trim();
            icd['long_desc'] = dgNameArr[1].trim();
          }else{
            icd['short_desc'] = icd['long_desc'] = icd['icd_short_desc'] ? icd['icd_short_desc']  : '';
          }
        }else if(!icd['short_desc'] && !icd['long_desc'] && (icd['icd10_long_description'] || icd['icd10_short_description'])){
          icd['long_desc'] =  icd['icd10_long_description'] ?icd['icd10_long_description'] : '';
          icd['short_desc'] = icd['icd10_short_description']?icd['icd10_short_description'] : '';
        }
       


        let diagnosisCtrlValue = this.diagnosisArr.value;
        for(let i in diagnosisCtrlValue){
          for(let j in diagnosisCtrlValue[i]){
            if(diagnosisCtrlValue[i][j]['code'] == icd['code']){
                    is_icd = true;
                    break;
            }
          }
          if(is_icd){
            break;
          }
        }

        icd['selected'] = is_icd;

      });

    }

    this.Codes.icd_10_codes.forEach(element => {
      if(!this.isAlreadyExists(element.code))
           return this.selectICD(element);
    });
  }

  isAlreadyExists(icd_code){
    var is_exist = false;
    this.form.diagnosis['controls'].forEach(element => {
      if(element.value && element.value.length>0)
      {
        element.value.forEach(value => {
           if(value && value.code==icd_code)
              is_exist = true;
         });
      }
    });
    return is_exist;
  }

  selectICD(icd) {

      if(!this.isICDhasLimit()){
        this.toasterService.error('You can\'t add more than 12 ICD’s on the '+ ( this.type == 'charge' ? 'Charge' : 'eSuperbill' ));
        return;
      }

      icd['index'] = this.getIndexForICD();
      icd['pointer'] = icd['index'];
      // icd['id'] = icd["code"];
      this.patchCodesArray({icd_10_codes: [icd] });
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

  onLocationChange(obj,use_pos_id = false,is_set_pos=true,rendering_provider_id=null){
    var id = obj.id?obj.id : obj;
    
    if(is_set_pos)
       this.form.place_of_service_id.setValue(null);

    this.getProviderGroup();

    if(id!='' && id!='0'){
      this.getDefaultBillingProvider(id,rendering_provider_id);
      var paramObj = {params : {id : id}}
      this.settingService.getLocationByID(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          var data = response.data['Location'];
          //Get POS CODE and CLIA# and patch it to the fields
          if(is_set_pos){
            
            let pos_code_option_id = null
            if(use_pos_id){
              pos_code_option_id = this.posCodeFilteredList.filter(p=>p.id == data.pos_code).map(p=>p.option_id)[0];
            }else{
              pos_code_option_id = data.pos_code;
            }
            pos_code_option_id = pos_code_option_id ? pos_code_option_id : '';

            this.form.place_of_service_id.setValue(pos_code_option_id);
            this.POSChange(pos_code_option_id);
          }
          
        }else if(response.code==1){
          this.toasterService.info(response.msg);

        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);

      });

    }else{
      this.POSChange(null);
    }
  }

  getReferringProviderResult(refProviderObj){
    console.log('Ref Provider Search:',refProviderObj);
  }

  POSChange(event)
  {
      if(event == "21")
      {
        this.isPOS21=true;
        this.form.admission_date.setValidators([Validators.required]);
        this.form.admission_date.setErrors({required : true});
    
      }
      else
      {
        this.isPOS21 = false;
        this.form.admission_date.clearValidators();
      }
    
      this.form.admission_date.updateValueAndValidity();
  }

  getPlaceOfServiceUtilities(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getPosCodeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.posCodeOriginalList = response.data;
        this.posCodeFilteredList = [...this.posCodeOriginalList];
        //do this to filter Place Of Service Lookup data on first load
        this.form.place_of_service_id.setValue(this.form.place_of_service_id.value);
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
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

  detectProviderChanges(){
        
    this.billingProviderSubscription = this.chargeForm.get('billing_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'billing_provider_id');
    });
    
    this.renderingProviderSubscription = this.chargeForm.get('rendering_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'rendering_provider_id');
      if(change && change.User){
        this.chargeForm.get('rendering_provider_specialty_id').setValue(change.User.specialty_id);
        this.renderingProviderSpTitle = change.User.specialty;
      }else if(change){

      }else{
        this.chargeForm.get('rendering_provider_specialty_id').setValue(null);
        this.renderingProviderSpTitle = "";
      }
    });
    this.renderingProviderSubscription = this.chargeForm.get('referring_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'referring_provider_id');
    });
    this.orderingProviderSubscription = this.chargeForm.get('ordering_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'ordering_provider_id');
    });
  }

  checkProviderModel(change,type){
    if(!change || change == ''){
      if(this.chargeForm.controls[type].value)
         this.chargeForm.controls[type].reset('');
      if(type=='billing_provider_id'){
        this.billingProviderID = '';
      }else if(type=='rendering_provider_id'){
        this.renderingProviderID = '';
      }
    }else {
      let id,name;
      if(change.id){
        id = change.id;
      }else if(change.User){
        
        id = change.User.id;
      }
      if(id){
        this.chargeForm.controls[type].setValue(id);
        if(type=='billing_provider_id'){
          this.billingProviderID = id;
        }else if(type=='rendering_provider_id'){
          this.renderingProviderID = id;
        }
      }
    }
    if(type=='rendering_provider_id'){
      this.getDefaultBillingProvider();
    }
  }

  getProviderGroup(type="billing"){

    if(this.isSinglePatient)
    {
        var insurance = this.form.insurance_name.value 
            && this.form.insurance_name.value.length > 0 
            && this.form.responsible_party.value 
            ? this.form.insurance_name.value.filter(p=>p.type == this.form.responsible_party.value)
            : [];

              if(this.form.location_id.value && this.form.location_id.value.id 
                && insurance.length > 0
                && (( type =="billing" && this.form.billing_provider_id.value))
                )
              {
                var paramObj = {
                  params : {
                    location_id : this.form.location_id.value.id,
                    plan_id:insurance[0].plan_id,
                    provider_id: this.form.billing_provider_id.value,
                    provider_group_type:type
                  }
                }
                this.settingService.getProviderGroup(paramObj).subscribe(res=>{
                  var response = res['response'];
                  if(response.code==0){
                        this.form.is_billing_provider_individual.setValue(response.data ? "0" : "1");
                      this.setValidationForIndividualOrGroup(response.data ? "0" : "1");
                  
                  }else if(response.code==1){
                    this.setValidationForIndividualOrGroup("1");
                    this.toasterService.info(response.msg);

                  }else if(response.code==-1){
                    this.setValidationForIndividualOrGroup("1");
                    this.toasterService.error(response.msg);
                  }
                },err=>{
                  this.setValidationForIndividualOrGroup("1");
                  this.toasterService.error(err.message);
                });
              }
    }
      
    
  }

  setValidationForIndividualOrGroup(value = null){

    if(value){

      var pattern = value == '0' ? '(0|1)' : '(1)' ; 
        this.form.is_billing_provider_individual['custom_message'] = "Provider is not associated to any group.";
        this.form.is_billing_provider_individual.setValidators(Validators.pattern(pattern));
        this.form.is_billing_provider_individual.setErrors({pattern : true});
    }
    else{
        this.form.is_billing_provider_individual.clearValidators();
    }

    this.form.is_billing_provider_individual.updateValueAndValidity({emitEvent:false});

  }

  getDefaultBillingProvider(loc_id=null,rendering_id=null){

      let location_id = loc_id ? loc_id : ( this.form.location_id.value?(this.form.location_id.value['id']?
      (this.form.location_id.value['id']) : this.form.location_id.value) : '' );
      let rendering_provider_id = rendering_id ? rendering_id : this.form.rendering_provider_id.value;
      if(location_id && location_id!='0' && rendering_provider_id && !this.form.billing_provider_id.value){
        let paramObj = {params : {
          location_id : location_id,
          rendering_provider_id : rendering_provider_id
        }}
        this.billingService.getDefaultBillingProvider(paramObj).subscribe(res=>{
          let response = res['response'];
          if(response.code==0){
            if(response.data && response.data.default_billing_provider_id){
              this.form.billing_provider_id.setValue(response.data.default_billing_provider_id,{emitEvent : false});
              this.form.billing_provider_name.setValue(response.data.default_billing_provider_name,{emitEvent : false});
              this.selectedProvider({id:response.data.default_billing_provider_id,field:'billing_provider_name'});
            }else{
              this.form.billing_provider_id.setValue('',{emitEvent : false});
              this.form.billing_provider_name.setValue(null,{emitEvent : false});
            }
            if(response.data && response.data.default_ordering_provider_id){
              this.form.ordering_provider_id.setValue(response.data.default_ordering_provider_id,{emitEvent : false});
              this.form.ordering_provider_name.setValue(response.data.default_ordering_provider_name,{emitEvent : false});
              this.selectedProvider({id:response.data.default_ordering_provider_id,field:'ordering_provider_name'});
            }else{
              this.form.ordering_provider_id.setValue('',{emitEvent : false});
              this.form.ordering_provider_name.setValue(null,{emitEvent : false});
            }

            // if(response.data && response.data.default_payto_provider_id){
            //   this.miscForm.get('payto_provider').setValue(response.data.default_payto_provider_id,{emitEvent : false});
            //   this.miscForm.get('payto_provider_name').setValue(response.data.default_payto_provider_name,{emitEvent : false});
            //   //This func is called because we have to check if payto provider exist by
            //   //in that combiation because payto control is not initialized its in popup
            //   //thats why we have to call this func manually here.
            //   this.selectedProvider({id:response.data.default_payto_provider_id,field:'payto_provider_name'});

            // }else{
            //   this.miscForm.get('payto_provider').setValue('',{emitEvent : false});
            //   this.miscForm.get('payto_provider_name').setValue(null,{emitEvent : false});
            // }

            

          }else if(response.code==-1){
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.toasterService.error(err.message);
        });
      }else{
        this.form.billing_provider_id.setValue('',{emitEvent : false});
        this.form.billing_provider_name.setValue(null,{emitEvent : false});

        this.miscForm.get('payto_provider').setValue('',{emitEvent : false});
        this.miscForm.get('payto_provider_name').setValue(null,{emitEvent : false});
      }
  }

  setDOSLimit(dos){

    if(dos == 'dos_date'){

      if(this.form.dos_date.hasError('ngbDate')){
        this.setCPTDOSLimitWraper(false);
      }else{
        this.setCPTDOSLimitWraper();
      }
    }
    else if(dos == 'dos_date_end'){
    
      if(this.form.dos_date_end.hasError('ngbDate')){
        this.setCPTDOSLimitWraper(false);
      }else{
        this.setCPTDOSLimitWraper();
      }

    }

  }

  setCPTDOSLimitWraper(setValidation : boolean = true){
     this.charge_procedure.setCPTDOSLimit(setValidation);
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

  addRemoveAssociatedItemRow(type,action,removedIndex=0,totalItems=4){
    this.associated[type].setLimit = (this.associated[type].total)/totalItems;
    this.associated[type].itemPerSet = totalItems;

    if(action == 'add'){
      this.associated[type].setCount++;
    }else{
      this.associated[type].setCount--;
    }
    this.addRemoveAssociatedControls(type,action,false,removedIndex,totalItems);
  }

  addRemoveAssociatedControls(type,action,setValidation=false,removedIndex=0,totalItems=4){
    let controlList = <FormArray>this.chargeForm.controls[type];
    if(action == 'add'){
      let set:FormArray = new FormArray([]);
      for(let i = 0;i<totalItems;i++){
        set.push(new FormControl(''));
      }
      
    controlList.push(set);
    this.associated[type].total =  (this.associated[type].total - totalItems );

    }else{
      let index = removedIndex;
      controlList.removeAt(index);
      // console.log(this.CPTControlsArr);
      // controlList.controls.splice(index,1);
      // var dxValList : Array<any> = [];
      // dxValList = controlList.value;
      // dxValList = dxValList.splice(index,1);
      this.setDxDiagnosisList(controlList.value);

      this.associated[type].total = this.getICDsControlCount() == this.total_icd_limit ? this.total_icd_limit :  (this.total_icd_limit - this.getICDsControlCount());
    }
    if(setValidation==true){
      controlList.at(0).get('0').setValidators([Validators.required]);
      controlList.at(0).get('0').setErrors({required:true});

    }
  }

  getCurrDiagnosis(){
    this.diagnosisSubscription = this.form.diagnosis.valueChanges.subscribe(diagnosis=>{
      this.setDxDiagnosisList(diagnosis);
    })
  }

  setDxDiagnosisList(diagnosis){
    let arr = [];
      this.dxPointerList = [];
      var codeArr = [];
      var pointerCount = 0;
      for(let index in diagnosis){
        for(let dgObj in diagnosis[index]){

          //Initially Clear all the validators
          this.diagnosisArr.at(parseInt(index)).get(dgObj).clearValidators()
          this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({emitEvent:false});
          pointerCount++
          if(diagnosis[index][dgObj].code || diagnosis[index][dgObj].icd10_code){
            
            var code = diagnosis[index][dgObj].icd10_code?diagnosis[index][dgObj].icd10_code:diagnosis[index][dgObj].id;
            if(codeArr[code]){
            this.diagnosisArr.at(parseInt(index)).get(dgObj).setValidators([Validators.pattern('unique')]);
            this.diagnosisArr.at(parseInt(index)).get(dgObj).setErrors({pattern:true});
            this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({emitEvent:false});
            }else{
              this.diagnosisArr.at(parseInt(index)).get(dgObj).clearValidators()
              this.diagnosisArr.at(parseInt(index)).get(dgObj).updateValueAndValidity({emitEvent:false});
            }
            if(diagnosis[index][dgObj].icd10_code){
              let dObj = Object.assign({},diagnosis[index][dgObj]);
              dObj['pointer'] = pointerCount;
              diagnosis[index][dgObj]['index'] = pointerCount;
              this.dxPointerList.push(dObj);
              codeArr[diagnosis[index][dgObj].icd10_code] = dObj;

            }else if(diagnosis[index][dgObj].code){
              let dObj = Object.assign({},diagnosis[index][dgObj]);
              dObj['icd10_code'] = dObj.code;
              dObj['pointer'] = pointerCount;
              diagnosis[index][dgObj]['index'] = pointerCount;
              codeArr[dObj.code] = dObj

              this.dxPointerList.push(dObj);
            }
          }
        }
      }
      if(this.dxPointerList.length==0){
        this.diagnosisArr.at(0).get('0').setValidators([Validators.required]);
        this.diagnosisArr.at(0).get('0').setErrors({required:true});
        this.diagnosisArr.at(0).get('0').updateValueAndValidity({emitEvent:false,onlySelf:true});
      }else{
        this.diagnosisArr.at(0).get('0').clearValidators();
        this.diagnosisArr.at(0).get('0').updateValueAndValidity({emitEvent:false,onlySelf:true});
      }
      for(let i=0;i<this.CPTControlsArr.length;i++){

          var dgArr : Array<any> = [];
          if(this.CPTControlsArr.at(i).get('diagnosis_pointer').value){

          
          for(let j=0;j<this.CPTControlsArr.at(i).get('diagnosis_pointer').value.length;j++){
            var dxArr : Array<any> = [];
            dxArr = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;
            
            let dxPointerFound : boolean = false;
            for(let k=0;k<this.dxPointerList.length;k++){
              if(dxArr[j].pointer==this.dxPointerList[k].pointer){
                dgArr.push(dxArr[j]);

              }
            }
          }
          this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue('');
          this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(dgArr);
          // Add Mode select ICD 1 to 4 by default
          if(this.dxPointerList.length > 0){
            this.addIcdsUpto4(i);
          }
        }
        else{
          // Add Mode select ICD 1 to 4 by default
          if(this.dxPointerList.length > 0){
            this.addIcdsUpto4(i);
          }
        } 

      }
  }

  addIcdsUpto4(i){
    if(this.dxPointerList.length>4)
       this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList.slice(0,4));
    else
       this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(this.dxPointerList);
  }

  getICDsControlCount(){

    let count = 0;
    this.diagnosisArr.controls.forEach(element => {
      element["controls"].forEach(ct => {
           count++;
      }); 
    });
    return count;

  }

  private get CPTControlsArr(): FormArray {
    return this.chargeForm.get('ChargeProcedure') as FormArray;
  };
  private get diagnosisArr(): FormArray {
    return this.chargeForm.get('diagnosis') as FormArray;
  };

  
  addCPTControlWraper()
  {
      this.charge_procedure.addCPTControl();
  }

  procedureChanged(event)
  {
     if(event['key'] == "BillingProvider")
        this.billingProviderID = event['value'];
     else if(event['key'] == "RenderingProvider")
        this.billingProviderID = event['value'];
        
  }

  openEditRefProvider(content,name){
    let id = this.chargeForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }  

  selectedProvider(event){
    
    if(event.field == "supervising_provider_name"){
      this.miscForm.get('supervising_provider').setValue(event.id);
    }
    else if( event.field == "ordering_provider_name"){
      this.chargeForm.get('ordering_provider_id').setValue(event.id);
    }
    else if(event.field == "billing_provider_name"){
      this.getProviderGroup();
  }

  }


  updateSpecialtyList(evt){
    if(evt && evt.type=='rendering'){
      this.renderingProviderID = Object.assign({}, {id : evt.provider_id});
    }else if(evt && evt.type=='billing'){
      this.billingProviderID = Object.assign({}, {id : evt.provider_id});
    }
  }

  patientAdded(event){
    console.log('Patient Added:;:',event);
    this.popupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname};
      // if(!this.chargeID){
      //   if(event && event['CareProvider'] && event['CareProvider']['referring_care'] && event['CareProvider']['referring_care']!="0"){
      //     let referring_provider_obj = {id:event['CareProvider']["referring_care"],name:event['CareProvider']["referring_care_name"]};
      //     this.chargeForm.get('referring_provider_name').setValue(referring_provider_obj);
      //   }
      // }

    }
  
  }

  popupUserAdded(event){
    if(event.data.input){
      let input = event.data.input;
      // var ctrlName = event.data.type + '_provider_name' //Either Blling or Rendering
      var ctrlName =  event.data.name //Either Blling or Rendering
      event.data.form.controls[input].setValue(event.data.userObj.id);
      event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
    }
  }

  popupReferringAdded(evt){
    // console.log('event:',evt);
    if(evt.data.userObj){
      if(evt.data.userObj.ExternalProvider){
        var obj = evt.data.userObj.ExternalProvider;

      }else{
        var obj = evt.data.userObj;
      }
      this.form.referring_provider_id.setValue(obj.id);          
      this.form.referring_provider_name.setValue(obj.name);          
    }

  }

  
  saveCharge(){
      this.SetDefaultPointers();
      this.formSubmitted = true;

      if(this.chargeForm.valid){
        var chargeObj = Object.assign({},this.chargeForm.getRawValue());
        this.beforeSave(chargeObj);
        if(this.isSinglePatient)
        {
            this.checkStatusAndSaveCharge(chargeObj);
        }
        else{
          this.saveBulkCharge(chargeObj);
        }
      }
      else{
        for(let i=0; i<this.CPTControlsArr.length;i++){
          if(this.CPTControlsArr.at(i).status=='INVALID'){
            this.cptCollapsible[i]=true;
            break;
          }else{
            this.cptCollapsible[i]=false;
          }
      }
    }
  }

  beforeSave(obj){
    var icdArr : Array<any> = [];
    var counter = 0;
    for(let index in obj['diagnosis']){
      for(let i in obj['diagnosis'][index]){
         if(obj['diagnosis'][index][i]['icd10_code']){
          obj['diagnosis'][index][i]['code'] = obj['diagnosis'][index][i]['icd10_code'];
        }
        else if (obj['diagnosis'][index][i]['id']){
          obj['diagnosis'][index][i]['code'] = obj['diagnosis'][index][i]['id'];
          //obj['diagnosis'][index][i]['icd10_code'] = obj['diagnosis'][index][i]['id'];
        }
        // obj['diagnosis'][index][i]['id'] = counter;

        if(obj['diagnosis'][index][i] &&
           !obj['diagnosis'][index][i]['short_desc'] &&
           !obj['diagnosis'][index][i]['long_desc']){
             
          obj['diagnosis'][index][i]['short_desc'] =  obj['diagnosis'][index][i]['icd10_short_description'];
          obj['diagnosis'][index][i]['long_desc'] = obj['diagnosis'][index][i]['icd10_long_description'];
        }
        
        icdArr.push(obj['diagnosis'][index][i]);
        counter++;
      }

    }
    obj['icd_10_codes'] = icdArr;
    for(var i=0; i<obj.ChargeProcedure.length;i++){
      var modType = typeof obj.ChargeProcedure[i].modifiers;
      if(modType=='object'){
        obj.ChargeProcedure[i].modifiers = obj.ChargeProcedure[i].modifiers ? obj.ChargeProcedure[i].modifiers.toString():'';
      }
      if(obj.ChargeProcedure[i].procedure_name.id && obj.ChargeProcedure[i].procedure_name.name){
        var cptDesc : string = obj.ChargeProcedure[i].procedure_name.name;
        var cptName = cptDesc.split('-');
        if(cptName[1]){
          cptDesc = cptName[1];
        }else{
          cptDesc = cptName[0];

        }
        obj.ChargeProcedure[i].cpt_code = {
          CPT_CODE : obj.ChargeProcedure[i].procedure_name.id,
          CPT_DESC_SHORT : cptDesc,
          CPT_DESC_LONG : cptDesc,
          is_selected: obj.ChargeProcedure[i].is_selected
        } 
      }else if(obj.ChargeProcedure[i].procedure_name){
        var cptDesc : string = obj.ChargeProcedure[i].procedure_name;
        var cptName = cptDesc.split('-');
        if(cptName[1]){
          cptDesc = cptName[1];
        }else{
          cptDesc = cptName[0];

        }
        obj.ChargeProcedure[i].cpt_code = {
          CPT_CODE : obj.ChargeProcedure[i].cpt_code,
          CPT_DESC_SHORT : cptDesc,
          CPT_DESC_LONG : cptDesc,
          is_selected: obj.ChargeProcedure[i].is_selected
        } 

      }
      if(obj.ChargeProcedure[i].dos_start){
        obj.ChargeProcedure[i].dos_start = this.dateParser.format(obj.ChargeProcedure[i].dos_start);
        obj.ChargeProcedure[i].dos_start = convertDate(obj.ChargeProcedure[i].dos_start);
      }else{
        obj.ChargeProcedure[i].dos_start = "";
      }
      if(obj.ChargeProcedure[i].dos_end){
        obj.ChargeProcedure[i].dos_end = this.dateParser.format(obj.ChargeProcedure[i].dos_end);
        obj.ChargeProcedure[i].dos_end = convertDate(obj.ChargeProcedure[i].dos_end);
      }else{
        obj.ChargeProcedure[i].dos_end = "";
      }
      if(obj.ChargeProcedure[i].rx_date){
        obj.ChargeProcedure[i].rx_date = this.dateParser.format(obj.ChargeProcedure[i].rx_date);
        obj.ChargeProcedure[i].rx_date = convertDate(obj.ChargeProcedure[i].rx_date);
      }else{
        obj.ChargeProcedure[i].rx_date = "";
      }
      if(obj.ChargeProcedure[i]['placement_date']){
        obj.ChargeProcedure[i].placement_date = this.dateParser.format(obj.ChargeProcedure[i].placement_date);
        obj.ChargeProcedure[i].placement_date = convertDate(obj.ChargeProcedure[i].placement_date);
      }else{
        obj.ChargeProcedure[i].placement_date = "";
      }
      if(obj.ChargeProcedure[i]['prior_placement_date']){
        obj.ChargeProcedure[i].prior_placement_date = this.dateParser.format(obj.ChargeProcedure[i].prior_placement_date);
        obj.ChargeProcedure[i].prior_placement_date = convertDate(obj.ChargeProcedure[i].prior_placement_date);
      }else{
        obj.ChargeProcedure[i].prior_placement_date = "";
      }
      if(obj.ChargeProcedure[i]['treatment_completion_date']){
        obj.ChargeProcedure[i].treatment_completion_date = this.dateParser.format(obj.ChargeProcedure[i].treatment_completion_date);
        obj.ChargeProcedure[i].treatment_completion_date = convertDate(obj.ChargeProcedure[i].treatment_completion_date);
      }else{
        obj.ChargeProcedure[i].treatment_completion_date = "";
      }
      if(obj.ChargeProcedure[i]['treatment_start_date']){
        obj.ChargeProcedure[i].treatment_start_date = this.dateParser.format(obj.ChargeProcedure[i].treatment_start_date);
        obj.ChargeProcedure[i].treatment_start_date = convertDate(obj.ChargeProcedure[i].treatment_start_date);
      }else{
        obj.ChargeProcedure[i].treatment_start_date = "";
      }
      var pointer_arr : Array<any> = [];
      for(let key in obj.ChargeProcedure[i].diagnosis_pointer){
        var dgPointer = obj.ChargeProcedure[i].diagnosis_pointer[key];

          dgPointer['id'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
          dgPointer['code'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
          dgPointer['short_desc'] =  dgPointer['icd10_short_description'] ? dgPointer['icd10_short_description'] : (dgPointer['name'] ? dgPointer['name'].split('-')[1] : '');
          dgPointer['dx_code'] = dgPointer['icd10_code'] ? dgPointer['icd10_code'] : dgPointer['code'];
          dgPointer['long_desc'] = "";
          dgPointer['snomed_code'] = "";
          dgPointer['chronic'] = false;
          dgPointer['favorite'] = 0;
          dgPointer['text'] = dgPointer['pointer'] + ":"+dgPointer['code'];
          dgPointer['position'] = dgPointer['pointer'];
          dgPointer['index'] = dgPointer['pointer'];

          pointer_arr.push(dgPointer);
       
      }
    
      obj.ChargeProcedure[i].diagnosis_pointer = pointer_arr;

      // Set Ordering Provider from Charge Level to Procedure Level CC-24869
      if(obj['ordering_provider_id'])
      {
        obj.ChargeProcedure[i]['ordering_provider_id'] = obj['ordering_provider_id'];
      } 

    }

    obj['type'] = this.type == "esuperbill" ? "e_super_bill" : "charge_sheet";
    obj['is_billing_provider_individual'] = obj['is_billing_provider_individual'] == "1" ? true : false; 
    

    if(obj['misc_info'] && obj['misc_info'].is_pay_to_provider_individual)
      obj['misc_info'].is_pay_to_provider_individual = obj['misc_info'].is_pay_to_provider_individual == "1" ? true : false;


    if(obj.dos_date){
      obj.dos_date = this.dateParser.format(obj.dos_date);
      obj.dos_date = convertDate(obj.dos_date);
    }else{
      obj.dos_date = "";
    }
    if(obj.dos_date_end){
      obj.dos_date_end = this.dateParser.format(obj.dos_date_end);
      obj.dos_date_end = convertDate(obj.dos_date_end);
    }else{
      obj.dos_date_end = "";
    }
    if(obj.admission_date){
      obj.admission_date = this.dateParser.format(obj.admission_date);
      obj.admission_date = convertDate(obj.admission_date);
    }else{
      obj.admission_date = "";
    }

    if(obj.location_id){
      obj.location_id = obj.location_id.id? obj.location_id.id : obj.location_id;
    }else{
      obj.location_id = '';
    }
    
    if(this.type == "charge"){
      obj['billing_claim_status'] = obj['claim_status']?obj['claim_status']:'';
      obj['BillingChargeProcedure'] = obj['ChargeProcedure']?obj['ChargeProcedure']:[];
    }

    if(obj.pid && obj.pid.split(',').length==1){
      var insIDArr : Array<any> = [];
      for(let key in obj.insurance_name){
        insIDArr.push(obj.insurance_name[key].id);
      }
      obj['insurances'] = insIDArr.toString();
    }

    this.removeExtraKeys(obj);
  }

  checkStatusAndSaveCharge(chargeObj) {
    
    var dos = chargeObj.dos_date;
    dos = new DatePipe('en-US').transform(dos,'yyyy-MM-dd');

    var paramsObj = { 
      params : {
      date_of_service : dos,
      pid : chargeObj.pid,
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getChargeOrSuperbillStatus(paramsObj,this.type).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data==true){

          // Prepare data for Alert and create Form Controls
          var charge_date = Object.assign({},this.chargeForm.getRawValue());
          this.chargeAlertData = charge_date['ChargeProcedure'];
          var length = this.AlertFromControlsArr.controls.length;
          for (let index = 0; index < length; index++) {
            this.AlertFromControlsArr.removeAt(0);
          }
          this.chargeAlertData.forEach((element,index) => {
              var ctr = this.fb.group({
                id: [element.id],
                cpt_code: [element.cpt_code],
                modifiers: [element.modifiers],
              });
              this.AlertFromControlsArr.push(ctr);
          });

          // Show Alert
          this.modalService.open(this.chargeStatusPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(chargeStatusRes=>{
            if(chargeStatusRes == 'yes'){
              // update Object will user changes
              var object_name =  this.type == 'charge' ? 'BillingChargeProcedure' : 'ChargeProcedure';
                chargeObj[object_name].forEach((cpt,index) => {
                  var cpt_obj = this.getCPTfromStatusAlert(index,cpt);
                  if(cpt_obj){
                    cpt.modifiers = cpt_obj.modifiers.join(',')
                  }
                });
              //create
              this.saveBulkCharge(chargeObj);
            }
          });
        }else{
          //create
          this.saveBulkCharge(chargeObj);
        }
      }else if(response.code == 1){
        this.toasterService.info(response.msg);
      }else if(response.code == -1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
    
  }

  getCPTfromStatusAlert(index,cpt)
  {
    var result = null;
    var alertObj = Object.assign({},this.statusAlertForm.getRawValue());
    alertObj.Procedures.forEach((p,i) => {
      if(i == index && p.id == cpt.id && p.cpt_code == cpt.cpt_code['CPT_CODE'])
         result=p;
    });
    return result;
  }
  
  saveBulkCharge(chargeObj){

    this.shareData.showHideLoader('show');
    this.billingService.saveBulkCharge(chargeObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){

          this.toasterService.success(response.msg);
          this.ClearPatientInformation()
          if(this.view=='popup'){
            this.onClose.emit({status:true});
            //this.close();
          }
          else{
            //this.close();
          }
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

  removeExtraKeys(obj)
  {
    for(var i=0; i<obj.ChargeProcedure.length;i++){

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

  ClearPatientInformation(){

    this.form.pid.setValue('',{emitEvent : false});
    this.form.patient_name.setValue('',{emitEvent : false});
    this.insuranceCtrlSettings.pid = "";
    this.insuranceCtrlSettings.current_patient.pid = "";
    this.insuranceCtrlSettings.current_patient.name ="";
    this.insuranceCtrlSettings.current_patient.MRN = "";
    this.insuranceCtrlSettings.current_patient.rendering_id = "";
    this.insuranceCtrlSettings.current_patient.rendering_name = "";
    this.insuranceCtrlSettings.isRequired=false;
    this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
    this.Codes = {ChargeProcedure : [],icd_10_codes : [],pids:[]};

    var len = this.chargeForm.controls['diagnosis']['controls'].length;
    var $this = this;
    for (let index = 0; index <= len; index++) {
      if(index==0){
        this.chargeForm.controls['diagnosis']['controls'][index].controls.forEach(icd => {
          icd.setValue('',{emitEvent : false});
        });
      }
      else{
        $this.addRemoveAssociatedItemRow('diagnosis','remove',1,2);
      }
    }

    len = this.CPTControlsArr.controls.length;
    for (let index = 0; index <= len; index++) {
         this.removeCPTControl(0);
    }
    $this.charge_procedure.addCPTControl();

    
  }

  removeCPTControl(index: number = 0) {
    this.CPTControlsArr.removeAt(index);
  }

  MostFrequentCodes(popupRef){

      this.eSuperBillTemplateSettings.Title = "Most Frequent Codes";
      this.eSuperBillTemplateSettings.ScreenType = "most-frequent";
      this.eSuperBillTemplateSettings.rendering_provider_id = this.form.rendering_provider_id.value;
      this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
      this.modalRef.result.then(() => { 
        //on close
      },()=>{
        //on dismiss
      });
  }

  ESuperbillTemplates(popupRef){
      if(this.form.rendering_provider_id.value){
        if(this.type=='charge'){
          this.eSuperBillTemplateSettings.Title = "Charge";
          this.eSuperBillTemplateSettings.ScreenType = "charge-template";
        }
        else{
          this.eSuperBillTemplateSettings.Title = "eSuperBill";
          this.eSuperBillTemplateSettings.ScreenType = "esuperbill-template";
        }
        // if(){
  
        // }
        this.eSuperBillTemplateSettings.speciality_id = this.form.rendering_provider_specialty_id.value;
        this.eSuperBillTemplateSettings.rendering_provider_id = this.form.rendering_provider_id.value;
        this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
        this.modalRef.result.then(() => { 
          //on close
        },()=>{
          //on dismiss
        });
  
      }else{
        this.toasterService.info('Please select Rendering Provider first.');
      }
  }

  TemplateUpdated(event){
    if(event){

      if(event['is_cpt']){

        var procedure = event['data'];
        var description = "";
        
        if(procedure.cpt_code.CPT_DESC_SHORT)
           description = procedure.cpt_code.CPT_DESC_SHORT;
        else if(procedure.cpt_code.CPT_DESC_MEDIUM)
           description = procedure.cpt_code.CPT_DESC_MEDIUM;
        else if(procedure.cpt_code.CPT_DESC_LONG)
           description = procedure.cpt_code.CPT_DESC_LONG;

        description = procedure.pseudo_code?procedure.pseudo_code +'-'+ description:(procedure.cpt_code ? procedure.cpt_code.CPT_CODE +'-' + description : '');
        var cptObj = new ChargeProcedure("","","", procedure.cpt_code.CPT_CODE,
          description,
          null,null,null,null,"0","","","", procedure.modifiers && procedure.modifiers.length>0 ? procedure.modifiers : [] ,"","","","",null,
          true,null,"","","",procedure.unit,procedure.unit_type
        );

        cptObj.dos_start = this.charge_procedure.setCPTDOSDateForNewRow('dos_start');
        cptObj.dos_end = this.charge_procedure.setCPTDOSDateForNewRow('dos_end');
        
        var empty_row_index=-1;
        this.CPTControlsArr.controls.forEach((element,i) => {
          if(!element["controls"].cpt_code.value)
             empty_row_index = i;
        });

        if(empty_row_index>-1){
          this.CPTControlsArr.controls[empty_row_index].patchValue(cptObj);
        }
        else{
          this.charge_procedure.createCPTFields(2);
          this.CPTControlsArr.controls[this.CPTControlsArr.controls.length-1].patchValue(cptObj);

        }

      }
      else if(event['is_icd']){
          this.patchCodesArray({icd_10_codes: [event['data']] });
      }
    }
  }

  SetDefaultPointers(){
    for(let i=0;i<this.CPTControlsArr.length;i++){
      var dPointers = this.CPTControlsArr.at(i).get('diagnosis_pointer').value;
      if(!dPointers || dPointers.length==0){
        if(this.dxPointerList.length>0){
          let arr : Array<any> = [];
          arr.push(this.dxPointerList[0]);
          this.CPTControlsArr.at(i).get('diagnosis_pointer').setValue(arr,{emitEvent : false});
        }
      }

    }
  }

  patchCodesArray(data){
    // debugger
    let groups = [
      {name:'diagnosis',field:'icd_10_codes'},
    ];
    let parsedValue:any,item:any,itemStack:any,groupStack:any;
    let groupCount:any,itemCount:any; 
    groups.forEach(type => {
      // parsedValue = JSON.parse(data[type.field]);
      parsedValue = data[type.field];
      if(parsedValue){
        if(typeof parsedValue == "string")
           parsedValue = JSON.parse(parsedValue);
        // console.log('parsed code data ---',type,'---',parsedValue);
        groupCount = 1; itemCount = 0;
        groupStack = <FormArray>this.chargeForm.controls[type.name];
        itemStack = <FormArray>groupStack.controls[0];

        //Create Form Groups according to the pointer
        parsedValue.forEach(element => {
          if(element['index'] && element['index'] <= 12){
            var pointer_index = parseInt(element['index']);
            let divisor = 0;

            if(!element['icd10_code']){
              element['icd10_code'] = element.code ? element.code : element.dx_code ? element.dx_code : element.id;
            }

            if(pointer_index<=4){
              divisor = 4;
            }else{
              divisor = 2;
            }
            if(pointer_index>4 && pointer_index<=6){ //Create New Form Array for Diagnosis

              if(this.diagnosisArr.at(1)){

              }else{
                this.addRemoveAssociatedItemRow(type.name,'add',0,2);
              }
            }else if(pointer_index>6 && pointer_index<=8){
              if(this.diagnosisArr.at(2)){

              }else{
                this.addRemoveAssociatedItemRow(type.name,'add',0,2);
              }

            }else if(pointer_index>8 && pointer_index<=10){
              if(this.diagnosisArr.at(3)){

              }else{
                this.addRemoveAssociatedItemRow(type.name,'add',0,2);
              }

            }else if(pointer_index>10 && pointer_index<=12){
              if(this.diagnosisArr.at(4)){

              }else{
                this.addRemoveAssociatedItemRow(type.name,'add',0,2);
              }

            }
            var remIndex = pointer_index%divisor;
            var divIndex = pointer_index/divisor;
            if(remIndex==0){
              if(divisor==4){
                divIndex = divIndex - 1;
                this.diagnosisArr.at(divIndex).get("3").setValue(element);
              }else if(divisor==2){
                divIndex = divIndex - 2;
                this.diagnosisArr.at(divIndex).get("1").setValue(element);
              }
              
            }else{
              if(divisor==4){
                remIndex = remIndex - 1;
              }else if(divisor==2){
                remIndex = remIndex - 1;
                divIndex = divIndex-1;
              }
              var index = remIndex.toString();
              var pIndex : any = parseInt(divIndex.toString());
              this.diagnosisArr.at(pIndex).get(index).setValue(element);
            }

          }
        })
      }
    });
  }

  diagnosisSelected(diagnosis){
    console.log('Selected Diagnosis:',diagnosis);
  }

  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  
  close(){

    if(this.view == 'popup')
    {
      this.popupSettings.modal.close();
      return;
    }
    else{
      if(this.type=="esuperbill")
        this.router.navigate(['/billing/esuperbills']);
      else
        this.router.navigate(['/billing/charges']);
    }

  }
  ngOnDestroy(){
    if(this.billingProviderSubscription){
      this.billingProviderSubscription.unsubscribe();
    }
    if(this.renderingProviderSubscription){
      this.renderingProviderSubscription.unsubscribe();
    }
    if(this.diagnosisSubscription){
      this.diagnosisSubscription.unsubscribe();
    }
    if(this.orderingProviderSubscription){
      this.orderingProviderSubscription.unsubscribe();
    }
    if(this.posValSubscription){
      this.posValSubscription.unsubscribe();
    }
    
  }

  OpenDefaultValuesPopup(popupRef){
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }

  ApplyDefaults(){

    var paramObj = {
      params : {
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getBulkTemplateDefaults(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0)
        {
          if(response && response.data && response.data.length>0)
          {
            var data = response.data.filter(p=>p.is_default)? response.data.filter(p=>p.is_default)[0] : null;
            if(data)
            {
              this.fillTemplateObject(data);
            }
            else
              this.toasterService.error('no Defaults found.');
          }
          else
            this.toasterService.error('no Defaults found.');
        }
        else
          this.toasterService.error(response.msg);

    },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
    });

  }

  onCloseDefaultValues(event){
    if(event.status)
    {
      this.fillTemplateObject(event.data);
    }
  }

  fillTemplateObject(data){
  
   
      if(data['is_billing_provider_individual'] != undefined)
        data['is_billing_provider_individual']  = data['is_billing_provider_individual'] == true  ? "1" : "0";
      else
        data['is_billing_provider_individual'] = "1";

      this.form.is_billing_provider_individual.setValue(data.is_billing_provider_individual,{emitEvent : false});
      //this.form.admission_date.setValue(this.shareData.convertDate(data.admission_date,true),{emitEvent : false});
      this.form.dos_date.setValue(this.shareData.convertDate(data.dos_date_from,true),{emitEvent : false});
      this.form.dos_date_end.setValue(this.shareData.convertDate(data.dos_date_to,true),{emitEvent : false});

      this.renderingProviderID = data.rendering_provider_id;
      this.billingProviderID = data.billing_provider_id;
      this.form.rendering_provider_specialty_id.setValue(data.rendering_provider_specialty_id)
      this.renderingProviderSpTitle = data.rendering_provider_specialty_name;

      this.miscForm.get('supervising_provider').setValue(data.supervising_provider_id,{emitEvent : false});
      this.miscForm.get('supervising_provider_name').setValue(data.supervising_provider_name,{emitEvent : false});
      this.form.ordering_provider_id.setValue(data.ordering_provider_id,{emitEvent : false});
      this.form.ordering_provider_name.setValue(data.ordering_provider_name,{emitEvent : false});
      this.form.place_of_service_id.setValue(data.place_of_service_id,{emitEvent : false});
      
      if(data.location_id && data.location_name){
        var locObj = {id : data.location_id, name : data.location_name};
        this.form.location_id.setValue(locObj,{emitEvent : false});
      }
      else if(data.location_obj){
        var locObj = {id : data.location_obj.id, name : data.location_obj.name};
        this.form.location_id.setValue(locObj,{emitEvent : false});
      }
      
      // this.form.referring_provider_name.setValue(data.referring_provider_name,{emitEvent : false});
      // this.form.referring_provider_id.setValue(data.referring_provider_id,{emitEvent : false});
      this.form.rendering_provider_name.setValue(data.rendering_provider_name,{emitEvent : false});
      this.form.rendering_provider_id.setValue(data.rendering_provider_id,{emitEvent : false});
      this.form.billing_provider_name.setValue(data.billing_provider_name,{emitEvent : false});
      this.form.billing_provider_id.setValue(data.billing_provider_id,{emitEvent : false});

      this.setDOSLimit('dos_date');
      this.setDOSLimit('dos_date_end');

      this.getProviderGroup();
    
  }


  onChangeInsuranceRelationship(responsible){
    this.selectedInsuranceID = '';
    //To Update FS List in CPT Charge List
    this.charge_procedure.getCptFeeScheduleList();
    
    this.getProviderGroup();

    // console.log('Responsible Insurance:',this.form.insurance_name.value);
    var selectedValues = this.form.insurance_name.value;
    let itemFound : boolean = false;
    for(let i in selectedValues){
      
      if(selectedValues[i].type==responsible){
        itemFound = true;
        this.selectedInsuranceID = selectedValues[i].id;
        break;
      }

    }
    if(responsible!="PA"){
      var primaryInsuranceFound : boolean = false;
      for(let index in this.insuranceRelationList){
        console.log(this.insuranceRelationList[index]);
        if(this.insuranceRelationList[index].option_id=='P'){ 
          primaryInsuranceFound = true;
          break;
        }
      }
      /*** Primary Insurance Must Exist in
           Responsible dropdown **/
      if(primaryInsuranceFound){
        this.form.responsible_party.clearValidators();
        this.form.responsible_party.setValidators([Validators.required]);
        this.form.responsible_party.setErrors({required : true});
        this.form.responsible_party.updateValueAndValidity();

      }else{
        this.form.responsible_party.setValidators([Validators.required,Validators.pattern('primary-insurance')]);
        this.form.responsible_party.setErrors({pattern : true,required:true});
        this.form.responsible_party.updateValueAndValidity();
      }

    }else{
        this.form.responsible_party.clearValidators();
        this.form.responsible_party.setValidators([Validators.required]);
        this.form.responsible_party.setErrors({required : true});
        this.form.responsible_party.updateValueAndValidity();
    }
    
  }

  selectedInsurance(result){
    let insuranceList : any = '';
    if(result && result.data){
      insuranceList = result.data;
    }
    console.log('Selected Insurance:',insuranceList);
    // console.log('Claim Insurance:',this.claimInsuranceList);
    if(insuranceList){
      if(insuranceList.length==0){
        this.form.responsible_party.setValue('');
      }else{
        /**************************************
         To patch the responsible value in edit case 
        but if that insurnce is removed then
        the value must be removed from responsible 
        dropdown too.
        *************************************/
        var patchedResInsurance : boolean = false;
        if(this.form.responsible_party.value){
          var resValue = this.form.responsible_party.value
          for(let i=0;i<insuranceList.length;i++){
            if(insuranceList[i].type==resValue){
              patchedResInsurance = true;
              break;

            }

          }
          if(patchedResInsurance==false){
            this.form.responsible_party.setValue('');
          }
        }
      }
      /*****************************************/
      let relation : Array<any> = [];
      this.insuranceRelationList = [];
      for(let index in insuranceList){
        if(relation[insuranceList[index].type]){
          continue;
        }else{
          for(let i in this.claimInsuranceList){
            if(this.claimInsuranceList[i].option_id==insuranceList[index].type){
              this.addInsurancePriorityOrder(this.claimInsuranceList[i]);
              relation[insuranceList[index].type] = this.claimInsuranceList[i];

              break;
            }
          }
        }
      }
      for(let i in relation){
        this.insuranceRelationList.push(relation[i]);

      }
      this.sortInsuranceRelationByPriorityOrder();

      // Ist relation will be selected By Default 
      if(this.insuranceRelationList.length>0){
        if(this.form.responsible_party.value==""){
          this.form.responsible_party.setValue(this.insuranceRelationList[0].option_id);
          this.onChangeInsuranceRelationship(this.insuranceRelationList[0].option_id);
        }else{
          this.onChangeInsuranceRelationship(this.form.responsible_party.value);
        }
        

      }

    }
  }

  getInsuranceTypeUtilities(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.claimInsuranceList = response.data;

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  addInsurancePriorityOrder(insurance){
    if(insurance.option_id=="PA"){
      insurance['priority_order'] = 0;
    }else if(insurance.option_id=="P"){
      insurance['priority_order'] = 1;

    }else if(insurance.option_id=="S"){
      insurance['priority_order'] = 2;

    }else if(insurance.option_id=="T"){
      insurance['priority_order'] = 3;

    }else if(insurance.option_id=="A"){
      insurance['priority_order'] = 4;

    }else if(insurance.option_id=="B"){
      insurance['priority_order'] = 5;

    }else if(insurance.option_id=="C"){
      insurance['priority_order'] = 6;

    }else if(insurance.option_id=="D"){
      insurance['priority_order'] = 7;

    }else if(insurance.option_id=="E"){
      insurance['priority_order'] = 8;

    }else if(insurance.option_id=="F"){
      insurance['priority_order'] = 9;

    }else if(insurance.option_id=="G"){
      insurance['priority_order'] = 10;

    }else if(insurance.option_id=="H"){
      insurance['priority_order'] = 11;
    }else if(insurance.option_id=="U"){
      insurance['priority_order'] = 12;
    }
  }

  sortInsuranceRelationByPriorityOrder(){
    var path = ['priority_order'];
    var order = 1;
    this.insuranceRelationList =  this.insuranceRelationList.sort((a, b) => {
      // We go for each property followed by path
      path.forEach(property => {
        a = a[property];
        b = b[property];
      })

      // Order * (-1): We change our order
      return a > b ? order : order * (- 1);
    })

  }
  getOrderingProviderResult(orderingProviderObj){
    console.log('Ordering Provider Search:',orderingProviderObj);
  }  
  popupOrderingAdded(evt){
    if(evt.data.userObj){
      if(evt.data.userObj.OrderingProvider){
        var obj = evt.data.userObj.OrderingProvider;
      }else{
        var obj = evt.data.userObj;
      }
      this.form.ordering_provider_id.setValue(obj.id);          
      this.form.ordering_provider_name.setValue(obj.name);          
    }

  }
  openEditOrderingProvider(content,name){
    let id = this.chargeForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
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
}
