import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {DomSanitizer} from '@angular/platform-browser';
import { environment } from "../../../../environments/environment";
// import { convertDate } from 'src/app/shared/common/common-lib';
import { 
  BatchesService,
  ShareDataService 
 } from '../../../shared';
import { ScrollToFirstInvalidDirective } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive';
// import { group } from '@angular/animations';

@Component({
  selector: 'app-add-referral',
  templateUrl: './add-referral.component.html',
  styleUrls: ['./add-referral.component.css']
})
export class AddReferralComponent implements OnInit,OnDestroy {
  @Input('popupSettings')popupSettings:any = {}
  @Output('popupResults')popupResults:any = new EventEmitter();
  public innerHeight: any;
  updatedPatient = null;
  referralForm:FormGroup;
  formSubmitted:boolean = false;
  valueChange:any = {};
  referral_type = 'incoming';
  pid : string;
  paramSubscription;
  associated:any = {
    diagnosis:{setCount:1,setLimit:2,itemCount:1,itemPerSet:4},
    procedures:{setCount:1,setLimit:2,itemCount:1,itemPerSet:4},
  }
  updatedLocation:any = {};
  currentUser:any = {
    name:'',
    id:null,
    user_type_id : ''
  }
  currentProvider = {
    name:'',
    id:null,
  }
  miscErrors:any = {};
  optionalParams:any = [];
  urlParamSubscription:any;
  refferringProviderSubscription:any;
  referralNoSubscription:any;
  authNoSubscription:any;
  referralId:any;
  utilities:any={};
  Patient : any = {};
  patientSubscription;
  insuranceCtrlSettings:any = {
    class : 'col-md-12',
    pid : '',
    label:'Insurance',
    current_patient :{pid:'',name:'',MRN:'',rendering_id:'',rendering_name:''}

  }
  @ViewChild(ScrollToFirstInvalidDirective) scrollToInvalid:ScrollToFirstInvalidDirective;
  multipleAssignedTo = false;
  listSettingFlag = false;
  testCheck; //To avoid expression check on init this will decide when to check provider search if 
             //provider is multiple selected or single 
  patientValueChanges : boolean = false; /** This is used to trigger the onChange evt of patient-search control **/
  constructor(
    public batcheservice:BatchesService,
    public fb:FormBuilder,
    public router: Router,
    public route: ActivatedRoute,
    public toastr: ToastrService,
    public ShareData: ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    public sanitizer: DomSanitizer 
  ) { }
  
