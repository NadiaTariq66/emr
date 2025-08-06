import { Component, OnInit, OnDestroy, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { EligibilityInsurance } from 'src/app/shared/models/EdiEligibilityInsurance/EdiEligibilityInsurance';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';


@Component({
  selector: 'app-edi-eligibility-insurance-add',
  templateUrl: './edi-eligibility-insurance-add.component.html',
  styleUrls: ['./edi-eligibility-insurance-add.component.css']
})
export class EdiEligibilityInsuranceAddComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = null;
  @Input('view') view:string = 'template';
  @Output('InsuranceUpdated') InsuranceUpdated = new EventEmitter<any>();
  
  formSubmitted : boolean = false;
  clearingHouseList = [];
  modeParamSubscription;
  eligibilityInsuranceID;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  isEMDEONClearingHouse = false;
  constructor(  
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService) { }

  ngOnInit() {
    if(this.popupSettings){
      this.eligibilityInsuranceID = this.popupSettings.id;
      this.view = 'popup';
      this.getClearingHouseList();
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.eligibilityInsuranceID = p.get('id'); 
        this.getClearingHouseList();
      });
    }

  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('edi-eligibility-list-setting');
      this.listSettingFlag = false;
    }
  }
  eligibilityInsuranceForm = this.fb.group({
    id : ['' , []],
    clearing_house_id : ['' , [Validators.required]],
    eligibility_insurance_name : ['' , [Validators.required,NoWhitespaceValidator()]],
    payer_id : ['' , [Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]],
    CPID : ['' , []],
    phone_no : ['' , []],
    phone_ext : ['' , []],
    is_subscriber : ['' , []],
    is_dependent : ['' , []],
    tax_id : [false , []],
    is_active : [true , []],
  })
  get form(){
    return this.eligibilityInsuranceForm.controls;
  }
  beforeSaveEligibilityInsurance(obj){
    if(obj['is_dependent']){
      obj['is_dependent'] = "true";
    }else{
      obj['is_dependent'] = "false";

    }
    if(obj['is_subscriber']){
      obj['is_subscriber'] = "true";
    }else{
      obj['is_subscriber'] = "false";
    }
    if(obj['is_active']){
      obj['is_active'] = "true";
    }else{
      obj['is_active'] = "false";

    }
  }

  saveEligibilityInsurance(){

    this.formSubmitted = true;
      console.log('Submit Edi Eligibility Insurance Form:',this.eligibilityInsuranceForm.value);
    if(this.eligibilityInsuranceForm.valid){


     var eligibilityInsurance = Object.assign({},this.eligibilityInsuranceForm.value);
     this.beforeSaveEligibilityInsurance(eligibilityInsurance);
     this.shareData.showHideLoader('show');
      this.settingService.saveEdiEligibilityInsurance(eligibilityInsurance).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          // this.router.navigate(['setting/insurance-setup/edi-eligibility-insurance-listing']);
          if(this.view == 'popup'){
            this.InsuranceUpdated.emit(eligibilityInsurance);
            if(this.popupSettings && this.popupSettings.modalAdd){
              this.popupSettings.modalAdd.close();
            }
          }else if(this.view=='template'){
            this.closeEdiEligibilityForm();
          }
          this.toasterService.success(response.msg);
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.error);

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
          if(!this.eligibilityInsuranceID){
            this.setDefault_Clearing_House();
          }else{
            this.getEligibilityInsuranceData(this.eligibilityInsuranceID);
          }
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }

  setDefault_Clearing_House(){
    var is_default = this.clearingHouseList.filter(p=>p.is_default == true);
    if(is_default.length > 0){
      this.form.clearing_house_id.setValue(is_default[0].id);
      this.selectClearingHouse(is_default[0].id);
    }
    else if(this.clearingHouseList && this.clearingHouseList.length>0){
      this.form.clearing_house_id.setValue(this.clearingHouseList[0].id);
      this.selectClearingHouse(this.clearingHouseList[0].id);
    }
  }
  selectClearingHouse(clearing_house_id) {
    let clearingHouse = this.clearingHouseList.filter(obj => obj.id == clearing_house_id);
    this.form.payer_id.clearValidators();
    this.form.CPID.clearValidators();
    if(clearingHouse && clearingHouse.length>0){
      if(clearingHouse[0]['vendor'] && clearingHouse[0]['vendor'].toLocaleLowerCase() == 'emdeon') {
        this.isEMDEONClearingHouse = true;
        this.form.CPID.setValidators([Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]);
        this.form.CPID.setErrors({required:true});
      }else if(clearingHouse[0]['vendor'] && clearingHouse[0]['vendor'].toLocaleLowerCase() == 'waystar'){
        this.isEMDEONClearingHouse = false;
        this.form.payer_id.setValidators([Validators.required,Validators.maxLength(10),NoWhitespaceValidator()]);
        this.form.payer_id.setErrors({required:true});
      }else{
        this.isEMDEONClearingHouse = false;
        this.form.payer_id.setValidators([Validators.required,Validators.maxLength(5),NoWhitespaceValidator()]);
        this.form.payer_id.setErrors({required:true});
      }
      
    }else{
      this.isEMDEONClearingHouse = false;
      this.form.payer_id.setValidators([Validators.required,Validators.maxLength(5),NoWhitespaceValidator()]);
      this.form.payer_id.setErrors({required:true});
    }
    this.form.CPID.updateValueAndValidity();
    this.form.payer_id.updateValueAndValidity();
  }
  closeEdiEligibilityForm(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('edi-eligibility-list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.eligibilityInsuranceID
    this.shareData.setLocalData('edi-eligibility-list-setting',listSetting);
     if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      this.popupSettings.modalAdd.close();
    }else{
      this.router.navigate(['/setting/insurance-setup/edi-eligibility-insurance-listing']);
    }
  }
  getEligibilityInsuranceData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getEdiEligibilityInsuranceListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data && response.data[0]) {
          var data = response.data[0];
          var submitObj = new EligibilityInsurance();
          this.eligibilityInsuranceForm.patchValue(submitObj);
          var newEligibilityInsurance = new EligibilityInsurance(
            data.clearing_house_id,
            data.clearing_house_name, 
            data.created,
            data.created_by,
            data.id,
            data.is_active,
            data.is_dependent,
            data.is_subscriber,
            data.payer_id,
            data.phone_ext,
            data.tax_id,
            data.phone_no,
            data.eligibility_insurance_name,
            data.updated,
            data.updated_by,
            data.CPID,
          );
          this.eligibilityInsuranceForm.patchValue(newEligibilityInsurance);
          this.selectClearingHouse(data.clearing_house_id);
          this.shareData.showHideLoader('hide');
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
}
