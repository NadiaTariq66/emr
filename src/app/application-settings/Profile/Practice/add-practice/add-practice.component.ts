import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, UserService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-practice',
  templateUrl: './add-practice.component.html',
  styleUrls: ['./add-practice.component.css']
})
export class AddPracticeComponent implements OnInit,OnDestroy {
  
  formSubmitted : boolean = false;
  modeParamSubscription;
  practiceID;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  practiceTypes = [];
  isInsuranceScanCardEnabled: boolean = false;
  isChangedScanCardEnabledCheckbox : boolean = false;
  isAdmin : boolean = false;
  isPracticeAdmin : boolean = false;
 constructor(
    private fb : FormBuilder,
    private userService : UserService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {
    this.subscribeIsAdminStatus();
    this.subscribeIsPracticeAdminStatus();
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.practiceID = p.get('id');
      this.changeEPrescribe();
      if(this.practiceID && this.practiceID!=null && this.practiceID!=''){
        this.getPracticeData(this.practiceID);
      }     
    });
    this.getPracticeTypeListUtility({params : {
      referrer: 'pms',
      active: 1
    }});    
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.isPracticeAdminStatusSubscription){
      this.isPracticeAdminStatusSubscription.unsubscribe();
    }
    if(this.isAdminStatusSubscription){
      this.isAdminStatusSubscription.unsubscribe();
    }
  }
  practiceForm = this.fb.group({
    id : ['',[]],
    invite_id : ['',[]],
    practice_type_id : ['',[Validators.required]],
    name : ['',[Validators.required,NoWhitespaceValidator()]],
    address1 : ['',[Validators.required,NoWhitespaceValidator()]],
    address2 : ['',[]],
    city : ['' , [Validators.required,NoWhitespaceValidator()]],
    state  : [null   , [Validators.required,NoWhitespaceValidator()]],
    zip  : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
    }],
    tax_id : ['',[Validators.required]],
    contact_person : ['',[Validators.required,NoWhitespaceValidator()]],
    contact_phone : ['',[Validators.required]],
    contact_email : ['',[Validators.email]],
    is_dental : [false,[]],
    billing_client_id : ['',[]],
    is_scan_insurance_card_enabled : [false,[]],
    omni_payment_mode : [false,[]],
    omni_web_token_sandbox : [{value:'',disabled:true},[]],
    omni_api_key_sandbox : [{value:'',disabled:true},[]],
    omni_web_token_live : [{value:'',disabled:true},[]],
    omni_api_key_live : [{value:'',disabled:true},[]],
    ePrescribing : [false,[]],
    rcopia_vendor_name : ['',[Validators.required,NoWhitespaceValidator()]],
    rcopia_vendor_password : ['',[]],
    practice_rcopia_username : ['',[Validators.required,NoWhitespaceValidator()]],
    is_billing : [false,[]],
    is_vezo : [false,[]],
    is_nursing_chat_enabled:[false,[]],
    send_immunization_registry:[false,[]],
    registry_settings:['',[]],
    is_institutional : [false,[]],
    is_financial_class : [false,[]],
    is_servicing_provider : [false,[]],
    enable_esuperbill_review : [false,[]],
    is_audit_log_enabled : [false,[]],
    
  });
  get form(){
    return this.practiceForm.controls;
  }
  beforeSave(obj){
   if(!obj['ePrescribing']){
    delete obj['rcopia_vendor_name'];
    delete obj['practice_rcopia_username'];
   }
  }
  savePractice(){
    this.formSubmitted = true;
    if(this.practiceForm.valid){
      var practicesObj = Object.assign({},this.practiceForm.getRawValue());
      this.beforeSave(practicesObj);
      this.shareData.showHideLoader('show');
      this.settingService.savePractice(practicesObj).subscribe(res=>{
        
        var response = res['response']; 
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.closePractice();
          this.toasterService.success(response.msg);
          this.shareData.setPracticeRefreshStatus({status:true,navigateTo:''});
          
          if(this.isChangedScanCardEnabledCheckbox == true) {
            this.shareData.setScanInsuranceCardStatus(this.isInsuranceScanCardEnabled);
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
  }
  closePractice(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.practiceID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/profile/practices']);
  }
  getPracticeData(id){
    var paramObj = {
      params : {
        practice_id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.userService.getPracticeDetail(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          if(id == response.data['id']){
            if(response.data['rcopia_vendor_name'] || response.data['practice_rcopia_username']){
              response.data['ePrescribing'] = true;
            }
            this.practiceForm.patchValue(response.data);
            this.changeEPrescribe();
          }else{
            this.toasterService.error('Invalid Practice ID attached. Please contact system administrator.');
            return;
          }
        }
        this.shareData.showHideLoader('hide');
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getPracticeTypeListUtility(obj){
    this.settingService.getPracticeTypesList(obj).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        this.practiceTypes = response.data;
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.mesage);

    });
  }

  isInsuranceScanCard_Enabled(status) {
    this.isChangedScanCardEnabledCheckbox = true;
    this.isInsuranceScanCardEnabled = status;
    
  }
  changeEPrescribe(){
    if(this.form.ePrescribing.value){
      this.form.rcopia_vendor_name.enable();
      this.form.practice_rcopia_username.enable();

      this.form.rcopia_vendor_name.setValidators([Validators.required,NoWhitespaceValidator()]);
      this.form.practice_rcopia_username.setValidators([Validators.required,NoWhitespaceValidator()]);

      this.form.rcopia_vendor_name.updateValueAndValidity();
      this.form.practice_rcopia_username.updateValueAndValidity();
    }else{
      this.form.rcopia_vendor_name.clearValidators();
      this.form.practice_rcopia_username.clearValidators();

      this.form.rcopia_vendor_name.disable();
      this.form.practice_rcopia_username.disable();

    }
  }
  isAdminStatusSubscription : Subscription;
  subscribeIsAdminStatus(){
    this.isAdminStatusSubscription = this.shareData.isAdmin$.subscribe(status=>{
      this.isAdmin = status;
      if(this.isAdmin){
        this.enableIsAdminFields();
      }else{
        this.disableIsAdminFields();
      }
    });
  }
  isPracticeAdminStatusSubscription : Subscription;
  subscribeIsPracticeAdminStatus(){
    this.isPracticeAdminStatusSubscription = this.shareData.isPracticeAdmin$.subscribe(status=>{
      this.isPracticeAdmin = status
    });
  }
  enableIsAdminFields(){
    this.form.is_billing.enable();
    this.form.is_dental.enable();
    this.form.is_vezo.enable();
    this.form.is_nursing_chat_enabled.enable();
    this.form.is_institutional.enable();
    this.form.is_financial_class.enable();
    this.form.is_scan_insurance_card_enabled.enable();
    this.form.is_servicing_provider.enable();
    this.form.enable_esuperbill_review.enable();
    this.form.is_audit_log_enabled.enable();
  }
  disableIsAdminFields(){
    this.form.is_billing.disable();
    this.form.is_dental.disable();
    this.form.is_vezo.disable();
    this.form.is_nursing_chat_enabled.disable();
    this.form.is_institutional.disable();
    this.form.is_financial_class.disable();
    this.form.is_scan_insurance_card_enabled.disable();
    this.form.is_servicing_provider.disable();
    this.form.enable_esuperbill_review.disable();
    this.form.is_audit_log_enabled.disable();
  }
}
