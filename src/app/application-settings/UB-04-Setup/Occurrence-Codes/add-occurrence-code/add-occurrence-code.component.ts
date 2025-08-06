import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-occurrence-code',
  templateUrl: './add-occurrence-code.component.html',
  styleUrls: ['./add-occurrence-code.component.css']
})
export class AddOccurrenceCodeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  occurrenceCodeID;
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
      this.occurrenceCodeID = this.popupSettings.user; 
    }else if(this.popupSettings && this.popupSettings.view =='template'){
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.occurrenceCodeID = p.get('id')    
      })
    }

    if(this.occurrenceCodeID && this.occurrenceCodeID!=null && this.occurrenceCodeID!=''){
      this.getOccurrenceCodeData(this.occurrenceCodeID);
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
  occurrenceCodesForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,Validators.maxLength(2),NoWhitespaceValidator()]],
    description : ['' , []],
    is_active : [true , []],
    
  });
 

  get form(){
    return this.occurrenceCodesForm.controls;
  }
  
  saveOccurrenceCodes(){
    this.formSubmitted = true;
    let data:any = this.occurrenceCodesForm.getRawValue();
    if(this.occurrenceCodesForm.valid){
      var occurrenceCodeObj = Object.assign({},this.occurrenceCodesForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveOccurrenceCodes(occurrenceCodeObj).subscribe(res=>{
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
            this.closeOccurrenceCodes();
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
  closeOccurrenceCodes(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.occurrenceCodeID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/ub-04-setup/occurrence-codes']);
  }
  getOccurrenceCodeData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getOccurrenceCodesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.occurrenceCodesForm.patchValue(data);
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
