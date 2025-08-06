import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-condition-code',
  templateUrl: './add-condition-code.component.html',
  styleUrls: ['./add-condition-code.component.css']
})
export class AddConditionCodeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  conditionCodeID;
  alphaNumericPatterns = alphaNumericMask();
  listSettingFlag = false;

  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Output('codeUpdated') codeUpdated = new EventEmitter<any>();
 constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {

    if(this.popupSettings && this.popupSettings.view=='popup' && this.popupSettings.user){
      this.conditionCodeID = this.popupSettings.user; 
    }else if(this.popupSettings && this.popupSettings.view =='template'){
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.conditionCodeID = p.get('id')      
      })
    }
    
    if(this.conditionCodeID && this.conditionCodeID!=null && this.conditionCodeID!=''){
      this.getConditionCodeData(this.conditionCodeID);
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  conditionCodesForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,Validators.maxLength(2),NoWhitespaceValidator()]],
    description : ['' , []],
    is_active : [true , []],
    
  });
 

  get form(){
    return this.conditionCodesForm.controls;
  }
  
  saveConditionCodes(){
    this.formSubmitted = true;
    let data:any = this.conditionCodesForm.getRawValue();
    if(this.conditionCodesForm.valid){
      var conditionCodeObj = Object.assign({},this.conditionCodesForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveConditionCodes(conditionCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            this.codeUpdated.emit({
              updated_name : data['code'],
              updated_description : data['description']
            });
            this.popupSettings.modalAdd.close();
          }else {
            this.closeConditionCodes();
          }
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
  closeConditionCodes(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.conditionCodeID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/ub-04-setup/condition-codes']);
  }
  getConditionCodeData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getConditionCodesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.conditionCodesForm.patchValue(data);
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
