import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
;

@Component({
  selector: 'app-add-adjustment-code',
  templateUrl: './add-adjustment-code.component.html',
  styleUrls: ['./add-adjustment-code.component.css']
})
export class AddAdjustmentCodeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  adjustmentCodeID;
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
      this.adjustmentCodeID = '';
      if(this.popupSettings && this.popupSettings['id']){
        this.adjustmentCodeID = this.popupSettings['id'];
      }
      if(this.adjustmentCodeID && this.adjustmentCodeID!=null && this.adjustmentCodeID!=''){
        this.form.code.disable();
        this.getAdjustmentCodeData(this.adjustmentCodeID);
      }   
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.adjustmentCodeID = p.get('id') 
        if(this.adjustmentCodeID && this.adjustmentCodeID!=null && this.adjustmentCodeID!=''){
          this.form.code.disable();
          this.getAdjustmentCodeData(this.adjustmentCodeID);
        }     
      });
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting-adjustment-code');
      this.listSettingFlag = false;
    }
  }
  adjustmentCodeForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,NoWhitespaceValidator()]],
    description : ['' , [Validators.required,NoWhitespaceValidator()]],
    is_active : [true , []],
    type:['OTH',[]]
  });
 

  get form(){
    return this.adjustmentCodeForm.controls;
  }
  beforeSave(obj){
    if(obj.is_active==true){
      obj.is_active = "true"
    }else{
      obj.is_active = "false"
    }
  }
  saveAdjustmentCode(){
    this.formSubmitted = true;
    if(this.adjustmentCodeForm.valid){
      var adjustmentCodeObj = Object.assign({},this.adjustmentCodeForm.getRawValue());
      this.beforeSave(adjustmentCodeObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveAdjustmentCode(adjustmentCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          if(this.popupSettings && this.popupSettings['view'] == 'popup'){
            this.itemUpdated.emit(true);
          }
          this.closeAdjustmentCode();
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
  closeAdjustmentCode(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting-adjustment-code');
    let listSetting = data?data : {};
    listSetting['id'] = this.adjustmentCodeID;
    this.shareData.setLocalData('list-setting-adjustment-code',listSetting);
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.popupSettings.modalAdd.close();
    }else{
      this.router.navigate(['setting/payment-setup/adjustment-codes']);
    }
  }
  getAdjustmentCodeData(id){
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
          this.adjustmentCodeForm.patchValue(data);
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
