import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
;

@Component({
  selector: 'app-add-payment-code',
  templateUrl: './add-payment-code.component.html',
  styleUrls: ['./add-payment-code.component.css']
})
export class AddPaymentCodeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  paymentCodeID;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Output('itemUpdated') itemUpdated = new EventEmitter();


 constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.paymentCodeID = '';
      if(this.popupSettings && this.popupSettings['id']){
        this.paymentCodeID = this.popupSettings['id'];
      }
      if(this.paymentCodeID && this.paymentCodeID!=null && this.paymentCodeID!=''){
        this.form.code.disable();
        this.getPaymentCodeData(this.paymentCodeID);
      }   
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.paymentCodeID = p.get('id') 
        if(this.paymentCodeID && this.paymentCodeID!=null && this.paymentCodeID!=''){
          this.form.code.disable();
          this.getPaymentCodeData(this.paymentCodeID);
        }     
      });
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting-payment-code');
      this.listSettingFlag = false;
    }
  }
  paymentCodeForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,NoWhitespaceValidator()]],
    description : ['' , [Validators.required,NoWhitespaceValidator()]],
    is_active : [true , []],
    is_patient:['',[Validators.required]],
    is_positive:['',[Validators.required]],
    type : ['PTC',[]]
  });
 

  get form(){
    return this.paymentCodeForm.controls;
  }
  beforeSave(obj){
    if(obj.is_active==true){
      obj.is_active = "true"
    }else{
      obj.is_active = "false"
    }
  }
  savePaymentCode(){
    this.formSubmitted = true;
    if(this.paymentCodeForm.valid){
      var paymentCodeObj = Object.assign({},this.paymentCodeForm.getRawValue());
      this.beforeSave(paymentCodeObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveAdjustmentCode(paymentCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          if(this.popupSettings && this.popupSettings['view'] == 'popup'){
            this.itemUpdated.emit(true);
          }
          this.closePaymentCode();
          this.toasterService.success(response.msg);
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
  closePaymentCode(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting-payment-code');
    let listSetting = data?data : {};
    listSetting['id'] = this.paymentCodeID;
    this.shareData.setLocalData('list-setting-payment-code',listSetting);
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.popupSettings.modalAdd.close();
    }else{
      this.router.navigate(['setting/payment-setup/payment-codes']);
    }
  }
  getPaymentCodeData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getAdjustmentCodeListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          data['is_active'] = data['is_active'] == "1"?true : false;
          data['is_patient'] = data['is_patient']? "1" : "0"; 
          data['is_positive'] = data['is_positive']? "1" : "0";

          this.paymentCodeForm.patchValue(data);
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

}