  ngOnInit() {

    if(this.router.url.indexOf('/patient')>-1)
    {
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
  
      });
    }
    // console.log('this.popupSettings ---',this.popupSettings);
    this.checkPopupSettings();
    this.getReferralUtilities();
    this.getCurrentUser();
    this.prepareForm();
    // var arr = [];
    // arr.push(this.currentUser.name);
    // this.form.assigned_to_name.setValue(arr);
    this.detectvalueChanges();
    this.referralAuthNoChangeValidation();

    if(this.pid)
       this.getCurrentPatient();

    if(this.referralId && this.referralId !=null && this.referralId!=''){
      this.getReferralData(this.referralId);
      this.form.patient_name.disable();
      this.form.referral_type.disable();
    }else{
      this.testCheck = true;
      this.setReferredProvider(this.form.referral_type.value)
    }

    
  }
  
  getCurrentPatient(){
    
    this.patientSubscription = this.ShareData.currentPatient.subscribe(res=>{
      this.Patient = res;
      this.form.patient_name.patchValue(this.Patient["FirstName"] + ' ' + this.Patient["LastName"]);
      this.form.pid.patchValue(this.Patient["pid"]);
      this.form.patient_name.disable();
      this.currentProvider.id = this.Patient['rendering_id'] ? this.Patient['rendering_id'] : '';
      this.currentProvider.name = this.Patient['rendering_name'] ? this.Patient['rendering_name'] : '';


    },err=>{ });

  }

  setReferredProvider(referral_type){
    
    // console.log('Form Cont:',this.referralForm.contains('id'));
    if(!this.referralForm.contains('id') || this.form.id.value==''){
      if(referral_type=='incoming'){
        this.form.referring_to_id.setValue(this.currentProvider.id);
        this.form.referring_to_name.setValue(this.currentProvider.name==""?null : this.currentProvider.name);
      }else if(referral_type=='outgoing'){
        this.form.referring_by_id.setValue(this.currentProvider.id);
        this.form.referring_by_name.setValue(this.currentProvider.name==""?null : this.currentProvider.name);
  
      }
    }
  }
  setAssignedToProvider(referral_type){
    
    // console.log('Form Cont:',this.referralForm.contains('id'));
    if(!this.referralForm.contains('id') || this.form.id.value==''){
      if(referral_type=='incoming'){
        this.form.assigned_to.setValue(this.currentUser.id);
        this.form.assigned_to_name.setValue(this.currentUser.name);
      }else if(referral_type=='outgoing'){
        let arr : Array<any> = [];
        let obj = {User : {id : this.currentUser.id,name : this.currentUser.name}};
        arr.push(obj);
        this.form.assigned_to_name.setValue(arr);
        // let formVal = this.referralForm.getRawValue();
        // formVal['assigned_to_name'] = arr;
        // this.referralForm.patchValue(formVal);
      }
    }
  }
  referralAuthNoChangeValidation(){
    this.referralNoSubscription = this.form.referral_no.valueChanges.subscribe(refNo=>{
      this.updateReferralAuthNoValidation();

    });
    this.authNoSubscription = this.form.provider_auth_no.valueChanges.subscribe(authNo=>{
      this.updateReferralAuthNoValidation();
    });
  }
  updateReferralAuthNoValidation(){
    var refNo : string = this.form.referral_no.value;
    var authNo : string = this.form.provider_auth_no.value;
    refNo = refNo.trim();
    authNo = authNo.trim();
    if(refNo=="" && authNo==""){
      
      this.form.referral_no.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.referral_no.setErrors({required:true});

      this.form.provider_auth_no.setValidators([Validators.required,NoWhitespaceValidator()]);      
      this.form.provider_auth_no.setErrors({required:true});

      this.form.referral_no.updateValueAndValidity({emitEvent:false});
      this.form.provider_auth_no.updateValueAndValidity({emitEvent:false});
    }else{
      this.form.referral_no.clearValidators();
      this.form.provider_auth_no.clearValidators();

      this.form.referral_no.setValidators([Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]);
      this.form.referral_no.setErrors({pattern:true});

      this.form.provider_auth_no.setValidators([Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]);      
      this.form.provider_auth_no.setErrors({pattern:true});

      this.form.referral_no.updateValueAndValidity({emitEvent:false});
      this.form.provider_auth_no.updateValueAndValidity({emitEvent:false});
    }
    
  }
  ngOnDestroy(){
    if(this.valueChange){
      Object.keys(this.valueChange).forEach(key => {
        this.valueChange[key].unsubscribe();  
      });
    }
    if(this.urlParamSubscription){
      this.urlParamSubscription.unsubscribe();
    }
    if(this.referralNoSubscription){
      this.referralNoSubscription.unsubscribe();
    }
    if(this.authNoSubscription){
      this.authNoSubscription.unsubscribe();
    }
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
    this.unSubscribeRefferringProvider();
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
  }
  checkPopupSettings(){
    if(this.popupSettings && this.popupSettings.view == 'popup'){
      if(this.popupSettings.itemId){
        this.referralId = this.popupSettings.itemId;
      }
    }else{
      this.urlParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.referralId = p.get('id'); 
      });
    }
  }
  currentReferral = null;
  getReferralData(id){
    let queryParam = {
      id:id,
      is_pid_required : 0
    }
    this.currentReferral = null;
    this.ShareData.showHideLoader('show');
    this.batcheservice.getReferralDetails({params:queryParam}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      this.testCheck = true;

      // console.log("res: get referral details ---", res);
      let response = res['response'];
      // this.displayServiceMsg(response);
      if(response.code == 0){
        // debugger

        this.referralForm.addControl('id',new FormControl(''));
        let data = response.data[0];
        
        this.currentReferral = data;
        if(data){
          this.referral_type = data.referral_type;
          this.filesCollection.saved = data.files || [];
          this.collectAllFiles();
          data.from_date = this.ShareData.convertDate(data.from_date,true);
          data.to_date = this.ShareData.convertDate(data.to_date,true);
          if(data.patient_insurance_id!="0"){
            var insurance = {id : data.patient_insurance_id,plan_name : data.patient_insurance_name};
            data.patient_insurance_name = insurance;
          }else{
            data.patient_insurance_name = null;

          }
          if(data.is_internal=='0'){
            data.is_internal = false;
          }
          if(data['full_name']){
            data.patient_name=data.full_name;
          }
          this.form.mrn.setValue(data.mrn);
          this.form.rendering_provider_id.setValue(data.provider_id);
          this.form.rendering_provider_name.setValue(data.provider_name);
          if(data.referral_type=='outgoing'){
            this.referralForm.controls['assigned_to_name'].clearValidators();
            if(data.assigned_to_users){
              let arr = [];
              for(let i=0;i<data.assigned_to_users.length;i++){
                let obj = {'User' : data.assigned_to_users[i]}
                arr.push(obj);
              }
              data.assigned_to_name = arr
            }
          }else if(data.referral_type=='incoming'){

            for(let i=0;i<data.assigned_to_users.length;i++){
              if(data.assigned_to_users[i].user_id==data.assigned_to){
                data.assigned_to_name = data.assigned_to_users[i].name;
                break;
              }
            }
          }
          if(data.service_request_group2 && data.service_request_group2!=''){
            let serviceReqArr = [];
            serviceReqArr = data.service_request_group2.split(',');
            for(let i=0;i<serviceReqArr.length;i++){
              if(serviceReqArr[i]=='surgery'){
                data['service_request_surgery'] = true;
              }else if(serviceReqArr[i]=='diagnostic_testing'){
                data['service_request_diagnostic'] = true;

              }

            }
          }
          this.referralForm.patchValue(data);
          /** This is done to trigger the onChange evt of patient-search control **/
          this.patientValueChanges = true;
          // let newForm : FormGroup = this.fb.group({});
          // this.referralForm = Object.assign(newForm,this.referralForm);
          this.patchCodesArray(data);
          this.referralNumberChange();
          
          this.form.location.setValue(data.location_name);
          this.form.location_name.setValue(data.location_name);
          
          if(this.form.referral_type.value=='outgoing'){
            this.form.visits_allowed.clearValidators();
            this.form.visits_allowed.updateValueAndValidity();
            this.form.referral_no.disable();
            this.multipleAssignedTo = true;
          }
        
          this.setPANandReferralNumberValidation();
        }
        
      }
    });
  }
  getCurrentUser(){
    this.currentUser.id = localStorage.getItem('user_id');
    this.currentUser.name = localStorage.getItem('fname')+' '+localStorage.getItem('lname')
    this.currentUser.type = localStorage.getItem('user_type');
  }
  get form(){
    return this.referralForm.controls;
  }
  prepareForm(){
    this.referralForm = this.fb.group({
      patient_name: [null,[Validators.required]],
      reason: ['',[Validators.required,Validators.maxLength(200),NoWhitespaceValidator(),Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]],
      patient_insurance_id: [''],
      patient_insurance_name: [null],
      referring_by_id: [''],
      referring_by_name: [''],
      referring_to_id: [''],
      service_request_group1: [''],
      service_request_group2: [''],
      service_request_surgery: [''],
      service_request_diagnostic: [''],
      is_internal: [false],
      outgoing_referral_type: [''],
      device_type: [null],
      referral_provider_speciality: [''],
      referral_provider_speciality_title: [''],
      referring_to_name: [''],
      referral_type: ['incoming',[Validators.required]],
      from_date: [null,Validators.required],
      to_date: [null],
      visits_allowed: ['',[Validators.required,NoWhitespaceValidator(),Validators.pattern("^[0-9]*$")]],
      visits_used: ['0'],
      amount: [''],
      referral_no: ['',[Validators.required,NoWhitespaceValidator(),Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]],
      provider_auth_no: ['',[Validators.required,NoWhitespaceValidator(),Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]],
      practice_id: [''],
      is_active: [true],
      pid: ['',[Validators.required]],
      location_id: [''],
      location: [''],
      location_name: [''],
      assigned_to: [this.currentUser.id,[]],//Validators.required
      assigned_to_name: [this.currentUser.name,[Validators.required]], // Validators.required
      status: ['not_started'],
      urgency: ['low'],
      associated_cpt_codes: [''],
      associated_icd_codes: [''],
      procedures: this.fb.array([]),
      diagnosis: this.fb.array([]),
      comments: [''],
      clinical_notes: [''],
      referring_to_phone : [{value : '',disabled : true},[]],
      mrn : [''],
      rendering_provider_id : [''],
      rendering_provider_name : [''],
      referring_to_fax : [{value : '',disabled : true},[]],
      review : ['',[]],
      // status : ['',[]],
      is_patient_instruction_given : ['',[]],
      is_summary_of_care_sent : ['',[]],

      });

      this.optionalParams = [
        'patient_name',
        'referring_by_name',
        'referring_to_name',
        'patient_insurance_name',
        'location',
        'assigned_to_name',
        'procedures',
        'diagnosis',
      ];
      this.addRemoveAssociatedControls('diagnosis','add');
      this.addRemoveAssociatedControls('procedures','add');
      this.insuranceCtrlSettings.inputControl = this.referralForm.controls['patient_insurance_name'];
      if(this.popupSettings && this.popupSettings.view == 'popup'){
        if(this.popupSettings.params.no_type == 'referral_no'){
          this.referralForm.controls['provider_auth_no'].disable();
        }else if(this.popupSettings.params.no_type == 'provider_auth_no'){
          this.referralForm.controls['referral_no'].disable();
        }
        if(this.popupSettings.mainComponent == 'charge'){
          this.referralForm.controls['referral_type'].disable();
        }
      }
  }
  getReferralUtilities(){
    let queryParams:any = {
      cache:true
    }
    this.ShareData.showHideLoader('show');
    this.batcheservice.getReferralUrgency({params:queryParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.utilities.urgency = response.data;
      }
    });
    this.ShareData.showHideLoader('show');
    this.batcheservice.getReferralStatus({params:queryParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.utilities.status = response.data;
      }
    });
    this.ShareData.showHideLoader('show');
    this.batcheservice.getReferralMeta({params:queryParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.utilities.referral_device_type = response.data.referral_device_type;
      }
    });
  }
  displayServiceMsg(response){
    if(!this.popupSettings || this.popupSettings.view != 'popup'){
      if(response.code == 0){
        this.toastr.success(response.msg);
      }else if(response.code == 1){
        this.toastr.info(response.msg);
      }else if(response.code == -1){
        this.toastr.error(response.msg);
      }
    }
  }
  closeReferral()
  {
    if(this.pid)
       this.router.navigate(['/patient/'+this.pid+'/profile/referrals']);
    else{
       this.listSettingFlag = true;
       var data = this.ShareData.getLocalData('list-setting');
       let listSetting = data?data : {};
       listSetting['id'] = this.referralId
       this.ShareData.setLocalData('list-setting',listSetting);
       this.router.navigate(['/batch/referrals']);

    }
  }
  // ************************ provider change functions **********************
  detectvalueChanges(){
    let nameControl:any;
    let fieldNames = ['referring_to','referring_by'];
    fieldNames.forEach(name => {
      nameControl = this.referralForm.controls[name+'_name'];
      this.valueChange[name+'_change'] = nameControl.valueChanges.subscribe(change => {
        this.checkInputModel(change,name);
      });
    });
  }
  checkInputModel(change,fieldName){
    if(name != 'assigned_to'){
      fieldName +='_id';
    }
    if(!change || change == ''){
      this.referralForm.controls[fieldName].reset('');
    }else {
      let id;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.referralForm.controls[fieldName].setValue(id);
      }
    }
  }
  // ************************ associated items functions **********************
  getCount(n){
    return new Array(n);
  }
  addRemoveAssociatedItemRow(type,action,setIndex:any = ''){
    if(action == 'add'){
      this.associated[type].setCount++;
    }else{
      this.associated[type].setCount--;
    }
    this.addRemoveAssociatedControls(type,action,setIndex);
  }
  addRemoveAssociatedControls(type,action,setIndex:any = ''){
    let controlList = <FormArray>this.referralForm.controls[type];
    if(action == 'add'){
      let set:FormArray = new FormArray([]);
      for(let i = 0;i<4;i++){
        set.push(new FormControl(''));
      }
      controlList.push(set);
    }else{
      controlList.controls.splice(setIndex,1);
    }
  }
  patchCodes(data){
    let groups = [
      {name:'diagnosis',field:'associated_icd_codes'},
      {name:'procedures',field:'associated_cpt_codes'}
    ];
    let parsedValue:any,item:any,itemStack:any,groupStack:any;
    let groupCount:any,itemCount:any;
    
    groups.forEach(type => {
      parsedValue = JSON.parse(data[type.field]);
      if(parsedValue){
        groupCount = 0; itemCount = 0;
        groupStack = <FormArray>this.referralForm.controls[type.name];
        itemStack = <FormArray>groupStack.controls[0];
        Object.keys(parsedValue).forEach((val,key)=>{
          item = {id:val,name:parsedValue[val]}
          // console.log('key ---',key,'type---',type.name);
          itemStack.controls[itemCount].setValue(item);
          // console.log('itemStack item',itemStack.controls[itemCount], 'itemcount ---', itemCount);
          itemCount++;
          if(itemCount == 4){
            itemCount = 0;
            groupCount++;
            this.addRemoveAssociatedItemRow(type.name,'add');
            itemStack = <FormArray>groupStack.controls[groupCount];
          }
        });
      }
    });
  }
  patchCodesArray(data){
    let groups = [
      {name:'diagnosis',field:'associated_icd_codes'},
      {name:'procedures',field:'associated_cpt_codes'}
    ];
    let parsedValue:any,item:any,itemStack:any,groupStack:any;
    let groupCount:any,itemCount:any;    
    groups.forEach(type => {
      // console.log('type json ---',type,data[type.field]);
      // parsedValue = JSON.parse(data[type.field]);
      parsedValue = data[type.field];
      if(parsedValue){
        // console.log('parsed code data ---',type,'---',parsedValue);
        groupCount = 0; itemCount = 0;
        groupStack = <FormArray>this.referralForm.controls[type.name];
        itemStack = <FormArray>groupStack.controls[0];
        parsedValue.forEach(element => {
          if(itemCount == 4){
            itemCount = 0;
            groupCount++;
            this.addRemoveAssociatedItemRow(type.name,'add');
            itemStack = <FormArray>groupStack.controls[groupCount];
          }
          // console.log('code element ---', element)
          itemStack.controls[itemCount].setValue(element);
          // console.log('itemStack item',itemStack.controls[itemCount], 'itemcount ---', itemCount);
          itemCount++;          
        });
      }
    });
  }
  collectCodesAsObject(groupStack){
    // console.log('groupstack ---', groupStack);
    let found = false;
      let collection:any = {};
      groupStack.forEach(group => {
        // console.log('group ---', group);
        group.forEach(val => {
          // console.log('val ---', val);
          if(val && val != ''){
            collection[val.id] = val.name;
            found = true;
          }
        });
      });
      return found?JSON.stringify(collection):null;
  }
  collectCodesAsArray(groupStack,type){
    // console.log('groupstack ---', groupStack);
    let found = false;
    let collection:any = [];
    let codeObj:any;
    let codeField;
    groupStack.forEach(group => {
      // console.log('group ---', group);
      group.forEach(val => {
        codeObj = {};
        // console.log('val ---', val);
        if(val && val != '' && typeof val!='string'){
          codeObj.lexi_code = val.lexi_code || '';
          if(type == 'diagnosis'){
            if(val.icd10_code){
              codeObj.id = val.icd10_code;
              codeObj.code = val.icd10_code;
              codeObj.dx_code = val.icd10_code;
              codeObj.short_desc = val.icd10_short_description;
              codeObj.long_desc = val.icd10_long_description;
              codeObj.name = val.icd10_code+' - '+val.icd10_short_description; 
            }else{
              var descp : string = "";
              codeObj.id = val.id?val.id:val.code;
              codeObj.name = val.name;
              descp = codeObj.name;
              var descAr = descp.split('-');
              if(descAr && descAr[1]){
                descp = descAr[1];
                descp = descp.trim();


              }

              codeObj.code = val.id?val.id:val.code;
              codeObj.dx_code = val.id?val.id:val.code;
              codeObj.short_desc = descp;
              codeObj.long_desc = descp;
            }
          }else{
            var description : string = "";
            if(val.cpt_code){
              codeObj.id = val.cpt_code;
              codeObj.name = val.cpt_code+' - '+val.short_description; 
              description = val.short_description;
            }else{
              codeObj.id = val.id;
              codeObj.name = val.name;
              var descArr = val.name.split('-');
              if(descArr && descArr[1]){
                var des : string = descArr[1]
                des = des.trim();
                description = des;
              }

            }
            codeObj['CPT_CODE'] = codeObj.id;
            codeObj['CPT_DESC_SHORT'] = description;

          }
          // console.log('codeObj ---',codeObj);
          collection.push(codeObj);
          found = true;
        }
      });
    });
    // console.log('collection ---',collection);
    return found?JSON.stringify(collection):[];
  }

  ReferredToProviderSelcted($event)
  {
    if($event && $event.obj)
    {
      
      let val = $event.obj['phone'] ? $event.obj['phone'] : '';
      let fax = $event.obj['fax'] ? $event.obj['fax'] : '';
      this.form.referring_to_phone.setValue(val);
      this.form.referring_to_fax.setValue(fax);
      this.form.referral_provider_speciality.patchValue( $event.obj['specialty_id'] ? $event.obj['specialty_id'] : '');
      this.form.referral_provider_speciality_title.patchValue( $event.obj['specialty'] ? $event.obj['specialty'] : '');
    }
    else
    {
      this.form.referring_to_phone.setValue('');
      this.form.referring_to_fax.setValue('');
      this.form.referral_provider_speciality.patchValue('');
      this.form.referral_provider_speciality_title.patchValue('')
    }
  }

  // *****************************
  referralTypeChange(){
    // debugger
    this.referralForm.controls['referring_by_name'].setValue(null);
    this.referralForm.controls['referring_to_name'].setValue(null);
    this.referralForm.controls['assigned_to_name'].setValue(null);
    this.referralForm.controls['assigned_to'].setValue('');
    this.referral_type = this.form.referral_type.value;
    if(this.referral_type=='incoming'){
      
      this.referralForm.controls['assigned_to_name'].setValidators([Validators.required]);
      this.form.visits_allowed.setValidators([Validators.required,NoWhitespaceValidator(),Validators.pattern("^[0-9]*$")]);
      this.form.visits_allowed.setErrors({ required : true , pattern : true });
      this.form.visits_allowed.updateValueAndValidity();
      this.multipleAssignedTo = false;
      this.setResetOutgoingDefaults(true);
      if(!this.referralId || this.referralId==''){
        this.form.referral_no.setValue('');
        this.form.referral_no.enable();

      }
      //The below function will take decision
      //about Referring Validators
      this.referralNumberChange();
      this.setAssignedToProvider(this.referral_type);

    }else if(this.referral_type=='outgoing'){
      this.multipleAssignedTo = true;
      //The below function will take decision
      //about Referring Validators
      this.clearReferringValidators();
      // this.setAssignedToProvider(this.referral_type);

      this.referralForm.controls['assigned_to_name'].clearValidators();
      this.form.visits_allowed.clearValidators();
      this.form.visits_allowed.updateValueAndValidity();
      this.setResetOutgoingDefaults(false);

      //Random Referral Number will be retrived only in
      //Add Outgoing Referral case.
      if(!this.referralId || this.referralId==''){
        this.getRandomReferralNumber();
      }
    }
    this.setPANandReferralNumberValidation();
    this.setReferredProvider(this.referral_type);

  }
  getRandomReferralNumber(){
    var paramObj = {params : {prefix: 'REF'}};
    this.batcheservice.getReferralRandomNumber(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.form.referral_no.setValue(response.data);
        this.form.referral_no.disable();
      }else if(response.code==-1){
        this.toastr.error(response.msg);
      }
    },err=>{
      this.toastr.error(err.message);
    });
  }
  setResetOutgoingDefaults(IsReset:boolean)
  {
    if(IsReset)
    {
      this.form.outgoing_referral_type.patchValue("");
      this.form.device_type.patchValue(null);
      this.form.referral_provider_speciality_title.patchValue("");
      this.form.referral_provider_speciality.patchValue("");
      this.form.service_request_group1.patchValue("");
      this.form.service_request_group2.patchValue("");
      this.form.service_request_diagnostic.patchValue(false);
      this.form.service_request_surgery.patchValue(false);
      this.form.is_internal.patchValue(false);
      this.unSubscribeRefferringProvider();
    }
    else
    {
      this.form.outgoing_referral_type.patchValue("speciality");
      this.refferringProviderSubscription = this.form.referral_provider_speciality.valueChanges.subscribe(value=>{
        if(!value){
          this.form.referring_to_name.reset();
          this.form.referring_to_phone.setValue('');
          this.form.referring_to_fax.setValue('');
        }
      });
    }
  }
  unSubscribeRefferringProvider()
  {
    if(this.refferringProviderSubscription)
       this.refferringProviderSubscription.unsubscribe();
  }
  IsInternalReferral($event)
  {
    this.form.location_name.setValue('');
    this.form.location.setValue('');
    this.form.location_id.setValue('');
  }
  setPANandReferralNumberValidation()
  {
      if(this.referral_type == 'incoming')
      {
        this.form.referral_no.setValidators([Validators.required,NoWhitespaceValidator(),Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]);
        this.form.referral_no.setErrors({ required : true , pattern : true });
        this.form.referral_no.updateValueAndValidity();

        this.form.provider_auth_no.setValidators([Validators.required,NoWhitespaceValidator(),Validators.pattern("^[a-zA-Z0-9\\-\\s]+$")]);
        this.form.provider_auth_no.setErrors({ required : true , pattern : true });
        this.form.provider_auth_no.updateValueAndValidity();
      }
      else
      {
        this.form.referral_no.clearValidators();
        this.form.referral_no.updateValueAndValidity({emitEvent:false});
    
        this.form.provider_auth_no.clearValidators();
        this.form.provider_auth_no.updateValueAndValidity({emitEvent:false});

      }
  }

  referralNumberChange(){
    let val = this.referralForm.controls['referral_no'].value;
    let referralType = this.form.referral_type.value;
    
    if(val && val != ''){
      if(referralType=='incoming'){
        this.setReferringValidators();
      }else if(referralType=='outgoing'){
        this.clearReferringValidators();
      }
      
    }else{
      this.clearReferringValidators();
    }
  }
  setReferringValidators(){
    this.referralForm.controls['referring_by_name'].setValidators(Validators.required);
    this.referralForm.controls['referring_by_name'].setErrors({required : true});
    this.referralForm.controls['referring_by_name'].updateValueAndValidity();

    this.referralForm.controls['referring_to_name'].setValidators(Validators.required);
    this.referralForm.controls['referring_to_name'].setErrors({required : true});
    this.referralForm.controls['referring_to_name'].updateValueAndValidity();
  }
  clearReferringValidators(){
    this.referralForm.controls['referring_to_name'].clearValidators();
    this.referralForm.controls['referring_by_name'].clearValidators();

    this.referralForm.controls['referring_to_name'].updateValueAndValidity();
    this.referralForm.controls['referring_by_name'].updateValueAndValidity();
  }

  // ************** selected events *****************
  selectedProvider(event){
    // console.log('event selected provider ----', event);
    if(event.field == 'assigned_to_name'){
      if(this.form.referral_type.value=='incoming'){
        this.referralForm.controls['assigned_to'].setValue(event.id);
      }
    }
  }
  selectedPatient(event){
    // console.log(this.form);
    // console.log("patient select event ---",event);
    // if(event.referring_by_id && this.referralForm.controls['referring_by_id'].value == ''){
    //   this.referralForm.controls['referring_by_id'].setValue(event.referring_by_id);
    //   this.referralForm.controls['referring_by_name'].setValue(event.referring_by_name);
    // }
    // if(event.referring_to_id && this.referralForm.controls['referring_to_id'].value == ''){
    //   this.referralForm.controls['referring_to_id'].setValue(event.referring_to_id);
    //   this.referralForm.controls['referring_to_name'].setValue(event.referring_to_name);
    // }
    
    if(event && event!=''){
      this.insuranceCtrlSettings.pid = event.pid?event.pid:'';
      this.insuranceCtrlSettings.current_patient.pid = event.pid?event.pid:'';
      this.insuranceCtrlSettings.current_patient.name = event.name?event.name:'';
      this.insuranceCtrlSettings.current_patient.MRN = event.mrn?event.mrn : this.form.mrn.value?this.form.mrn.value : '';
      this.insuranceCtrlSettings.current_patient.rendering_id = event.provider_id?event.provider_id: this.form.rendering_provider_id.value?this.form.rendering_provider_id.value : '';
      this.insuranceCtrlSettings.current_patient.rendering_name = event.provider_name?event.provider_name: this.form.rendering_provider_name.value?this.form.rendering_provider_name.value : '';

      this.currentProvider.id = event.provider_id?event.provider_id : (this.Patient['rendering_id'] ?this.Patient['rendering_id'] : '');
      this.currentProvider.name = event.provider_name?event.provider_name : (this.Patient['rendering_name'] ?this.Patient['rendering_name'] : '');

    }else{
      this.insuranceCtrlSettings.pid = '';
      this.insuranceCtrlSettings.current_patient.pid = '';
      this.insuranceCtrlSettings.current_patient.name = '';
      this.insuranceCtrlSettings.current_patient.MRN = '';
      this.insuranceCtrlSettings.current_patient.rendering_id = '';
      this.insuranceCtrlSettings.current_patient.rendering_name = '';

      this.currentProvider.id = '';
      this.currentProvider.name = '';
    }
    // this.insuranceCtrlSettings.pid = event.pid;
    this.setReferredProvider(this.form.referral_type.value)

    this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
  }
  getInsuranceResult(event){
    // console.log('insurance select event ---',event);
    if(event && event['data'] && event['data'].id){
      this.referralForm.controls['patient_insurance_id'].setValue(event['data'].id);
    }else if (!event || event == '' || (event && !event['data'])){
      this.referralForm.controls['patient_insurance_id'].setValue('');
    }
  }
  // **************
  checkVisits(e){
    // console.log('e ---',e.target.value);
    let visits_allowed = parseInt(this.referralForm.controls['visits_allowed'].value);
    let visits_used = parseInt(this.referralForm.controls['visits_used'].value);
    if(visits_allowed < visits_used){
      this.miscErrors.visits = true;
    }else{
      this.miscErrors.visits = false;
    }
  }
  checkInvalid(){
    let control:any;
    Object.keys(this.referralForm.controls).forEach((val)=>{

      control = this.referralForm.controls[val];
        // console.log("val ---",val,control.status);

      if(control.status == 'INVALID'){
        // console.log("val ---",val,control.status);
      }
    });
  }


  //  file upload **********************************************************
  filesCollection:any = {
    all:[],
    temp:[],
    selected:'',
    attached:[],
    saved:[]
  };
  urlParams:any = {
    token:localStorage.getItem('access_token'),
    tzOffset:String(new Date().getTimezoneOffset()),
    practice_id:localStorage.getItem('current_practice_id'),
    actor_id:localStorage.getItem('user_id'),
    baseUrl : this.ShareData.getOrganizationBaseURL()
  }
  viewFileSettings:any = {};
  modalRef; 
  btnQuickLinksStatus : boolean = true;
