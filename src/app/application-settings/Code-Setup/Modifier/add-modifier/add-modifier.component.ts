import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-modifier',
  templateUrl: './add-modifier.component.html',
  styleUrls: ['./add-modifier.component.css']
})
// export class Modifiers {
//   constructor(
//       public modifier_code:  string = "",
//       public id: string = "",
//       public is_active: string = "",
//       public description: string = "",
//   ){}

//   }

export class AddModifierComponent implements OnInit,OnDestroy {
  
  formSubmitted : boolean = false;
  modeParamSubscription;
  modifierID;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;


 constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {
  
   // var drugsObj = new Modifiers();
   // this.modifiersForm.patchValue(drugsObj);
   
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
     
      this.modifierID = p.get('id') 
      if(this.modifierID && this.modifierID!=null && this.modifierID!=''){
        this.form.modifier_code.disable();
        this.getModifierData(this.modifierID);
      }     
    })    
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
  modifiersForm = this.fb.group({
    id : ['' , []],
    modifier_code : ['' , [Validators.required,Validators.maxLength(2),NoWhitespaceValidator()]],
    description : ['' , [Validators.required,NoWhitespaceValidator()]],
    is_active : [true , []],
    
  });
 

  get form(){
    return this.modifiersForm.controls;
  }
  beforeSaveDrugs(obj){
    if(obj.is_active==true){
      obj.is_active = "true"
    }else{
      obj.is_active = "false"

    }
  }
  saveModifiers(){
    this.formSubmitted = true;
    if(this.modifiersForm.valid){
      var modifierssObj = Object.assign({},this.modifiersForm.getRawValue());
      this.beforeSaveDrugs(modifierssObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveModifiers(modifierssObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.resetServiceCache(api_params.GET_MODIFIER_LOOKUP_URL,true);
          this.shareData.showHideLoader('hide');
          this.closeModifiers();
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
  closeModifiers(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.modifierID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/code-setup/modifiers']);
  }
  getModifierData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getModifiersListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
       //   var Modifiers = new Modifiers();
          this.modifiersForm.patchValue(data);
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
