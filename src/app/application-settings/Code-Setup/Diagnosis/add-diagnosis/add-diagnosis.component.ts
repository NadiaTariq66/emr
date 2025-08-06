import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Diagnosis } from 'src/app/shared/models/Diagnosis/Diagnosis';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceWithDotMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-diagnosis',
  templateUrl: './add-diagnosis.component.html',
  styleUrls: ['./add-diagnosis.component.css']
})
export class AddDiagnosisComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = {};
  @Output('popupResults') popupResults:EventEmitter<any> = new EventEmitter(); 

  formSubmitted : boolean = false;
  modeParamSubscription;
  diagnosisID = '';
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
    var diagnosis = new Diagnosis();
    this.diagnosisForm.patchValue(diagnosis);
    if(this.popupSettings && this.popupSettings.view=='popup'){
      if(this.popupSettings && this.popupSettings.itemId){
        this.diagnosisID = this.popupSettings.itemId;
      }
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.diagnosisID = p.get('id'); 
      });
    }
    // console.log('this.diagnosisID ---',this.diagnosisID);
    if(this.diagnosisID && this.diagnosisID !=null && this.diagnosisID!=''){
      this.diagnosisForm.get('icd10_code').disable();
      this.getDiagnosisData(this.diagnosisID);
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
  diagnosisForm = this.fb.group({
    id : ['' , []],
    icd10_code : ['' , [Validators.required,Validators.maxLength(11),Validators.minLength(3),NoWhitespaceValidator()]],
    icd10_short_description : ['' , [Validators.required,NoWhitespaceValidator()]],
    icd10_long_description : ['' , [Validators.required,NoWhitespaceValidator()]],
    effective_end_date : ['' , []],
    effective_start_date : ['' , [Validators.required]],
    is_active : ['' , []],
    
  })
  get form(){
    return this.diagnosisForm.controls;
  }
  beforeSaveDiagnosis(obj){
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
  saveDiagnosis(){
    this.formSubmitted = true;
    if(this.diagnosisForm.valid){
      var diagnosisObj = Object.assign({},this.diagnosisForm.getRawValue());
      this.beforeSaveDiagnosis(diagnosisObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveDiagnosis(diagnosisObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            this.popupResults.emit(response);
          }else{
            this.closeDiagnosis();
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
    console.log('Diagnosis Form:',this.diagnosisForm);
  }
  closeDiagnosis(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.diagnosisID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/code-setup/diagnosis']);
  }
  getDiagnosisData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getDiagnosisListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          var diagnosis = new Diagnosis();
          this.diagnosisForm.patchValue(diagnosis);
          var newDiagnosis = new Diagnosis(
            data.created,
            data.created_by,
            data.effective_end_date,
            data.effective_start_date,
            data.icd10_code,
            data.icd10_long_description,
            data.icd10_short_description,
            data.id,
            data.is_active,
            data.is_icd10,
            data.updated,
            data.updated_by,
          );
           this.diagnosisForm.patchValue(newDiagnosis);
           if(newDiagnosis.effective_end_date == "0000-00-00"){
            newDiagnosis.effective_end_date = null;
           }
           if(newDiagnosis.effective_start_date == "0000-00-00"){
            newDiagnosis.effective_start_date = null;


          }
          this.form.effective_end_date.patchValue(this.dateParser.parse(newDiagnosis.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(newDiagnosis.effective_start_date));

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
