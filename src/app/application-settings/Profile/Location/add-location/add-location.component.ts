import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { SettingService, ShareDataService, CommonService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbTypeahead, NgbModal, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import {Subject, Subscription } from 'rxjs';
import { NoWhitespaceValidator, npiValidator } from 'src/app/shared/components/validators/custom-validator';
import { Location } from 'src/app/shared/models/Location/Location';
import { alphaNumericSpaceMask, alphaNumericWithHiphenMask, alphaNumericWithUnderscoreHiphenMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
@Component({
  selector: 'app-add-location',
  templateUrl: './add-location.component.html',
  styleUrls: ['./add-location.component.css']
})
export class AddLocationComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  locationID;
  stateList = [];
  serviceTypeOriginalList = [];
  serviceTypeFilteredList = [];
  addressPatterns = alphaNumericSpaceMask();
  alphaNumericWithHyphen = alphaNumericWithHiphenMask();
  @ViewChild('routeLookup') routeLookup: NgbTypeahead;
  routeLookupFocus$ = new Subject<string>();
  routeLookupClick$ = new Subject<string>();
  showZipLoader:boolean = false;
  
  @Input('popupSettings') popupSettings:any = null;
  providerPopupSettings : any = {view : 'popup'};
  @Input('InputFields') InputFields = [];
  editFormState : boolean = false;
  view:string = 'template';
  @Output() locationAdded = new EventEmitter<any>();

  listSettingFlag = false;
  @ViewChild('pharmacyConfirmationPopup') pharmacyConfirmationPopup;
  isInstitutionalEnableSubscription:Subscription = null;
  isInstitutional : boolean = null;
  invoice_CodePatterns=alphaNumericSpaceMask();
  current_practice_id = "";
  posValSubscription;
  locationGroupValSubscription;
  locationGroupOriginalList = [];
  locationGroupFilteredList = [];
  locationSubGroupValSubscription;
  locationSubGroupOriginalList = [];
  locationSubGroupFilteredList = [];
  spTitle:string;
  NPIClaimValidators = [];
  user_id = localStorage.getItem("user_id");
  cptNdcList : Array<any> = [];
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private commonService : CommonService,
    private modalService : NgbModal,
    private claimScrubberService : ClaimScrubberService,
    private dateParser : NgbDateParserFormatter 
  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    var arr : Array<any> = [];
    this.cptNdcList[0] = arr;
    this.detectProviderChanges();
    this.getStateList();
    this.subscribePOSValue();
    this.subscribeLocationGroupValue();
    this.subscribeLocationSubGroupValue();
    this.getPlaceOfServiceUtilities();
    this.getLocationGroupUtilities();
    this.getLocationSubGroupUtilities();
    this.getLocationRegionsList();
    // this.getRoutesListing();
     var locationObj = new Location();
     this.locationForm.patchValue(locationObj);
    

    if(this.popupSettings){
      this.locationID = this.popupSettings.location;
      this.view = 'popup';
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
     
        this.locationID = p.get('id') 
        if(this.locationID && this.locationID!=null && this.locationID!=''){
          this.editFormState = true;
        }else{
          this.editFormState = false;

        }
      })

    }


    if(this.locationID && this.locationID!=null && this.locationID!='' && this.locationID!='0'){
      this.getLocationData(this.locationID);
    }
    this.subscribeInstitutionalPracticeStatus();
  }
  
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.billingProviderSubscription){
      this.billingProviderSubscription.unsubscribe();
    }
    if(this.paytoProviderSubscription){
      this.paytoProviderSubscription.unsubscribe();
    }
    if(this.orderingProviderSubscription){
      this.orderingProviderSubscription.unsubscribe();
    }
    if(this.isInstitutionalEnableSubscription){
      this.isInstitutionalEnableSubscription.unsubscribe();
    }
    if(this.posValSubscription){
      this.posValSubscription.unsubscribe();
    }
    if(this.locationGroupValSubscription){
      this.locationGroupValSubscription.unsubscribe();
    }
    if(this.locationSubGroupValSubscription){
      this.locationSubGroupValSubscription.unsubscribe();
    }
  }
  locationForm = this.fb.group({
    id : ['' , []],
    name : ['' , [Validators.required,NoWhitespaceValidator()]],
    website : ['' , []],
    address1 : ['' , [Validators.required,NoWhitespaceValidator()]],
    address2 : ['' , []],
    city : ['' , [Validators.required,NoWhitespaceValidator()]],
    state : ['' , [Validators.required,NoWhitespaceValidator()]],
    zip  : ['' ,[Validators.required,NoWhitespaceValidator()]],
    npi : ['' , [npiValidator]],
    location_number : ['' , []],
    clia : ['' , []],
    pos_code : ['' , [Validators.required,NoWhitespaceValidator()]],
    contact_person : ['' , []],
    email : ['' , []],
    phone : ['' , []],
    fax : ['' , []],
    practice_id : ['' , []],
    active : ['' , []],
    is_default_billing_provider : ['',[]],
    default_billing_provider_id : ['',[]],
    default_billing_provider_name : ['',[]],
    omni_payment_mode : ['',[]],
    omni_web_token_sandbox : [{value:'',disabled:true},[]],
    omni_api_key_sandbox : [{value:'',disabled:true},[]],
    omni_web_token_live : [{value:'',disabled:true},[]],
    omni_api_key_live : [{value:'',disabled:true},[]],
    pharmacy_name : [null,[]],
    pharmacy_id : ['',[]],
    set_all_patients_pharmacy : [false,[]],
    user_confirmed : [false,[]],
    is_default_payto_provider : ['',[]],
    default_payto_provider_id : ['',[]],
    default_payto_provider_name : ['',[]],
    is_default_ordering_provider : ['',[]],
    default_ordering_provider_id : ['',[]],
    default_ordering_provider_name : ['',[]],
    medicare_id : ['',[]],
    medicaid_id : ['',[]],
    
    // bill_type: [null,[Validators.required]]
    invoice_code : ['',[]],
    effective_start_date : [null,[]],
    effective_end_date : [null,[]],
    location_group_id : [null,[]],
    location_sub_group_id  : [null,[]],
    speciality_id : [null,[]],
    auto_send_notes_flag : [false,[]],
    auto_send_notes_method : [null,[]],
    location_sub_departments : [null,[]],
    region_id : [null,[]],
    comments : ["",[]],
    send_appointment_reminder : [false,[]],
    show_in_patient_portal : [false,[]],
    auto_send_meds_flag : [false,[]],
    auto_send_meds_method : [null,[]],
    org_name : ["",[]]
  })
  get form(){
    return this.locationForm.controls;
  }
  beforeSaveLocation(obj){
    if(obj.active==true){
      obj.active = "true"
    }else if(obj.active==false){
      obj.active = "false"

    }
    if(obj.is_default_billing_provider){
      obj.is_default_billing_provider = 1;
    }else{
      obj.is_default_billing_provider = 0;
    }
    if(obj.is_default_payto_provider){
      obj.is_default_payto_provider = 1;
    }else{
      obj.is_default_payto_provider = 0;
    }
    if(obj.is_default_ordering_provider){
      obj.is_default_ordering_provider = 1;
    }else{
      obj.is_default_ordering_provider = 0;
    }
    obj['location_sub_departments'] = obj['location_sub_departments']?obj['location_sub_departments'].join(','):'';
    obj['effective_start_date'] = this.shareData.convertDate(obj['effective_start_date']);
    obj['effective_end_date'] = this.shareData.convertDate(obj['effective_end_date']);

  }
  saveForm(){
    this.formSubmitted = true;
    console.log(this.locationForm.getRawValue());
    console.log(this.locationForm)
    if(this.locationForm.valid){
      var locationObj = Object.assign({},this.locationForm.value);
      this.saveLocation();

      // if(locationObj['set_all_patients_pharmacy']){
      //   this.modalService.open(this.pharmacyConfirmationPopup,{}).result.then(res=>{
      //     if(res=='yes'){
      //       this.form.user_confirmed.setValue(1);
      //     }else if(res=='no'){
      //       this.form.user_confirmed.setValue(0);
      //     }
      //   });
      // }else{
      //   this.saveLocation();
      // }
    }
  }
  saveLocation(){
      var locationObj = Object.assign({},this.locationForm.getRawValue());
      this.beforeSaveLocation(locationObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveLocation(locationObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){

          //To refresh the location list in Navbar
          this.shareData.setLocationStatus(true);
          this.shareData.resetServiceCache(api_params.LOCATION_LISTING_URL,true);
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          if(this.view=='popup'){
            response.data["InputFields"] = this.InputFields;
            this.locationAdded.emit(response.data);
            this.popupSettings.modal.close();
          }else if(this.view=='template'){
            this.closeLocation();
          }
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    console.log('Location Form:',this.locationForm.value);
  }
  closeLocation(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.locationID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/profile/locations']);
  }
  getLocationData(id){
    var paramObj = {
      params : {
        id : id,
        //response : 'detailed'
      }
    }
    this.shareData.showHideLoader('show');
    this.NPIClaimValidators = [];
    this.settingService.getLocationByID(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        
        if(response.data){
           var data = response.data['Location'];
           var locObj = new Location();
           this.locationForm.patchValue(locObj);
           locObj = new Location(
             data.id,
             data.name,
             data.website,
             data.address1,
             data.address2,
             data.city,
             data.state,
             data.zip,
             data.npi,
             data.location_number,
             data.clia,
             data.pos_code,
             data.contact_person,
             data.email,
             data.phone,
             data.fax,
             data.practice_id,
             data.active,
             data.is_default_billing_provider,
             data.default_billing_provider_id,
             data.default_billing_provider_name,
             data.omni_payment_mode,
             data.omni_web_token_sandbox,
             data.omni_api_key_sandbox,
             data.omni_web_token_live,
             data.omni_api_key_live,
             data.pharmacy,
             data.pharmacy_id,
             data.set_all_patients_pharmacy,
             false,
             data.is_default_payto_provider,
             data.default_payto_provider_id,
             data.default_payto_provider_name,
             data.is_default_ordering_provider,
             data.default_ordering_provider_id,
             data.default_ordering_provider_name,
             data.bill_type,
             data.medicaid_id,
             data.medicare_id,
             data.invoice_code,
             data.effective_end_date,
             data.effective_start_date,
             data.location_group_id,
             data.location_sub_group_id,
             data.speciality_id,
             data.auto_send_notes_flag,
             data.auto_send_notes_method,
             data.location_sub_departments,
             data.region_id,
             data.comments,
             data.send_appointment_reminder,
             data.show_in_patient_portal,
             data.auto_send_meds_flag,
             data.auto_send_meds_method,
             data.org_name
           );

            if(!locObj.default_billing_provider_name){
              locObj.default_billing_provider_name = null;
            }
            if(!locObj.default_payto_provider_name){
              locObj.default_payto_provider_name = null;
            }
            if(!locObj.default_ordering_provider_name){
              locObj.default_ordering_provider_name = null;
            }
            if(data['pharmacy_id']){
              if(data['pharmacy'].length>0 && data['pharmacy_id']==data['pharmacy'][0]['id']){
                locObj.pharmacy_name = data['pharmacy'][0]['name'];
              }
            }
           this.spTitle = data.speciality_title;
           if (data.location_sub_departments) {
             // Convert the comma-separated string to an array
             const subDepartments = data.location_sub_departments.split(',');
             locObj['location_sub_departments']=subDepartments;
       
             // Populate the cptNdcList with the selected values (if needed)
             this.cptNdcList[0] = subDepartments.map((code) => ({ ndc_code: code }));
           }
           this.locationForm.patchValue(locObj);
          if(locObj.effective_end_date == "0000-00-00"){
            locObj.effective_end_date = null;
           }
           if(locObj.effective_start_date == "0000-00-00"){
            locObj.effective_start_date = null;
          }
          
          this.form.effective_end_date.patchValue(this.dateParser.parse(locObj.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(locObj.effective_start_date));
        
           this.onChangeGroupProvider({target:{checked:locObj.is_default_billing_provider}},'default_billing_provider_name');
           this.onChangeGroupProvider({target:{checked:locObj.is_default_payto_provider}},'default_payto_provider_name');
           this.onChangeGroupProvider({target:{checked:locObj.is_default_ordering_provider}},'default_ordering_provider_name');
           this.onChangeAutoSendNotes();
           this.checkSendMethodValidation();
           this.onChangeAutoSendMeds();
           if(locObj.org_name){
            this.form.org_name.disable();
           }

        }
      
        this.shareData.showHideLoader('hide');

        this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
        if(this.form.npi.validator){
          this.NPIClaimValidators.push(this.form.npi.validator);
        }
        this.validateNPIForPOS();
        if(!this.allowedPracticeAndUser()){
          this.locationForm.disable();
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
 
  getStateList(){
    var paramObj = {params : {cache: true}}
    this.commonService.getStateList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.stateList = response.data;
        }
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  getPlaceOfServiceUtilities(){
    let selfObj = this;
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getPosCodeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.serviceTypeOriginalList = response.data;
        this.serviceTypeFilteredList = [...this.serviceTypeOriginalList];
        //do this to filter Place Of Service Lookup data on first load
        selfObj.form.pos_code.setValue(selfObj.form.pos_code.value);
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  onChangeGroupProvider(evt,ctrlName){
    if(evt && evt.target.checked){
      this.locationForm.get(ctrlName).setValidators([Validators.required]);
      this.locationForm.get(ctrlName).setErrors({required: true});
      this.locationForm.get(ctrlName).updateValueAndValidity();
    }else{
      this.locationForm.get(ctrlName).clearValidators();
      this.locationForm.get(ctrlName).updateValueAndValidity();
    }
  }
  /*****************************Billing Provider Control Functionality*****************************/
  billingProviderSubscription : Subscription;
  paytoProviderSubscription : Subscription;
  orderingProviderSubscription : Subscription;
  detectProviderChanges(){
        
    this.billingProviderSubscription = this.locationForm.get('default_billing_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_billing_provider_id');
    });
    this.paytoProviderSubscription = this.locationForm.get('default_payto_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_payto_provider_id');
    });
    this.orderingProviderSubscription = this.locationForm.get('default_ordering_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_ordering_provider_id');
    });
    
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.locationForm.controls[type].reset('');
    }else {
      let id;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.locationForm.controls[type].setValue(id);
      }
    }
  }
  openEditProvider(content,ctrlID,name,type,formGroup=''){
    let id = formGroup['controls'][ctrlID].value;
    this.providerPopupSettings['type'] = type; 
    this.providerPopupSettings.user = id; 
    this.providerPopupSettings.input = ctrlID;
    this.providerPopupSettings.name = name;
    this.providerPopupSettings.form = formGroup;
    this.providerPopupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  orderProviderPopupSettings = {
    user : '',
    input : '',
    modalAdd : null,
    view:'popup'
  }
  openEditOrderingProviderPopupSettings(content,name){
    let id = this.locationForm.controls[name].value;
    this.orderProviderPopupSettings.user = id; 
    this.orderProviderPopupSettings.input = name;
    this.orderProviderPopupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  popupUserAdded(event){
   
    if(event.data.input){
      let input = event.data.input;
      var ctrlName =  event.data.name //Either Blling or Rendering
      event.data.form.controls[input].setValue(event.data.userObj.id);
      event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
    }
  }
  popupOrderingAdded(evt){
    // console.log('event:',evt);
 
    if(evt.data.userObj){
      if(evt.data.userObj.OrderingProvider){
        var obj = evt.data.userObj.OrderingProvider;
      }else{
        var obj = evt.data.userObj;
      }
      this.form.default_ordering_provider_id.setValue(obj.id);          
      this.form.default_ordering_provider_name.setValue(obj.name);          
    }

  }
  /**************************************************************************************************** */

  selectedPharmacy(evt){
    if(evt && evt.pharmacy_id){
      this.form.set_all_patients_pharmacy.setValue(true);
      this.form.pharmacy_name.setValue(evt);
      this.form.pharmacy_id.setValue(evt.pharmacy_id);
    }else{
      this.form.set_all_patients_pharmacy.setValue(false);
    }
  }
  subscribeInstitutionalPracticeStatus(){
    this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
      this.isInstitutional = institutionalStatus;
      if(this.isInstitutional) {
        this.locationForm.addControl('bill_type',new FormControl(null,[Validators.required]));
      }
    });
  }
  subscribePOSValue(){
    this.posValSubscription = this.form.pos_code.valueChanges.subscribe(
      value => {
        this.serviceTypeFilteredList = this.serviceTypeOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
        this.validateNPIForPOS();
        
      }
    );
  }
  getLocationGroupUtilities(){
    let selfObj = this;
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getLocationGroupUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationGroupOriginalList = response.data;
        this.locationGroupFilteredList = [...this.locationGroupOriginalList];
        //do this to filter Location Group Lookup data on first load
        selfObj.form.location_group_id.setValue(selfObj.form.location_group_id.value);
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getLocationSubGroupUtilities(){
    let selfObj = this;
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getLocationSubGroupUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationSubGroupOriginalList = response.data;
        this.locationSubGroupFilteredList = [...this.locationSubGroupOriginalList];
        //do this to filter Location Sub Group Lookup data on first load
        selfObj.form.location_sub_group_id.setValue(selfObj.form.location_sub_group_id.value);
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  subscribeLocationGroupValue(){
    this.locationGroupValSubscription = this.form.location_group_id.valueChanges.subscribe(
      value => {
        this.locationGroupFilteredList = this.locationGroupOriginalList.filter(
          obj => (obj.active == '1' || obj.active == true) || ((obj.active == '0' || obj.active == false) && obj.option_id == value)
        );
      }
    );
  }
  subscribeLocationSubGroupValue(){
    this.locationSubGroupValSubscription = this.form.location_sub_group_id.valueChanges.subscribe(
      value => {
        this.locationSubGroupFilteredList = this.locationSubGroupOriginalList.filter(
          obj => (obj.active == '1' || obj.active == true) || ((obj.active == '0' || obj.active == false) && obj.option_id == value)
        );
      }
    );
  }
  validateNPIForPOS(){
    let curr_pos = this.form.pos_code.value;
    let posObj = this.serviceTypeFilteredList.filter(p=>p.id == curr_pos)[0];
    if(this.current_practice_id == '117'){
      if(posObj && (posObj['option_id'] == "12" || posObj['option_id'] == "13")){
        this.locationForm.get('npi').setValidators([npiValidator]);
      }else{
        this.locationForm.get('npi').setValidators(this.NPIClaimValidators);
      }
    }else{
      this.locationForm.get('npi').setValidators([npiValidator]);
    }
    this.locationForm.get('npi').updateValueAndValidity();
  }
  onChangeAutoSendNotes(){
    let autoSendNotesVal = this.locationForm.get('auto_send_notes_flag').value;
    if(autoSendNotesVal){
      this.locationForm.get('auto_send_notes_method').setValidators([Validators.required]);
    }else{
      this.locationForm.get('auto_send_notes_method').reset("");
      this.locationForm.get('auto_send_notes_method').clearValidators();
    }
    this.locationForm.get('auto_send_notes_method').updateValueAndValidity();
    this.checkSendMethodValidation();

  }
  checkSendMethodValidation(){
    let sendMethodVal = this.locationForm.get('auto_send_notes_method').value;
    if(sendMethodVal && sendMethodVal.toLowerCase() == 'email'){
      this.form.email.setValidators([Validators.required]);
      this.form.fax.clearValidators();
    }else if(sendMethodVal && sendMethodVal.toLowerCase() == 'efax'){
      this.form.fax.setValidators([Validators.required]);
      this.form.email.clearValidators();
    }else if(sendMethodVal && sendMethodVal.toLowerCase() == 'both'){
      this.form.email.setValidators([Validators.required]);
      this.form.fax.setValidators([Validators.required]);
    }else{
      this.form.fax.clearValidators();
      this.form.email.clearValidators();
    }
    this.form.email.updateValueAndValidity();
    this.form.fax.updateValueAndValidity();
  }
  allowedPracticeAndUser(): boolean {
    const allowedUsers = ['99092', '1947', '4559'];
    return this.current_practice_id !== '165' || (this.current_practice_id === '165' && allowedUsers.includes(this.user_id));
  }
  addValidateTag(name: string) {
    return new Promise((resolve) => {
      // Allow any string without restrictions; return as a valid NDC code.
      resolve({ ndc_code: name });
    });
  }
  
  onTagAdded(newTag: string) {
    console.log('New tag added:', newTag);
    // Add the new tag to the list of items.
   // Ensure the first element of cptNdcList is initialized
   if (!this.cptNdcList[0]) {
    this.cptNdcList[0] = [];
  }

  // Add the new tag to the list of items
  this.cptNdcList[0].push({ ndc_code: newTag });
  }
  
  onInput(event: any) {
    const value = event.srcElement.value;
    console.log('User input:', value);
    // No restrictions applied; user can type anything.
  }
  
  onNdcChange(ndc){
  //console.log('NDC:',ndc);
  }
  regionsList = [];
  getLocationRegionsList(){
    let selfObj = this;
    var paramObj = { params : {
      cache : true,
      is_ipms : true,
      referrer : 'pms',
      page : 1,
      start : 0,
      limit : 10000
    }};
    this.regionsList = [];
    this.settingService.getLocationRegions(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.regionsList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  onChangeAutoSendMeds(){
    let autoSendMedsVal = this.locationForm.get('auto_send_meds_flag').value;
    if(autoSendMedsVal){
      this.locationForm.get('auto_send_meds_method').setValidators([Validators.required]);
      this.locationForm.get('auto_send_meds_method').setValue("eFax");
    }else{
      this.locationForm.get('auto_send_meds_method').reset("");
      this.locationForm.get('auto_send_meds_method').clearValidators();
    }
    this.locationForm.get('auto_send_meds_method').updateValueAndValidity();
  }
    
}
