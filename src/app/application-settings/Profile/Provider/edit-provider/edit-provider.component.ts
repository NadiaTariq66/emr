import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, Validators, FormControl, FormArray, FormGroup } from '@angular/forms';
import { npiValidator, groupValidator, SettingService, CommonService, ShareDataService } from '../../../../shared';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, merge, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { element } from '@angular/core/src/render3/instructions';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';

@Component({
  selector: 'app-edit-provider',
  templateUrl: './edit-provider.component.html',
  styleUrls: ['./edit-provider.component.css']
})
export class EditProviderComponent implements OnInit,OnDestroy {
  // @Input('view') view:string = 'template';

  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Input('InputFields') InputFields = [];
  @Output('userUpdated') userUpdated = new EventEmitter<any>();
  @Output('specialtyUpdated') specialtyUpdated = new EventEmitter<any>();
  isUser:boolean = false;
  isFromUser:boolean = false;
  formZipLoader:boolean = false;
  billingZipLoader:boolean = false;
  payToZipLoader:boolean = false;
  addressPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute , 
    private settingService : SettingService, 
    private commonService : CommonService , 
    private router : Router,
    private modalService: NgbModal,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private claimScrubberService : ClaimScrubberService
    ) { }

  providerId;
  providerObj;
  sexList = [];
  suffixList = [];
  titleList = [];
  stateList = [];
  error_arr = [];
  specialtyList = [];
  addEfaxControlCount = -1;
  generatePasswordReason = "";
  newPassword = "";
  cIndex = -1;
  userType = localStorage.getItem('is_admin');
  spTitle:string;
  formSubmitted:boolean = false;
  paramSubscription:any;
  modalRef: NgbModalRef;
  unblockForm = this.fb.group({
    reason : ['',[Validators.required]],
    user_id:['',[Validators.required]],
  });
  IsformSubmitted = false;
  ngOnInit() {
    this.checkUser();
    this.checkProviderId();
    this.getProviderData();
    //this.getFormIdiologyFields();
    this.getStateList();
    this.detectProviderChanges();
   // this.getSpecialtyList();
  }

  ngOnDestroy(){
    if(this.paramSubscription){
      this.paramSubscription.unsubscribe();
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
    if(this.referringProviderSubscription){
      this.referringProviderSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }

  checkUser(){
    //debugger;
    this.paramSubscription = this.route.queryParams.subscribe(param=>{
          this.isFromUser = param["isFromUser"] == "true" ? true: false;
    });

    if(this.popupSettings.view == 'popup'){
      this.isUser = this.popupSettings.isUser;
      this.isFromUser = this.popupSettings.isFromUser;
    }else{
      if(this.router.url.indexOf('user') > -1){
        this.isUser = true;
      }else{
        this.isUser = false;
      }
    }
    if(!this.isUser || (!this.isUser && this.isFromUser)){
      this.addProviderSpecificFields();
    }
  }
  addProviderSpecificFields(){
    // debugger
    // console.log('form --before',this.editProviderForm.controls);
    let fields = [
      {name:'specialty_id',validators:[Validators.required,NoWhitespaceValidator()]},
      {name:'npi',validators:[Validators.required , Validators.minLength(10),npiValidator,NoWhitespaceValidator()]},
    ];
    fields.forEach(element=>{
      this.editProviderForm.addControl(element.name,new FormControl('',element.validators));
    });
    // console.log('form --',this.editProviderForm.controls);
  }
  checkProviderId(){
    if(this.popupSettings && this.popupSettings.user){
      this.providerId = this.popupSettings.user;
      this.getBillingStatus();
    }else{
      this.route.queryParams.subscribe(param=>{
        if(param['id']){
          this.providerId = param['id'];
          this.getBillingStatus();
        }
      })
    }
  }
  editProviderForm = this.fb.group({
    id : ['',[]],
    fname: ['',[Validators.required,NoWhitespaceValidator()]],
    mname: ['',[]],
    lname: ['',[Validators.required,NoWhitespaceValidator()]],
    tax_type: ['EIN',[Validators.required]],
    active : ['',[]],
    email: ['',[Validators.email]],
    enable_erx : ['',[]],
    dosespot_id : ['',[]],
    street: ['',[Validators.required,NoWhitespaceValidator()]],
    streetb: [''],
    city: ['',[Validators.required,NoWhitespaceValidator()]],
    zip  : ['' ,[Validators.required]],
    state: ['',[Validators.required,NoWhitespaceValidator()]],
    ein: ['',[Validators.required]],
    ssn: ['',[]],
    title: [''],
    suffix: [''],
    fax: [''],
    twilio_phone : ['',[]],
    user_status : ['',[]],
    phoneNumbers:this.fb.group({
      phone: [''],
      phonecell: [''],
    },{validator: groupValidator}),
    provider_types:this.fb.group({
      rendering: [false , []],
      billing: [false , []],
      payto: [false,[]],
      supervising: [false,[]],
    }),
    provider_type_check : ['',[]],
    billing_location:this.fb.group({
      address1: ['' , [Validators.required]],
      address2: ['' , []],
      city: ['',[Validators.required,NoWhitespaceValidator()]],
      state: ['',[Validators.required,NoWhitespaceValidator()]],
      zip  : ['' ,[Validators.required,NoWhitespaceValidator()]],
    }),
    pay_to_address:this.fb.group({
      address1: ['' , [Validators.required]],
      address2: ['' , []],
      city: ['',[Validators.required]],
      state: ['',[Validators.required]],
      zip  : ['' ,[Validators.required,NoWhitespaceValidator()]],
    }),
    EfaxNumber : this.fb.array([
      this.fb.group({
        efax_numbers : [],
        efax_number_title : [],
      })
    ]),
    billing_same_as_address: ['',[]],
    pay_to_same_as_billing: ['',[]],

    is_default_billing_provider : ['',[]],
    default_billing_provider_id : ['',[]],
    default_billing_provider_name : ['',[]],

    is_default_payto_provider : ['',[]],
    default_payto_provider_id : ['',[]],
    default_payto_provider_name : ['',[]],
    is_default_ordering_provider : ['',[]],
    default_ordering_provider_id : ['',[]],
    default_ordering_provider_name : ['',[]],

    is_default_supervising_provider : ['',[]],
    default_supervising_provider_id : ['',[]],
    default_supervising_provider_name : ['',[]],
    effective_start_date : [null,[]],
    effective_end_date : [null,[]],
    state_license : ['',[]],
    upin_number : ['',[]],
    medicaid_id : ['',[]],
    medicare_id : ['',[]],
    user_start_hours: ["", []],
    user_start_minutes: ["", []],
    user_start_meridiem: ["AM", []],
    user_end_hours: ["", []],
    user_end_minutes: ["", []],
    user_end_meridiem: ["PM", []],
    is_default_referring_provider : ['',[]],
    default_referring_provider_id : ['',[]],
    default_referring_provider_name : ['',[]],
    })
    get form(){
      return this.editProviderForm.controls;
      
    }
    
    getProviderData(){

      //Show Loader
      this.shareData.showHideLoader('show');
      var paramsObj = {params:{
        referrer : 'pms',
        user_id : this.providerId
      }};
     // console.log('Params:',paramsObj);
      this.settingService.getProviderProfile(paramsObj).subscribe(res=>{
        // console.log('Profile:',res);
        var response = res['response'];
        //Show Loader
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            this.providerObj = response.data;
            this.spTitle = this.providerObj.specialty_title;
            if(this.providerObj.efax_numbers){
              this.createEfaxFields(this.providerObj.efax_numbers.length);
            }
            if(!this.providerObj.default_billing_provider_name){
              this.providerObj.default_billing_provider_name = null;
            }
            if(!this.providerObj.default_payto_provider_name){
              this.providerObj.default_payto_provider_name = null;
            }
            if(!this.providerObj.default_ordering_provider_name){
              this.providerObj.default_ordering_provider_name = null;
            }
            if(!this.providerObj.default_supervising_provider_name){
              this.providerObj.default_supervising_provider_name = null;
            }
            if(!this.providerObj.default_referring_provider_name){
              this.providerObj.default_referring_provider_name = null;
            }
          
            if(this.providerObj['shift_from_time']!="00:00:00"){
              let value=this.providerObj['shift_from_time'].split(':');
              let firstString=value[0];
              let secondString=value[1].toString().split(' ');
              this.editProviderForm.get('user_start_hours').setValue(firstString);
              this.editProviderForm.get('user_start_minutes').setValue(secondString[0]);
              this.editProviderForm.get('user_start_meridiem').setValue(secondString[1]);
            }else{
              this.editProviderForm.get('user_start_hours').setValue('');
              this.editProviderForm.get('user_start_minutes').setValue('');
              this.editProviderForm.get('user_start_meridiem').setValue('AM');
            }
            if(this.providerObj['shift_to_time']!="00:00:00"){
              let value=this.providerObj['shift_to_time'].split(':');
              let firstString=value[0];
              let secondString=value[1].toString().split(' ');
              this.editProviderForm.get('user_end_hours').setValue(firstString);
              this.editProviderForm.get('user_end_minutes').setValue(secondString[0]);
              this.editProviderForm.get('user_end_meridiem').setValue(secondString[1]);
            }else{
              this.editProviderForm.get('user_end_hours').setValue('');
              this.editProviderForm.get('user_end_minutes').setValue('');
              this.editProviderForm.get('user_end_meridiem').setValue('PM');
            }
            this.providerObj.effective_start_date = this.shareData.convertDate(this.providerObj.effective_start_date, true);
            this.providerObj.effective_end_date = this.shareData.convertDate(this.providerObj.effective_end_date, true);
            this.editProviderForm.patchValue(this.providerObj);
            this.editProviderForm.get('phoneNumbers').get('phonecell').setValue(this.providerObj.phonecell);
            this.editProviderForm.get('phoneNumbers').get('phone').setValue(this.providerObj.phone);
            this.changeTaxType(this.providerObj.tax_type); 
            if(this.providerObj.dosespot_id!=''&&this.providerObj.dosespot_id!='0'&&this.providerObj.dosespot_id!=null){
              this.editProviderForm.get('enable_erx').setValue(true);
            }
            this.changeErxFlag();
            this.changeBillingAddressData();
            this.changePaytoAddressData();
            if(this.providerObj.efax_numbers){
              var faxNumbers : Array<any> = [];
              for(var i=0;i<this.providerObj.efax_numbers.length;i++){
                var obj = {
                  efax_numbers : this.providerObj.efax_numbers[i].number,
                  efax_number_title: this.providerObj.efax_numbers[i].title,
                          }
                  faxNumbers.push(obj);
              }
              this.eFaxControlsArr.patchValue(faxNumbers);
            }
            
            this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
            this.onChangeGroupProvider({target:{checked:this.providerObj['is_default_payto_provider']}},'default_payto_provider_name');
            this.onChangeGroupProvider({target:{checked:this.providerObj['is_default_billing_provider']}},'default_billing_provider_name');
            this.onChangeGroupProvider({target:{checked:this.providerObj['is_default_ordering_provider']}},'default_ordering_provider_name');
            this.onChangeGroupProvider({target:{checked:this.providerObj['is_default_supervising_provider']}},'default_supervising_provider_name');
            this.onChangeGroupProvider({target:{checked:this.providerObj['is_default_referring_provider']}},'default_referring_provider_name');
            
          }
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    getFormIdiologyFields(){
      this.commonService.getIdiologies().subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.sexList = response.data.sex;
          this.suffixList = response.data.suffix;
          this.titleList = response.data.titles;



        }
      },err=>{

      });
    }
    getSexUtility(){
      this.settingService.getSexUtilities({}).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.sexList = response.data;
        }else{
        this.toasterService.error(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }

    getStateList(){
      this.commonService.getStateList().subscribe(res=>{
        var response = res['response'];
        if(response.code ==0){
          this.stateList = response.data;
        }
      });
    }
    beforeSavingProvider(obj){
      obj['primary_specialty'] = obj.specialty_id;
      obj['phonecell'] = obj.phoneNumbers.phonecell
      obj['phone'] = obj.phoneNumbers.phone;
      obj['address1'] = obj.street;
      obj['address2'] = obj.streetb;
      // if(obj['active']==false){
      //   obj['active'] = 'false';
      // }
      // if(obj['user_status']==false){
      //   obj['user_status'] = 'false';
      // }else{
      //   obj['user_status'] = 'true';
      // }
      // debugger;
      var efax_numbers : Array<any> = [];
      var efax_number_title : Array<any> = [];
      for(var i=0;i<this.eFaxControlsArr.length;i++){
        var number = this.eFaxControlsArr.at(i).get('efax_numbers').value;
        var title = this.eFaxControlsArr.at(i).get('efax_number_title').value;
        efax_numbers.push(number);
        efax_number_title.push(title);

      }
      obj['efax_numbers'] = efax_numbers;
      obj['efax_number_title'] = efax_number_title;
      if(obj['is_default_billing_provider']){
        obj['is_default_billing_provider'] = 1;
      }else{
        obj['is_default_billing_provider'] = 0;
      }

      if(obj['is_default_payto_provider']){
        obj['is_default_payto_provider'] = 1;
      }else{
        obj['is_default_payto_provider'] = 0;
      }
      if(obj['is_default_ordering_provider']){
        obj['is_default_ordering_provider'] = 1;
      }else{
        obj['is_default_ordering_provider'] = 0;
      }

      if(obj['is_default_supervising_provider']){
        obj['is_default_supervising_provider'] = 1;
      }else{
        obj['is_default_supervising_provider'] = 0;
      }
      obj['effective_start_date'] = this.shareData.convertDate(obj['effective_start_date']);
      obj['effective_end_date'] = this.shareData.convertDate(obj['effective_end_date']);
      if(obj['user_start_hours']){
        if(typeof obj['user_start_hours']=="number"){
          obj['user_start_hours']=obj['user_start_hours'].toString();
        }
       obj['shift_from_time']=obj['user_start_hours'].concat(':',obj['user_start_minutes']?obj['user_start_minutes']:'00',' ',obj['user_start_meridiem']);
      }else{
        obj['shift_from_time']="00:00:00"
      }
      if(obj['shift_from_time']!="00:00:00" && obj['user_end_hours']){
       if(typeof obj['user_end_hours']=="number"){
         obj['user_end_hours']=obj['user_end_hours'].toString();
       }
       obj['shift_to_time']=obj['user_end_hours'].concat(':',obj['user_end_minutes']?obj['user_end_minutes']:'00',' ',obj['user_end_meridiem']);
      }else{
        obj['shift_to_time']="00:00:00"
      }
      delete obj['user_start_hours'];
      delete obj['user_start_minutes'];
      delete obj['user_start_meridiem'];
      delete obj['user_end_hours'];
      delete obj['user_end_minutes'];
      delete obj['user_end_meridiem'];
      // console.log('BeforeSav:',obj);
      return obj;
    }
    saveProviderDetail(){
      this.formSubmitted = true;
      if(this.editProviderForm.contains('specialty_id') && (this.editProviderForm.get('specialty_id').value=='0'||this.editProviderForm.get('specialty_id').value=='')){
        this.editProviderForm.get('specialty_id').setValue('');
        this.editProviderForm.get('specialty_id').updateValueAndValidity();
      }
      //Check if Provider Type selected or not
      if(!this.isUser && !this.isFromUser){
        this.checkBoxChecked();
      }
        
      // console.log('control:', this.editProviderForm.get('specialty_id'));
      if(this.editProviderForm.invalid){

        console.log('Provider:',this.editProviderForm.value);
        if(this.form.fname.hasError('required')){
          this.error_arr['fname'] = "First name is required";
        }else{
          this.error_arr['fname'] = "";
          
        }
        if(this.form.lname.hasError('required')){
          this.error_arr['lname'] = "Last name is required";
        }else{
          this.error_arr['lname'] = "";
          
        }
        if(this.form.email.hasError('required')){
          this.error_arr['email'] = "Email is required";
        }else if(this.form.email.hasError('email')){
          this.error_arr['email'] = "Invalid Email Address";
  
        }else{  
          this.error_arr['email'] = "";
          
        }
        if(this.form.tax_type.hasError('required')){
          this.error_arr['tax_type'] = "Tax type is required";
        }else{
          this.error_arr['tax_type'] = "";
          
        }
         
         
        if(this.form.ein.hasError('required')){
          this.error_arr['ein'] = "Ein is required";
        }else{
          this.error_arr['ein'] = "";
          
        }
        if(this.form.ssn.hasError('required')){
          this.error_arr['ssn'] = "SSN is required";
        }else{
          this.error_arr['ssn'] = "";
          
        }
        if(this.form.npi){
          if(this.form.npi.hasError('required')){
            this.error_arr['npi'] = "Npi is required";
          }else if(this.form.npi.hasError('minlength')){
            this.error_arr['npi'] = "Npi must be exactly 10 digits";
          }else if(this.form.npi.hasError('pattern')){
            this.error_arr['npi'] = "Invalid NPI";
          }else{
            this.error_arr['npi'] = "";
          }
        }
        if(this.form.street.hasError('required')){
          this.error_arr['street'] = "Address is required";
        }else{
          this.error_arr['street'] = "";
          
        }

        if(this.form.city.hasError('required')){
          this.error_arr['city'] = "City is required";
        }else{
          this.error_arr['city'] = "";
          
        }
        if(this.form.state.hasError('required')){
          this.error_arr['state'] = "State is required";
        }else{
          this.error_arr['state'] = "";
          
        }
        if(this.form.zip.hasError('required')){
          this.error_arr['zip'] = "Zip code is required";
        }else{
          this.error_arr['zip'] = "";
          
        }
        if(this.form.specialty_id){
          if(this.form.specialty_id.hasError('required')){
            this.error_arr['specialty_id'] = "Specialty is required";
          }else{
            this.error_arr['specialty_id'] = "";
          }
        }
        if(this.form.billing_location.get('address1').hasError('required')){
          this.error_arr['billing_address1'] = "Address is required";
        }else{
          this.error_arr['billing_address1'] = "";
          
        }
        if(this.form.billing_location.get('city').hasError('required')){
          this.error_arr['billing_city'] = "City is required";
        }else{
          this.error_arr['billing_city'] = "";
          
        }
        if(this.form.billing_location.get('state').hasError('required')){
          this.error_arr['billing_state'] = "State is required";
        }else{
          this.error_arr['billing_state'] = "";
          
        }
        if(this.form.billing_location.get('zip').hasError('required')){
          this.error_arr['billing_zip'] = "Zip is required";
        }else{
          this.error_arr['billing_address'] = "";
          
        }
        if(this.form.pay_to_address.get('address1').hasError('required')){
          this.error_arr['pay_to_location_address1'] = "Address is required";
        }else{
          this.error_arr['pay_to_location_address1'] = "";
          
        }
        if(this.form.pay_to_address.get('city').hasError('required')){
          this.error_arr['pay_to_location_city'] = "City is required";
        }else{
          this.error_arr['pay_to_location_city'] = "";
          
        }
        if(this.form.pay_to_address.get('state').hasError('required')){
          this.error_arr['pay_to_location_state'] = "State is required";
        }else{
          this.error_arr['pay_to_location_state'] = "";
          
        }
        if(this.form.pay_to_address.get('zip').hasError('required')){
          this.error_arr['pay_to_location_zip'] = "Zip is required";
        }else{
          this.error_arr['pay_to_location_zip'] = "";
          
        }
      
       
      }else{
        // console.log('Valid Saving Provider:',this.editProviderForm.value);
        var proObj = Object.assign(this.editProviderForm.value);
        proObj = this.beforeSavingProvider(proObj);
        
          this.shareData.showHideLoader('show');
        this.settingService.updateProviderProfile(proObj).subscribe(res=>{
          var response = res['response'];
          //Show Loader
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success('Provider updated successfully.');
            if(this.popupSettings.view == 'popup'){
              this.popupSettings.userObj = response.data;
              this.userUpdated.emit({
                data:this.popupSettings,
                inputFields:this.InputFields,
              });
              this.popupSettings.modalAdd.close();
            }else{
              // let endpoint = this.isUser || this.isFromUser ?'users':'providers';
              // this.router.navigate(['setting/profile/'+endpoint]);
              this.closeProvider();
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

    changeErxFlag(){
      // console.log('ERX:',this.editProviderForm.get('enable_erx').value);
      if(this.editProviderForm.get('enable_erx').value==true){
        this.editProviderForm.get('dosespot_id').setValidators([Validators.required]);
        this.editProviderForm.get('dosespot_id').setErrors({required : true});
        this.editProviderForm.get('dosespot_id').updateValueAndValidity();

      }else{
        this.editProviderForm.get('dosespot_id').clearValidators();
        this.editProviderForm.get('dosespot_id').updateValueAndValidity();

      }
    }
    changeTaxType(taxVal){
      if(taxVal=="EIN"){
        this.editProviderForm.get('ein').setValidators([Validators.required]);
        this.editProviderForm.get('ein').setErrors({required : true});
        this.editProviderForm.get('ssn').clearValidators();
  
        this.editProviderForm.get('ein').updateValueAndValidity();
        this.editProviderForm.get('ssn').updateValueAndValidity();
  
  
      }
      else if(taxVal=="SSN"){
        this.editProviderForm.get('ssn').setValidators([Validators.required]);
        this.editProviderForm.get('ssn').setErrors({required : true});
        this.editProviderForm.get('ein').clearValidators();
  
        this.editProviderForm.get('ein').updateValueAndValidity();
        this.editProviderForm.get('ssn').updateValueAndValidity();
  
      }
      else if(taxVal==""){
        this.editProviderForm.get('ein').clearValidators();
        this.editProviderForm.get('ssn').clearValidators();
        this.editProviderForm.get('ein').updateValueAndValidity();
        this.editProviderForm.get('ssn').updateValueAndValidity();
      }
      // console.log('Edit:',this.editProviderForm);
  
    }
    getSpecialtyList(){
      var paramObj = {params:{
        user_id: this.providerId,
        page: 1,
        start: 0,
        limit: 25
      }};
      this.commonService.getUserSpecialities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            response.data.forEach(specialty => {
              this.specialtyList.push(specialty['UserSpecialty']);
            });

          }
        }else{

        }
      });
    }

    sendResetPasswordLink(resetPasswordPopup){
      this.modalService.open(resetPasswordPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popupRes=>{
        if(popupRes=='yes'){
          this.settingService.sendForgetPasswordRequest({email : this.providerObj.email}).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              this.toasterService.success('Password Reset link sent successfully on "'+ this.providerObj.email+ '"');
            }

          });
        }
      });
    }

    generateNewPassword(newPasswordPopup,displayNewPasswordPopupRef){
      this.generatePasswordReason = '';
      this.modalService.open(newPasswordPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          // console.log('Reason:',this.generatePasswordReason);
          var obj = {user_id : this.providerObj.id,reason : this.generatePasswordReason}

          this.settingService.generateNewPasswordRequest(obj).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              this.newPassword = response.data['password'];
              this.modalService.open(displayNewPasswordPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});  
            }
          })
        }
      });
    }

    closeProvider(){
      if(this.popupSettings.view == 'template'){

					this.listSettingFlag = true;
					var data = this.shareData.getLocalData('list-setting');
					let listSetting = data?data : {};
					listSetting['id'] = this.providerId
					this.shareData.setLocalData('list-setting',listSetting);
        // console.log('isuser --',this.isUser);
        let endpoint = this.isUser || this.isFromUser ?'users':'providers';
        this.router.navigate(['setting/profile/'+endpoint]);
      }else{
        this.popupSettings.modalAdd.close();
      }
    }

    speciality_focus$ = new Subject<string>();
    specialitySearch = (text$: Observable<string>) =>{
      const debouncedText$ = text$.pipe(debounceTime(200),distinctUntilChanged());
      const inputFocus$ = this.speciality_focus$;
      return merge(debouncedText$, inputFocus$).pipe(
        map(term => (term === '' ? this.specialtyList
          : this.specialtyList.filter(v => v.specialty_title.toLowerCase().indexOf(term.toLowerCase()) > -1)).slice(0, 10))
      );
    }

    formatter = (x) =>{
      // if(x){
      //   if(x.User){
      //     return  x.User.name;
      //   }else if(x.title){
      //     return  x.title;
      //   }if(x.plan_name){
      //     return x.plan_name;
      //   }else{
      //     return  x;
      //   }
      // }
      // return "";
    } 

    changeBillingAddressData(){
      // console.log('Changing Billing:',this.form.provider_types.get('billing').value);
      if(this.isFromUser || this.form.billing_same_as_address.value==true||this.form.provider_types.get('billing').value==false){
        this.form.billing_location.disable();
      }else{
        this.form.billing_location.enable();

      }

    }
    changePaytoAddressData(){
      if(this.isFromUser || this.form.pay_to_same_as_billing.value==true||this.form.provider_types.get('payto').value==false){
        this.form.pay_to_address.disable();
      }else{
        this.form.pay_to_address.enable();

      }

    }
   
    addEfaxControl() {
      this.eFaxControlsArr.push(this.fb.group({
        efax_numbers : [],
        efax_number_title : [],
      }));
      // this.eFaxControlsArr.push(new FormControl());
     }
     removeEfaxControl(index: number) {
        // let index = this.eFaxControlsArr.controls.findIndex(control => { 
        //     return control.value == value;
        // });
        this.eFaxControlsArr.removeAt(index);
        // console.log('CINDEX:',this.editProviderForm.get('efax_numbers')['controls'].length);
        if(this.editProviderForm.get('EfaxNumber')['controls'].length==1){
          this.cIndex = -1;
        }
    }
    private get eFaxControlsArr(): FormArray {
      return this.editProviderForm.get('EfaxNumber') as FormArray;
      // return this.editProviderForm.get('efax_numbers') as FormArray;
    };
    createEfaxFields(length){
      for(let i = 1;i<length;i++){
        this.eFaxControlsArr.push(this.fb.group({
          efax_numbers : [],
          efax_number_title : [],
        }));
        // this.eFaxControlsArr.push(new FormControl());
      }

    }

  resetAlertForm()
  {
    this.unblockForm.get('reason').setValue('');
    this.unblockForm.get('user_id').setValue('');
    this.IsformSubmitted=false;
  }

  unblockProvider()
  {
    this.IsformSubmitted=true;
    if(this.unblockForm.valid){
      this.IsformSubmitted=false;
      this.shareData.showHideLoader('show');
      var Obj = Object.assign({},this.unblockForm.getRawValue());
      this.settingService.activateUserAccount(Obj).subscribe(response=>{
          var resp = response['response'];
          this.shareData.showHideLoader('show');
          if(resp.code==0){
            this.modalRef.close();
            this.getProviderData();
            this.userUpdated.emit({
              data:this.popupSettings,
              inputFields:this.InputFields,
            });
            this.toasterService.success('Account activated successfully');
          }else{
            this.toasterService.error(resp.msg);
          }
      },err=>{
        console.log('Error:'+ err);
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
    }
  }

  openUnlockProviderAccount(popupRef)
  {
    this.unblockForm.controls.user_id.patchValue(this.providerObj.id);
    this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then(() => { 
      //on close
      this.resetAlertForm();
    },()=>{
       //on dismiss
       this.resetAlertForm();
    });
    
  }

  updateSpecialty(evt){
    if(this.popupSettings.view=='popup'){
      this.specialtyUpdated.emit({type : this.popupSettings.type,provider_id : this.popupSettings.user});
    }
  }
  checkBoxChecked(){
    let providerTypeSelected = false;
    let provder_type_values = this.form.provider_types.value;
    if(provder_type_values){

    /*****************************************
     At Least One provider type must be selected
    ******************************************/
      for(let key in provder_type_values){
        if(provder_type_values[key]!=false){
          providerTypeSelected = true;
          break;
        }
      }
    }
    if(providerTypeSelected==false){
      this.form.provider_type_check.setValidators([Validators.required]);
      this.form.provider_type_check.setErrors({required : true});
      this.form.provider_type_check.updateValueAndValidity();
    }else{
      this.form.provider_type_check.clearValidators();
      this.form.provider_type_check.updateValueAndValidity();

    }
  }
  onChangeGroupProvider(evt,ctrlName){
    if(evt && evt.target.checked){
      this.editProviderForm.get(ctrlName).setValidators([Validators.required]);
      this.editProviderForm.get(ctrlName).setErrors({required: true});
      this.editProviderForm.get(ctrlName).updateValueAndValidity();
    }else{
      this.editProviderForm.get(ctrlName).clearValidators();
      this.editProviderForm.get(ctrlName).updateValueAndValidity();
    }
  }

    /*****************************Billing Provider Control Functionality*****************************/
  billingProviderSubscription : Subscription;
  paytoProviderSubscription : Subscription;
  orderingProviderSubscription : Subscription;
  supervisingProviderSubscription : Subscription;
  referringProviderSubscription : Subscription;
  providerPopupSettings : any = {view : 'popup'};
  detectProviderChanges(){
        
    this.billingProviderSubscription = this.editProviderForm.get('default_billing_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_billing_provider_id');
    });
    this.paytoProviderSubscription = this.editProviderForm.get('default_payto_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_payto_provider_id');
    });
    this.orderingProviderSubscription = this.editProviderForm.get('default_ordering_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_ordering_provider_id');
    });
    this.supervisingProviderSubscription = this.editProviderForm.get('default_supervising_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_supervising_provider_id');
    });
    this.referringProviderSubscription = this.editProviderForm.get('default_referring_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'default_referring_provider_id');
    });
    
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.editProviderForm.controls[type].reset('');
      if(type=='default_billing_provider_id'){
        // this.billingProviderID = '';
      }
    }else {
      let id;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.editProviderForm.controls[type].setValue(id);
        if(type=='default_billing_provider_id'){
          // this.billingProviderID = id;
        }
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
  openEditOrderingProvider(popupRef,name){
    let id = this.editProviderForm.controls[name].value;
    this.orderProviderPopupSettings.user = id; 
    this.orderProviderPopupSettings.input = name;
    this.orderProviderPopupSettings.modalAdd = this.modalService.open(popupRef, { size: 'lg' });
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
  isBillingEnable : boolean = true;
  updateBillingStatus(){
   let params = {
     is_billing_disable : !this.isBillingEnable,
     user_id : this.providerId
   }
   this.shareData.showHideLoader('show');
   this.settingService.updateUserPractice(params).subscribe(res=>{
     this.shareData.showHideLoader('hide');
     let response = res['response'];
     if(response.code == 0){
       let loggedUserID = localStorage.getItem('user_id');
       if(loggedUserID == this.providerId){
        this.shareData.setPracticeRefreshStatus({status:true,navigateTo:'/user'});
       }
      this.toasterService.success('Billing status updated successfully.');
     }else{
      this.toasterService.error(response.msg);
     }
   },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
   }); 
  }
  getBillingStatus(){
    this.isBillingEnable = false;
    this.shareData.showHideLoader('show');
    let paramObj = {
      params : {
        user_id : this.providerId
      }
    }
    this.settingService.getUserPracticeDetails(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code == 0){
        if(response.data && response['data']['UserPractice']){
          this.isBillingEnable = !response['data']['UserPractice']['is_billing_disable'];
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

    validateHours(ctrlName) {
    let val = this.form[ctrlName].value;
    if (val % 12 != 0) {
      if (val % 12 > 9) {
        this.form[ctrlName].setValue(val % 12);
      } else {
        this.form[ctrlName].setValue("0" + (val % 12));
      }
    }
    const userShiftFrom = this.editProviderForm.get(ctrlName);
    const otherControlName = ctrlName === 'user_start_hours' ? 'user_end_hours' : 'user_start_hours';
    const userShiftTo = this.editProviderForm.get(otherControlName);

    if (userShiftFrom.value) {
      userShiftTo.setValidators([Validators.required]);
      userShiftTo.setErrors({required: true});
    } else if (userShiftTo.value) {
      userShiftFrom.setValidators([Validators.required]);
      userShiftFrom.setErrors({required: true});
    } else {
      userShiftFrom.clearValidators();
      userShiftTo.clearValidators();
    }
    userShiftFrom.updateValueAndValidity();
    userShiftTo.updateValueAndValidity();
  }

  validateMinutes(ctrlName) {
    let val = this.form[ctrlName].value;
    if (val % 60 != 0) {
      if (val % 60 > 9) {
        this.form[ctrlName].setValue(val % 60);
      } else {
        this.form[ctrlName].setValue("0" + (val % 12));
      }
    }
    let controlName=ctrlName=='user_start_minutes'?'user_start_hours':'user_end_hours'
    if(val){
      this.form[controlName].setValidators([Validators.required]);
      this.form[controlName].setErrors({required: true});
      this.form[controlName].updateValueAndValidity();
    }else{
      this.form[controlName].clearValidators();
      this.form[controlName].updateValueAndValidity();
    }
    
  }

  referringProviderPopupSettings = {
    user : '',
    input : '',
    modalAdd : null,
    view:'popup'
  }
  openEditReferringProvider(popupRef,name){
    let id = this.editProviderForm.controls[name].value;
    this.referringProviderPopupSettings.user = id; 
    this.referringProviderPopupSettings.input = name;
    this.referringProviderPopupSettings.modalAdd = this.modalService.open(popupRef, { size: 'lg' });
  }
  popupReferringAdded(evt) {
    if (evt.data.userObj) {
      if (evt.data.userObj.ExternalProvider) {
        var obj = evt.data.userObj.ExternalProvider;

      } else {
        var obj = evt.data.userObj;
      }
      this.form.default_referring_provider_id.setValue(obj.id);
      this.form.default_referring_provider_name.setValue(obj.name);
    }
  }
}
