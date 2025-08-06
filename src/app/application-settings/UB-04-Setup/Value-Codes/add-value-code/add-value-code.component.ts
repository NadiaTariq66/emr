import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-value-code',
  templateUrl: './add-value-code.component.html',
  styleUrls: ['./add-value-code.component.css']
})
export class AddValueCodeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  valueCodeID;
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
      this.valueCodeID =this.popupSettings.user; 
    }else if(this.popupSettings && this.popupSettings.view =='template'){
        this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.valueCodeID = p.get('id');    
      })
    }

    if(this.valueCodeID && this.valueCodeID!=null && this.valueCodeID!=''){
      this.getValueCodeData(this.valueCodeID);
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
  valueCodesForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,Validators.maxLength(2),NoWhitespaceValidator()]],
    description : ['' , []],
    amount : ['' , []],
    is_active : [true , []],
    
  });
 

  get form(){
    return this.valueCodesForm.controls;
  }
  
  saveValueCodes(){
    this.formSubmitted = true;
    let data:any = this.valueCodesForm.getRawValue();
    if(this.valueCodesForm.valid){
      var valueCodeObj = Object.assign({},this.valueCodesForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveValueCodes(valueCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            this.codeUpdated.emit({
              updated_name : data['code'],
              updated_description : data['description'],
              amount : data['amount']
            });
            this.popupSettings.modalAdd.close();
          }else {
            this.closeValueCodes();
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
  closeValueCodes(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.valueCodeID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/ub-04-setup/value-codes']);
  }
  getValueCodeData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getValueCodesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.valueCodesForm.patchValue(data);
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