closeUploadModal(cancel:boolean = false){
  if(cancel){
    this.filesCollection.selected = '';
    this.filesCollection.temp = [];
  }else{
    this.filesCollection.attached = this.filesCollection.attached.concat(this.filesCollection.temp);
    this.collectAllFiles();
  }
  this.modalRef.close(); 
  // console.log('collection this.filesCollection ************************', this.filesCollection.attached);
}
openPatientPopup(popupRef){
  this.popupSettings.patient = this.referralForm.get('pid').value;
  this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
  this.popupSettings.modal.result.then(popupRes=>{
  });
}

openAttachDocumentModal(popupRef){
  this.filesCollection.selected = '';
  this.filesCollection.currentDate = new Date();
  this.filesCollection.temp = [];
  this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
}
collectNewFiles(event){
  let files = event.target.files;

  for (var i = 0; i < files.length; i++) { 
    this.filesCollection.temp.push(files[i]);
    if(this.filesCollection.selected != ''){
      this.filesCollection.selected += ',';
    }
  
  
    this.filesCollection.selected += files[i].name;
    ;
  }

  if(this.filesCollection){
    if(this.filesCollection.temp){
      if(this.filesCollection.temp.length > 1){
        this.filesCollection.selected = this.filesCollection.temp.length + ' Files Selected'

      }
      

    }

  }
  // console.log(this.filesCollection)

}
collectAllFiles(){
  this.filesCollection.all = [];
  this.filesCollection.all = this.filesCollection.attached.concat(this.filesCollection.saved);
}
resetFillesCollection(){
  this.filesCollection.attached = [];
  this.filesCollection.temp = [];
  this.filesCollection.saved = [];
  this.filesCollection.all = [];
}
fileViewerModal:any;
removeFile(file){
  // debugger;
  if(file.uuid){
    let queryParams:any = {
      uuid:file.uuid,
    };
    this.ShareData.showHideLoader('show');
    // console.log(this.filesCollection);
    // debugger;
    // {params:queryParams}
    this.batcheservice.removeReferralDocument(queryParams).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.toastr.success(response.msg);
        let allIndex = this.filesCollection.all.findIndex(e=>e.uuid == file.uuid);
        let savedIndex = this.filesCollection.saved.findIndex(e=>e.uuid == file.uuid);
        this.filesCollection.all.splice(allIndex,1);
        this.filesCollection.saved.splice(savedIndex,1);
        this.collectAllFiles();

      }else if(response.code==1){
        this.toastr.info(response.msg);

      }else if(response.code==-1){
        this.toastr.error(response.msg);

      }
      // console.log('res: remove file ---', res);
    },err=>{
      this.ShareData.showHideLoader('hide');
      this.toastr.error(err.message);
    });
  }else{
    let index = this.filesCollection.attached.findIndex(e=>e.name == file.name);
    this.filesCollection.attached.splice(index,1);
    this.collectAllFiles();
  }
}
viewFile(file,modal){
  // console.log('view file ---',file);
  this.viewFileSettings.url = '';
  let ext = file.title?file.title.split('.').pop():file.name.split('.').pop();
  this.viewFileSettings.isImage = this.checkImage(ext);
  if(file.uuid){
    let rawUrl = '';
    rawUrl += this.urlParams.baseUrl + 'documents/view.json?id=' + file.id + '&token=' +this.urlParams.token + '&tz=' + this.urlParams.tzOffset;
    // if(!this.viewFileSettings.isImage && ext != 'pdf'){
    //   rawUrl = 'http://docs.google.com/gview?url='+rawUrl+'&embedded=true';
    // }
    // console.log('file url ---',rawUrl);
    // this.viewFileSettings.url = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
    this.viewFileSettings.url = rawUrl;
  }else{
    var fr = new FileReader();
    let me = this;
    fr.onload = function(e) {
      me.viewFileSettings.url = fr.result;
    }
    fr.readAsDataURL(file);
  }
  // console.log('settings ---',this.viewFileSettings);
  if(this.viewFileSettings.isImage || ext == 'pdf'){
    this.fileViewerModal = this.modalService.open(modal,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.innerHeight = window.innerHeight - 230;
 
    //console.log(windowsheight); 



  }else{
    window.open(this.viewFileSettings.url);
  }
}
onResize(event) {
  this.innerHeight = event.target.innerHeight-230; 
}
checkImage(ext){
  let docs = ['pdf','doc','docx','xls','txt','html','ppt'];
  if(docs.indexOf(ext) > -1){
    return false;
  }else{
    return true;
  }
}

  //  save **********************************************************
  beforeSaveReferral(obj){
    // if(obj['referring_to_id']==''){
    //   delete obj['referring_to_id'];
    // }
    if(obj['is_internal']==true){
      obj['is_internal'] = 1;
    }else if(obj['is_internal']==false){
      obj['is_internal'] = 0;
    }
    if(obj['service_request_surgery'] && obj['service_request_diagnostic'])
    {
      obj['service_request_group2'] = "surgery,diagnostic_testing";
    }
    else{
      if(obj['service_request_surgery'])
         obj['service_request_group2'] = "surgery";
      if(obj['service_request_diagnostic'])
         obj['service_request_group2'] = "diagnostic_testing";
    }
    if(obj['location'] && obj['location'].name){
      obj['location_name']=obj['location'].name;
    }
  }
  saveReferral(){
    // this.checkInvalid();
    // console.log("form on submit -----------------",this.referralForm);
    this.formSubmitted = true;
    if(this.referralForm.status == 'VALID'){
      let data = this.referralForm.getRawValue();
      this.beforeSaveReferral(data);
      data.associated_cpt_codes = this.collectCodesAsArray(data.procedures,'procedures');
      data.associated_icd_codes = this.collectCodesAsArray(data.diagnosis,'diagnosis');
      if(data.referral_type=='outgoing'){
        if(typeof data.assigned_to_name=="object"){
          var assigned_users = [];
          if(data.assigned_to_name){
            for(let i=0;i<data.assigned_to_name.length;i++){
              if(data.assigned_to_name[i].User){
                let id = data.assigned_to_name[i].User.user_id?data.assigned_to_name[i].User.user_id : data.assigned_to_name[i].User.id
                assigned_users.push(id);
              }
            }
          }
         
          data['assigned_to'] = assigned_users.toString();
        }
      }else{
        
      }
      
      data.from_date = this.ShareData.convertDate(data.from_date);
      data.to_date = this.ShareData.convertDate(data.to_date);
      this.optionalParams.forEach(element => {
        delete data[element];
      });
      let postData:FormData = new FormData();
      for(var key in data){
        postData.append(key,data[key]);
      }
      this.filesCollection.attached.forEach((f,k) => {
        postData.append('files[]',f);
      });
      // console.log("save data ---", data, 'form-data ---',postData);
      this.ShareData.showHideLoader('show');
      this.batcheservice.save_referrals(postData).subscribe(res => {
        this.ShareData.showHideLoader('hide');
        // console.log("response: save referral ---",res);
        let response = res['response'];
        this.displayServiceMsg(response);
        this.formSubmitted = false;
        
        if(response.code == 0){
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            // console.log(this.referralForm.getRawValue());
            if(response.data){
              if(this.referralForm.getRawValue()['referring_by_name'] && this.referralForm.getRawValue()['referring_by_name'].name){
                response.data['referring_by_name'] = this.referralForm.getRawValue()['referring_by_name'].name;
              }else{
                response.data['referring_by_name'] = this.referralForm.getRawValue()['referring_by_name'];
              }
            }
            this.popupResults.emit(response);
          }else{
            let id = response.data.id;
            this.referralId = id;
            // this.form.id.setValue(id);
            if(!this.referralForm.contains('id')){
              this.referralForm.addControl('id',new FormControl(id));
              this.form.patient_name.disable();
              this.form.referral_type.disable();
            }
            this.resetFillesCollection();
            this.filesCollection.saved = response.data.files || [];
            this.collectAllFiles();
          }
        }
      });
    }else{
      console.log(this.referralForm);
      // console.log(this.referralForm.value);
    }
  }
  patientAdded(event){
    // console.log('Patient Added:;:',event);
    this.popupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname}

    }
  
  }
  
  printReferral(popupRef){
    if(this.referralForm.contains('id') && this.form.id.value!=''){

      var paramsObj = {params : {
        width : 600,
        id : this.form.id.value
      }}
      this.ShareData.showHideLoader('show');
      this.batcheservice.printReferral(paramsObj).subscribe(res=>{
        var response = res['response'];
        this.ShareData.showHideLoader('hide');
  
        if(response.code==0){
          this.viewFileSettings.isImage = false;
          let rawUrl = '';
          rawUrl += this.urlParams.baseUrl + 'utilities/get_attachment.json?attachment=' + response.data + '&token=' +this.urlParams.token + '&tz=' + this.urlParams.tzOffset;
          this.viewFileSettings.url = rawUrl;
          this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
          this.innerHeight = window.innerHeight - 230;

        }else if(response.code==-1){
          this.toastr.error(response.msg);
        }
      },err=>{
        this.toastr.error(err.message);
        this.ShareData.showHideLoader('hide');
  
  
      });
    }


  }
  saveFollowup(){
    this.scrollToInvalid.onSubmit();
    this.saveReferral();
  }
  getToday(){
    return this.ShareData.getToday();
  }
}
