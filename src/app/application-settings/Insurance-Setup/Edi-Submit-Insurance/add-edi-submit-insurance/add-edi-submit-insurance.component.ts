import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { SubmitInsurance } from 'src/app/shared/models/EdiSubmitInsurance/SubmitInsurance';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';

@Component({
  selector: 'app-add-edi-submit-insurance',
  templateUrl: './add-edi-submit-insurance.component.html',
  styleUrls: ['./add-edi-submit-insurance.component.css']
})
export class AddEdiSubmitInsuranceComponent implements OnInit,OnDestroy {

  @Input ('popupSettings') popupSettings:any = null;
  @Input ('view') view:string = 'template';
  @Output('InsuranceUpdated') InsuranceUpdated = new EventEmitter<any>();
  
  formSubmitted : boolean = false;
  clearingHouseList = [];
  modeParamSubscription;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  submitInsuranceID = '';
  @Input('InputFields') InputFields = [];
  @Output() ediSubmitInsuranceAdded = new EventEmitter<any>();
  isCPIDRequired : boolean = false;
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private claimScrubberService : ClaimScrubberService
  ) { }

  ngOnInit() {
    if(this.popupSettings){
      this.submitInsuranceID = this.popupSettings.id;
      this.view = 'popup';
      this.getClearingHouseList();
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.submitInsuranceID = p.get('id'); 
        this.getClearingHouseList();
      });
    }
    
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('edi-submit-list-setting');
      this.listSettingFlag = false;
    }

  }
  submitInsuranceForm = this.fb.group({
    id : ['' , []],
    clearing_house_id : ['' , [Validators.required]],
    submit_insurance_name : ['' , [Validators.required,NoWhitespaceValidator()]],
    payer_id : ['' , [Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]],
    phone_no : ['' , []],
    phone_ext : ['' , []],
    admission_date_required : ['' , []],
    anesthesia_by_mins : ['' , []],
    is_active : [true, []],
    CPID : ['',[]],
    institutional_cpid : ['',[Validators.maxLength(10)]]
  })
  get form(){
    return this.submitInsuranceForm.controls;
  }
  closeSubmitInsurance(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('edi-submit-list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.submitInsuranceID
    this.shareData.setLocalData('edi-submit-list-setting',listSetting);
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.popupSettings.modalAdd.close();
    }else{
      this.router.navigate(['setting/insurance-setup/edi-submit-insurance-listing']);
    }
  }

  beforeSaveSubmitInsurance(obj){
    if(obj['admission_date_required']){
      obj['admission_date_required'] = "true";
    }else{
      obj['admission_date_required'] = "false";

    }
    if(obj['anesthesia_by_mins']){
      obj['anesthesia_by_mins'] = "true";
    }else{
      obj['anesthesia_by_mins'] = "false";

    }
    if(obj['is_active']){
      obj['is_active'] = "true";
    }else{
      obj['is_active'] = "false";

    }
  }
  saveSubmitInsurance(){
    this.formSubmitted = true;
      console.log('Submit Insurance Form:',this.submitInsuranceForm.value);
    if(this.submitInsuranceForm.valid){
      var submitInsurance = Object.assign({},this.submitInsuranceForm.value);
      this.beforeSaveSubmitInsurance(submitInsurance);
      this.shareData.showHideLoader('show');
      this.settingService.saveEdiSubmitInsurance(submitInsurance).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
         
          if(this.view == 'popup'){
            this.ediSubmitInsuranceAdded.emit({
              InputFields:this.InputFields
            });

            this.InsuranceUpdated.emit(submitInsurance);
            if(this.popupSettings && this.popupSettings.modalAdd){
              this.popupSettings.modalAdd.close();
            }
          }else if(this.view=='template'){
            this.closeSubmitInsurance();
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

  getClearingHouseList(){
    this.settingService.getClearingHouseLookup({
      params : {
        cache : false,
        is_submitted_statement:0,
     }
     }).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.clearingHouseList = response.data;
          if(!this.submitInsuranceID){
            this.setDefault_Clearing_House();
          }else{
            this.getSubmitInsuranceData(this.submitInsuranceID);
          }
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }

  setDefault_Clearing_House(){
    var is_default = this.clearingHouseList.filter(p=>p.is_default == true);
    let id = '';
    if(is_default.length > 0){
      id = is_default[0].id;
      this.form.clearing_house_id.setValue(is_default[0].id);
      this.onChangeClearingHouse(id);
    }
    else if(this.clearingHouseList && this.clearingHouseList.length>0){
      id = this.clearingHouseList[0].id;
      this.form.clearing_house_id.setValue(this.clearingHouseList[0].id);
      this.onChangeClearingHouse(id);
    }
  }
  
  getSubmitInsuranceData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getEdiSubmitInsuranceListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data && response.data[0]){
          var data = response.data[0];
          var submitObj = new SubmitInsurance();
          this.submitInsuranceForm.patchValue(submitObj);
          var newSubmitInsurance = new SubmitInsurance(
            data.admission_date_required,
            data.anesthesia_by_mins,
            data.clearing_house_id,
            data.clearing_house_name,
            data.created,
            data.created_by,
            data.id,
            data.is_active,
            data.payer_id,
            data.phone_ext,
            data.phone_no,
            data.submit_insurance_name,
            data.updated,
            data.updated_by,
            data.CPID,
            data.institutional_cpid
          );
          this.submitInsuranceForm.patchValue(newSubmitInsurance);
          this.onChangeClearingHouse(newSubmitInsurance.clearing_house_id);
        }
        this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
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
  onChangeClearingHouse(id){
    let clearingHouse = this.clearingHouseList.filter(p=>p.id == id);
    this.submitInsuranceForm.get('payer_id').clearValidators();
    this.submitInsuranceForm.get('CPID').clearValidators();

    if(clearingHouse && clearingHouse.length>0){
      if(clearingHouse[0]['vendor'] && clearingHouse[0]['vendor'].toLocaleLowerCase() == 'emdeon'){
        this.submitInsuranceForm.get('CPID').setValidators([Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]);
        this.submitInsuranceForm.get('CPID').setErrors({required:true});
        this.isCPIDRequired = true;
      }else if(clearingHouse[0]['vendor'] && clearingHouse[0]['vendor'].toLocaleLowerCase() == 'waystar'){
        this.submitInsuranceForm.get('payer_id').setValidators([Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]);
        this.submitInsuranceForm.get('payer_id').setErrors({required:true});
        this.isCPIDRequired = false;
      }else{
        this.submitInsuranceForm.get('payer_id').setValidators([Validators.required,NoWhitespaceValidator(),Validators.maxLength(5)]);
        this.submitInsuranceForm.get('payer_id').setErrors({required:true});
        this.isCPIDRequired = false;
      }
    }else{
      this.submitInsuranceForm.get('payer_id').setValidators([Validators.required,NoWhitespaceValidator(),Validators.maxLength(5)]);
      this.submitInsuranceForm.get('payer_id').setErrors({required:true});
      this.isCPIDRequired = false;
    }
    this.submitInsuranceForm.get('CPID').updateValueAndValidity();
    this.submitInsuranceForm.get('payer_id').updateValueAndValidity();
  }
}
