import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-revenue-code',
  templateUrl: './add-revenue-code.component.html',
  styleUrls: ['./add-revenue-code.component.css']
})
export class AddRevenueCodeComponent implements OnInit,OnDestroy {
  
  formSubmitted : boolean = false;
  modeParamSubscription;
  revenueCodeID;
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
      this.revenueCodeID = '';
      if(this.popupSettings && this.popupSettings['id']){
        this.revenueCodeID = this.popupSettings['id'];
      }
      if(this.revenueCodeID && this.revenueCodeID!=null && this.revenueCodeID!=''){
        this.form.revenue_code.disable();
        this.getRevenueCodeData(this.revenueCodeID);
      }   
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.revenueCodeID = p.get('id') 
        if(this.revenueCodeID && this.revenueCodeID!=null && this.revenueCodeID!=''){
          this.form.revenue_code.disable();
          this.getRevenueCodeData(this.revenueCodeID);
        }     
      });
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting-revenue-code');
      this.listSettingFlag = false;
    }
  }
  revenueCodeForm = this.fb.group({
    id : ['' , []],
    revenue_code : ['' , [Validators.required,Validators.maxLength(4),NoWhitespaceValidator()]],
    description : ['' , [Validators.required,NoWhitespaceValidator()]],
    is_active : [true , []],
  });
 

  get form(){
    return this.revenueCodeForm.controls;
  }
  beforeSave(obj){
    if(obj.is_active==true){
      obj.is_active = "true"
    }else{
      obj.is_active = "false"
    }
  }
  saveRevenueCode(){
    this.formSubmitted = true;
    if(this.revenueCodeForm.valid){
      var revenueCodeObj = Object.assign({},this.revenueCodeForm.getRawValue());
      this.beforeSave(revenueCodeObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveRevenueCode(revenueCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          if(this.popupSettings && this.popupSettings['view'] == 'popup'){
            this.itemUpdated.emit(true);
          }
          this.closeRevenueCode();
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
  closeRevenueCode(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting-revenue-code');
    let listSetting = data?data : {};
    listSetting['id'] = this.revenueCodeID
    this.shareData.setLocalData('list-setting-revenue-code',listSetting);
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.popupSettings.modalAdd.close();
    }else{
      this.router.navigate(['setting/ub-04-setup/revenue-codes']);
    }
  }
  getRevenueCodeData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getRevenueCodeListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          data['is_active'] = data['is_active'] == "1"?true : false; 
          this.revenueCodeForm.patchValue(data);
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
