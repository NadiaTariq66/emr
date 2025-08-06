import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Validators, FormBuilder } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Procedure } from 'src/app/shared/models/Procedure/Procedure';
import { Observable, Subject, merge, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-procedure',
  templateUrl: './add-procedure.component.html',
  styleUrls: ['./add-procedure.component.css']
})
export class AddProcedureComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  modeParamSubscription;
  procedureID;
  ndcList = [];
  selectedIndex = -1;
  ndcSearchField = "";
  localFilterParams = ['ndc_code','proprietary_name','generic_name'];
  modifierList = [];
  alphaNumericPatterns = alphaNumericMask();
  listSettingFlag = false;
   /*****************To Display Component in Popup*****************************/
  @Input ('popupSettings') popupSettings:any = null;
  editFormState : boolean = false;
  view:string = 'template';
  @Output() procedureAdded = new EventEmitter<any>();
  current_practice;
  codeGroupList = [];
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
    this.current_practice = localStorage.getItem('current_practice_id');
    this.getCodeGroupList();
    this.getCodeCategoryList();
    this.subscribeDentalPracticeStatus();
    this.getModifierLookup();
    var proObj = new Procedure();
    this.procedureForm.patchValue(proObj);

   /*****************To Display Component in Popup*****************************/

    if(this.popupSettings){
      this.procedureID = this.popupSettings.procedure;
      this.view = 'popup';
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
     
        this.procedureID = p.get('id') 
        if(this.procedureID && this.procedureID!=null && this.procedureID!=''){
          this.editFormState = true;
          this.procedureForm.get('cpt_code').disable();
        }else{
          this.editFormState = false;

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
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  procedureForm = this.fb.group({
    id : ['' , []],
    cpt_code : ['' , [Validators.required,Validators.maxLength(5)]],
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
    revenue_code: ['',[]],
    // revenue_code_description : ['',[]]
    adjust_balance : [false , []],
    family_planning : [false , []],
    pos_code : [null , [NoWhitespaceValidator()]],
    force_paper : [false , []],
    is_exclude_edi : [false , []],
    pseudo_code : ['' , [Validators.maxLength(7)]],
    cpt_code_category_id : [null, []],
    cpt_code_group_id : [null, []],
  })
  get form(){
    return this.procedureForm.controls;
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
    if(obj['revenue_code'] && obj['revenue_code'].length>0){
      obj['revenue_code'] = JSON.stringify(obj['revenue_code']);
    }else{
      obj['revenue_code'] = "";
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
    if(this.procedureForm.valid){

      //Get Raw Value is used to get disable value 
      var procedureObj = Object.assign({},this.procedureForm.getRawValue());
      this.beforeSaveProcedure(procedureObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveProcedure(procedureObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          
          this.toasterService.success(response.msg);
          if(response.data){
            if(response.data['AdminCptCode']){
              var data = response.data['AdminCptCode'];
              this.procedureID = data.id;

              if(this.view=='popup'){
                this.procedureAdded.emit(response.data);
  
              }else if(this.view=='template' && this.editFormState==true){
                this.closeProcedure();
              }else if(this.view=='template' && !this.editFormState){
                this.router.navigate(['setting/code-setup/procedures/professional/edit'], { queryParams: { id: data.id } });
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
    console.log('Procedure Form:',this.procedureForm);
  }
  closeProcedure(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.procedureID
    this.shareData.setLocalData('list-setting',listSetting);
    if(this.isDentalEnabled){
      this.router.navigate(['setting/code-setup/procedures/professional']);
    }else{
      this.router.navigate(['setting/code-setup/procedures']);
    }
  }
  getProcedureData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getProcedureListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          if(response.data['cpt_code']){
            var data = response.data['cpt_code'];
            if(data.default_modifier){
              data.default_modifier =  data.default_modifier.split(',');
            }
            
            var pro = new Procedure();
            this.procedureForm.patchValue(pro);
            var newProcedure = new Procedure(
              data.cpt_code,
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
              data.non_specific_description,
              data.is_referral_required,
              data.long_description,
              data.short_description,
              data.updated,
              data.updated_by,
              data.type_of_service_id,
              data.revenue_code,
              // data.revenue_code_description,
              data.adjust_balance,
              data.family_planning,
              data.pos_code,
              data.force_paper,
              data.is_exclude_edi,
              data.pseudo_code,
              data.cpt_code_category_id ,
              data.cpt_code_group_id     
            );
            if(newProcedure.revenue_code){
              newProcedure.revenue_code = JSON.parse(newProcedure.revenue_code);
            }
            if(newProcedure.type_of_service_id=="0"){
              newProcedure.type_of_service_id = null;
            }
            this.procedureForm.patchValue(newProcedure);
          if(newProcedure.effective_end_date == "0000-00-00"){
             newProcedure.effective_end_date = null;
           }
           if(newProcedure.effective_start_date == "0000-00-00"){
            newProcedure.effective_start_date = null;
           }
           
          this.form.effective_end_date.patchValue(this.dateParser.parse(newProcedure.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(newProcedure.effective_start_date));
          }
          if(response.data['ndc_codes']){
            this.ndcList = response.data['ndc_codes'];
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
  newNDCAdded(event){
    console.log('NDC added:',event);
    var cptID = event;
    this.getProcedureData(cptID);

  }
  deleteNDC(id){
    var paramObj = {params : {id : id}}
    this.shareData.showHideLoader('show');
    this.settingService.removeCPTNDC(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.getProcedureData(this.procedureID);
        this.toasterService.success(response.msg);
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);

    });
  }
  clearKeywordSearch(){
    this.ndcSearchField="";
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
  /*service_type_focus$ = new Subject<string>();

  clearLookup(val,instanceRef,controlName){
      
    setTimeout(() => {
      var value = this.procedureForm.controls[controlName].value;
      if(typeof(value)=='object'){
    
      }else if((typeof value=='string'||typeof value=='undefined') && this.procedureForm.controls[controlName].dirty){
        
        instanceRef.dismissPopup();
        this.procedureForm.controls[controlName].setValue('');
      }
    }, 200); 
  }
  serviceTypeCodeSearch = (text$: Observable<string>) =>{
    const debouncedText$ = text$.pipe(debounceTime(200),distinctUntilChanged());
    const inputFocus$ = this.service_type_focus$;
    return merge(debouncedText$, inputFocus$).pipe(
      map(term => (term === '' ? this.serviceTypeList
        : this.serviceTypeList.filter(v => v.title.toLowerCase().indexOf(term.toLowerCase()) > -1)).slice(0, 10))
    );
  }
  clearLookupSearch(form , ctrlName , ctrl = ''){
    form.controls[ctrlName].setValue('');
    if(ctrl!=''){
     form.controls[ctrl].setValue('');

    }
  }
  formatter = (x) =>{
    //console.log('Foor:',x);
    if(x){
      if(x.title){
        return  x.title;
      }else{
        return  x;
      }
    }
    return "";
  } */
  clearServiceSelector(){
    console.log('Service Selector:',this.procedureForm.value);
  }
  customSearchFn(term: string, item) {
    term = term.toLowerCase();
    return item.id.toLowerCase().indexOf(term) > -1 || item.name.toLowerCase().indexOf(term)>-1;
  }
  /********************************************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
********************************************************************************/
isdentalEnableSubscription:Subscription = null;
isDentalEnabled : boolean = false;
subscribeDentalPracticeStatus(){
  this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
    this.isDentalEnabled = dentalStatus;
  });
}
/******************************************************/

customCodeCheckboxChange(){
    if(this.form.is_custom_code.value){
      this.form.pseudo_code.setValidators([Validators.required,Validators.maxLength(7)]);
      this.form.pseudo_code.setErrors({required : true});
      this.form.pseudo_code.updateValueAndValidity();
   }else{
      this.form.pseudo_code.clearValidators();
      this.form.pseudo_code.updateValueAndValidity();
   }
}

codeCategoryList=[];
 getCodeCategoryList(){
    this.settingService.getCodeCategoryLookup({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.codeCategoryList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getCodeGroupList(){
    this.settingService.getCodeGroupLookup({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.codeGroupList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
}
