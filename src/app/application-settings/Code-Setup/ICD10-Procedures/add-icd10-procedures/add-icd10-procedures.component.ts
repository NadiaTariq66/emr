import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Diagnosis } from 'src/app/shared/models/Diagnosis/Diagnosis';
import { ICD10Procedures } from 'src/app/shared/models/ICD10Procedures/ICD10Procedures';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceWithDotMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-icd10-procedures',
  templateUrl: './add-icd10-procedures.component.html',
  styleUrls: ['./add-icd10-procedures.component.css']
})
export class AddICD10ProcedureComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Output('popupResults') popupResults:EventEmitter<any> = new EventEmitter(); 

  formSubmitted : boolean = false;
  modeParamSubscription;
  ICD10ProceduresID = '';
  alphaNumericPatterns = alphaNumericSpaceWithDotMask();
  listSettingFlag = false;
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter 

  ) { }

  ngOnInit() {
    var icd10Procedures = new ICD10Procedures();
    this.ICD10ProceduresForm.patchValue(icd10Procedures);
    if(this.popupSettings && this.popupSettings.view=='popup'){
      if(this.popupSettings && this.popupSettings.itemId){
        this.ICD10ProceduresID = this.popupSettings.itemId;
      }
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.ICD10ProceduresID = p.get('id'); 
      });
    }
    // console.log('this.ICD10ProceduresID ---',this.ICD10ProceduresID);
    if(this.ICD10ProceduresID && this.ICD10ProceduresID !=null && this.ICD10ProceduresID!=''){
      this.ICD10ProceduresForm.get('code').disable();
      this.getICD10ProceduresData(this.ICD10ProceduresID);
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
  ICD10ProceduresForm = this.fb.group({
    id : ['' , []],
    code : ['' , [Validators.required,Validators.maxLength(7),Validators.minLength(3),NoWhitespaceValidator()]],
    description : ['' , [Validators.required,NoWhitespaceValidator()]],
    alternate_description : ['' , [Validators.required,NoWhitespaceValidator()]],
    effective_end_date : ['' , []],
    effective_start_date : ['' , [Validators.required]],
    is_active : ['' , []],
    
  })
  get form(){
    return this.ICD10ProceduresForm.controls;
  }
  beforeSaveICD10Procedures(obj){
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
  }
  saveICD10Procedures(){
    this.formSubmitted = true;
    let data:any = this.ICD10ProceduresForm.getRawValue();
    if(this.ICD10ProceduresForm.valid){
      var icd10Obj = Object.assign({},this.ICD10ProceduresForm.getRawValue());
      this.beforeSaveICD10Procedures(icd10Obj);
      this.shareData.showHideLoader('show');
      this.settingService.saveICD10Procedure(icd10Obj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            this.popupResults.emit({
              updated_name : data['code'],
              updated_description : data['description']
            });
            this.popupSettings.modalAdd.close();
          }else{
            this.closeICD10Procedures();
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
    console.log('ICD 10 Form:',this.ICD10ProceduresForm);
  }
  closeICD10Procedures(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.ICD10ProceduresID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/code-setup/icd10procedures']);
  }
  getICD10ProceduresData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getICD10ProcedureListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          var icd10Procedures = new ICD10Procedures();
          this.ICD10ProceduresForm.patchValue(icd10Procedures);
          var newICD10Procedures = new ICD10Procedures(
            data.created,
            data.created_by,
            data.effective_end_date,
            data.effective_start_date,
            data.code,
            data.description,
            data.alternate_description,
            data.id,
            data.is_active,
            data.is_icd10,
            data.updated,
            data.updated_by,
          );
           this.ICD10ProceduresForm.patchValue(newICD10Procedures);
           if(newICD10Procedures.effective_end_date == "0000-00-00"){
            newICD10Procedures.effective_end_date = null;
           }
           if(newICD10Procedures.effective_start_date == "0000-00-00"){
            newICD10Procedures.effective_start_date = null;


          }
          this.form.effective_end_date.patchValue(this.dateParser.parse(newICD10Procedures.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(newICD10Procedures.effective_start_date));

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
