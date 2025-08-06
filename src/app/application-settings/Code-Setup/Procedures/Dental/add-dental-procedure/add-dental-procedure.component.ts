import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Validators, FormBuilder } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Procedure } from 'src/app/shared/models/Procedure/Procedure';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { DentalProcedure } from 'src/app/shared/models/Procedure/DentalProcedure';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-dental-procedure',
  templateUrl: './add-dental-procedure.component.html',
  styleUrls: ['./add-dental-procedure.component.css']
})
export class AddDentalProcedureComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  procedureID;
  selectedIndex = -1;
  modifierList = [];
  serviceTypeList = [];
  dentalCategoryList = [];
  alphaNumericPatterns = alphaNumericMask();
  listSettingFlag = false;
   /*****************To Display Component in Popup*****************************/
  @Input ('popupSettings') popupSettings:any = null;
  view:string = 'template';
  @Output() procedureAdded = new EventEmitter<any>();
  /*************************************************************************/

  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
  ) { }

  ngOnInit() {
    
    this.getDentalCategoryUtilities();
    this.getModifierLookup();
    var proObj = new DentalProcedure();
    this.dentalProcedureForm.patchValue(proObj);
   /*****************To Display Component in Popup*****************************/
    if(this.popupSettings){
      this.procedureID = this.popupSettings.procedure;
      this.view = 'popup';
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
     
        this.procedureID = p.get('id') 
        if(this.procedureID && this.procedureID!=null && this.procedureID!=''){
          this.dentalProcedureForm.get('dental_code').disable();
        }
      })

    }


    if(this.procedureID && this.procedureID!=null && this.procedureID!=''){
      this.getProcedureData(this.procedureID);
      
    }
  /*************************************************************************/

   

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
  dentalProcedureForm = this.fb.group({
    id : ['' , []],
    dental_code : ['' , [Validators.required,Validators.maxLength(5)]],
    short_description : ['' , [Validators.required,NoWhitespaceValidator()]],
    long_description  : ['' , [Validators.required,,NoWhitespaceValidator()]],
    type_of_service_id : ['',[]],
    non_specific_description : ['' , []],
    effective_end_date : ['' , []],
    effective_start_date : ['' , [Validators.required]],
    default_modifier : ['' , []],
    is_custom_code : ['' , []],
    is_referral_required : ['' , []],
    is_bill_to_patient : ['' , []],
    is_non_specific : ['' , []],
    is_active : ['' , []],
    category_id : ['',[Validators.required]],
    adjust_balance : [false , []],
    family_planning : [false , []],
    pos_code : [null , [NoWhitespaceValidator()]],
    is_exclude_edi : [false , []],
  })
  get form(){
    return this.dentalProcedureForm.controls;
  }
  beforeSaveProcedure(obj){
    if(obj.effective_start_date){
      obj.effective_start_date = this.dateParser.format(obj.effective_start_date);
      obj.effective_start_date = convertDate(obj.effective_start_date);
    }else{
      obj.effective_start_date = "";
    }
    if(obj.effective_end_date){
      obj.effective_end_date = this.dateParser.format(obj.effective_end_date);
      obj.effective_end_date = convertDate(obj.effective_end_date);
    }else{
      obj.effective_end_date = "";
    }
    if(obj.is_active==true){
      obj.is_active = "true"
    }else if(obj.is_active==false){
      obj.is_active = "false"

    }
    if(obj.is_non_specific==true){
      obj.is_non_specific = "true"
    }else{
      obj.is_non_specific = "false"

    }
    if(obj.is_bill_to_patient==true){
      obj.is_bill_to_patient = "true"
    }else{
      obj.is_bill_to_patient = "false"

    }
    if(obj.is_referral_required==true){
      obj.is_referral_required = "true"
    }else{
      obj.is_referral_required = "false"

    }
    if(obj.is_custom_code==true){
      obj.is_custom_code = "true"
    }else{
      obj.is_custom_code = "false"

    }
    if(obj.default_modifier){
      
      var modifierArr = [];
      for(let i=0; i<obj.default_modifier.length;i++){
        if(obj.default_modifier[i].id){
          modifierArr.push(obj.default_modifier[i].id);

        }else{
          modifierArr.push(obj.default_modifier[i]);

        }

      }
      // obj.default_modifier.foreach(obj=>{
      //   modifierArr.push(obj.id);
      // });
      obj.default_modifier = modifierArr.toString();
    }
    if(!obj.type_of_service_id){
      obj.type_of_service_id = '';
    }
    if(obj['short_description']){
      obj['short_description'] = obj['short_description'].trim();
    }
    if(obj['long_description']){
      obj['long_description'] = obj['long_description'].trim();
    }
   
  }
  saveProcedure(){
    this.formSubmitted = true;
    if(this.dentalProcedureForm.valid){

      //Get Raw Value is used to get disable value 
      var procedureObj = Object.assign({},this.dentalProcedureForm.getRawValue());
      this.beforeSaveProcedure(procedureObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveDentalProcedure(procedureObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          
          this.toasterService.success(response.msg);
          if(response.data){
            if(response.data['AdminDentalCode']){
              var data = response.data['AdminDentalCode'];
              this.procedureID = data.id;

              if(this.view=='popup'){
                this.procedureAdded.emit(response.data);
  
              }else if(this.view=='template'){
                this.closeProcedure();
              }
            }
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
    console.log('Procedure Form:',this.dentalProcedureForm);
  }
  closeProcedure(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.procedureID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/code-setup/procedures/dental']);
  }
  getProcedureData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getDentalProcedureListing(paramObj).subscribe(res=>{
      
      var response = res['response'];
      if(response.code==0){
          if(response.data){
            var data = response.data;
            if(data.default_modifier){
              data.default_modifier =  data.default_modifier.split(',');
            }
            
          var pro = new DentalProcedure();
          this.dentalProcedureForm.patchValue(pro);
          var newProcedure = new DentalProcedure(
          data.dental_code,
          data.created,
          data.created_by,
          data.default_modifier,
          data.effective_end_date,
          data.effective_start_date,
          data.id,
          data.is_active,
          data.is_bill_to_patient,
          data.is_custom_code,
          data.is_non_specific,
          data.is_referral_required,
          data.non_specific_description,
          data.long_description,
          data.short_description,
          data.updated,
          data.updated_by,
          data.type_of_service_id,
          data.category_id,
          data.adjust_balance,
          data.family_planning,
          data.pos_code,
          data.is_exclude_edi
          );
          if(newProcedure.type_of_service_id=="0"){
            newProcedure.type_of_service_id = null;
          }
          if(newProcedure.category_id=="0"){
            newProcedure.category_id = null;
          }
           this.dentalProcedureForm.patchValue(newProcedure);
           if(newProcedure.effective_end_date == "0000-00-00"){
             newProcedure.effective_end_date = null;
           }
           if(newProcedure.effective_start_date == "0000-00-00"){
            newProcedure.effective_start_date = null;
           }
           
          this.form.effective_end_date.patchValue(this.dateParser.parse(newProcedure.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(newProcedure.effective_start_date));
          }
          this.form.is_exclude_edi.setValue(data.is_exclude_edi);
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
  
 
  
  getModifierLookup(){
    this.settingService.getModifierLookup({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.modifierList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getDentalCategoryUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getDentalCategoryList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.dentalCategoryList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  customSearchFn(term: string, item) {
    term = term.toLowerCase();
    return item.id.toLowerCase().indexOf(term) > -1 || item.name.toLowerCase().indexOf(term)>-1;
  }
}
