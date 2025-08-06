import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators, FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService, api_params, NoWhitespaceValidator } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
@Component({
  selector: 'app-add-medicare-fqhc-pps',
  templateUrl: './add-medicare-fqhc-pps.component.html',
  styleUrls: ['./add-medicare-fqhc-pps.component.css']
})
export class AddMedicareFQHCPPSComponent implements OnInit, OnDestroy {
  modeParamSubscription;
  medicareCodeID;
  formSubmitted: boolean = false;
  listSettingFlag = false;
  searchLocationKey: string = "";
  searchENMKey: string = "";
  filterLocationParams = ['name'];
  filterENMParams = ['CPT_CODE', 'title'];
  locationList = [];
  ENM_Codes: any;
  checkAllFlag: boolean = false;
  checkAllENMFlag: boolean = false;
  allMedicareFqhcList = [];
  pps_rates_data;
  locationsAndENMs : any = [{locationChecked : [],ENMChecked : []}];
  associativeLocations = [];
  associativeENMs = [];
  modifierList = [];
  saveBtnClickEvt = new Date();
  @Input('popupSettings') popupSettings: any = { view: 'template' };
  @Output('medicareFQHCPpsUpdated') medicareFQHCPpsUpdated = new EventEmitter();
  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private toasterService: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private shareData: ShareDataService,
    private dateParser: NgbDateParserFormatter,
  ) { }

  ngOnInit() {
    this.getModifierLookup();
    if (this.popupSettings && this.popupSettings['view'] == 'popup') {
      this.medicareCodeID = '';
      if (this.popupSettings && this.popupSettings['id']) {
        this.medicareCodeID = this.popupSettings['id'];
      }
      if (this.medicareCodeID && this.medicareCodeID != null && this.medicareCodeID != '') {
        this.getMedicareCodeData(this.medicareCodeID);
      }
    } else {
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p => {
        this.medicareCodeID = p.get('id');
        if (this.medicareCodeID && this.medicareCodeID != null && this.medicareCodeID != '') {
          this.getMedicareCodeData(this.medicareCodeID);
        }
      });
    }
   if(!this.medicareCodeID){
      this.searchLocations();
      this.getEnmCodes();
    }
  }

  ngOnDestroy() {
    if (this.modeParamSubscription) {
      this.modeParamSubscription.unsubscribe();
    }
    if (!this.listSettingFlag) {
      this.shareData.clearLocalData('medicare-fqhc-pps-list-setting');
      this.listSettingFlag = false;
    }
  }
  MedicareCodeForm = this.fb.group({
    id : ['',[]],
    name: ['', [Validators.required]],
    is_enable_for_esuperbill : [true,[]],
    is_enable_for_charge : [true,[]],
    appointment_type_id : ['0',[]],
    cpt_code : ['',[]],
    procedure_name : ['',[]],
    g_codes: this.fb.array([
      this.fb.group({ 
        id: ['', []],
        price: ['', []],
        description: ['', []],
        start_date: ['', [Validators.required,NoWhitespaceValidator]],
        end_date: [null, []],
        location_names:['',[]],
        enm_codes:['',[]],
        g_code: [null, [Validators.required]],
        locations: ['', []],
        e_and_m_codes: ['', []],
        default_modifier : ['' , []],
      })]),
  });

  public get MedicareFormControlsArr(): FormArray {
    return this.MedicareCodeForm.get('g_codes') as FormArray;
  };
  get form() {
    return this.MedicareCodeForm.controls;
  }
  getMedicareCodeData(id) {
    var paramObj = {
      params: {
        id: id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getMedicareFQHCListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.searchLocations();
      this.getEnmCodes();
      if (response.code == 0) {
        if (response.data && response.data.pps_rates) {
          var data = response.data.pps_rates[0];
          this.pps_rates_data = response.data.pps_rates[0];
          this.patchArrayData(data.g_codes);
          this.allMedicareFqhcList = data.g_codes;
          this.MedicareCodeForm.patchValue(data);
          if(!this.form.is_enable_for_charge.value){
            this.form.appointment_type_id.disable();
          }
        }
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  patchArrayData(G_CodesObj) {
    if (G_CodesObj) {
      for (let i = 0; i < G_CodesObj.length; i++) {    
        if (G_CodesObj[i].end_date == "0000-00-00") {
          G_CodesObj[i].end_date = null;
        }
        if (G_CodesObj[i].start_date == "0000-00-00") {
          G_CodesObj[i].start_date = null;
        }
        G_CodesObj[i].end_date = this.dateParser.parse(G_CodesObj[i].end_date);
        G_CodesObj[i].start_date = this.dateParser.parse(G_CodesObj[i].start_date);
        if(!this.locationsAndENMs[i]){
          this.locationsAndENMs[i] = {locationChecked : [],ENMChecked : []};
        }
        let enm_codes = [];
        let location_names = [];
        for(let j=0;j<G_CodesObj[i]['e_and_m_codes'].length;j++){
          this.locationsAndENMs[i]['ENMChecked'][G_CodesObj[i]['e_and_m_codes'][j]['code']] = true;
          enm_codes.push(G_CodesObj[i]['e_and_m_codes'][j]['code']);
        }
        for(let k=0;k<G_CodesObj[i]['locations'].length;k++){
          this.locationsAndENMs[i]['locationChecked'][G_CodesObj[i]['locations'][k]['id']] = true;
          location_names.push(G_CodesObj[i]['locations'][k]['name']);
        }
        G_CodesObj[i]['location_names'] = location_names.join(', ');
        G_CodesObj[i]['enm_codes'] = enm_codes.join(', ');
        if(G_CodesObj[i].default_modifier){
            G_CodesObj[i].default_modifier =  G_CodesObj[i].default_modifier.split(',');
        }
      }
    }
  }
  beforeSaveMedicareCode(obj) {
    if (obj.g_codes) {
      for (let i = 0; i < obj.g_codes.length; i++) {
        if (obj.g_codes[i].start_date) {
          obj.g_codes[i].start_date = this.dateParser.format(obj.g_codes[i].start_date);
          obj.g_codes[i].start_date = convertDate(obj.g_codes[i].start_date);
        } else {
          obj.g_codes[i].start_date = null;
        }
        if (obj.g_codes[i].end_date) {
          obj.g_codes[i].end_date = this.dateParser.format(obj.g_codes[i].end_date);
          obj.g_codes[i].end_date = convertDate(obj.g_codes[i].end_date);
        } else {
          obj.g_codes[i].end_date = null;
       }
        if (obj.g_codes[i].g_code) {
          obj.g_codes[i].g_code = obj.g_codes[i].g_code.id
        }
        let selectedLocations = [];
        let selectedENMCodes = [];
        if(this.locationsAndENMs[i] && this.locationsAndENMs[i]['locationChecked']){
          for(let loc in this.locationsAndENMs[i]['locationChecked']){
            if(this.locationsAndENMs[i]['locationChecked'][loc]){
              selectedLocations.push({id : loc, name : this.associativeLocations[loc]});
            } 

          }
          obj.g_codes[i]['locations'] = selectedLocations;
        }
        if(this.locationsAndENMs[i] && this.locationsAndENMs[i]['ENMChecked']){
          for(let enm in this.locationsAndENMs[i]['ENMChecked']){
            if(this.locationsAndENMs[i]['ENMChecked'][enm]){
              selectedENMCodes.push({code : enm, name : this.associativeENMs[enm]});
            } 

          }
          obj.g_codes[i]['e_and_m_codes'] = selectedENMCodes;
        }
        if(obj.g_codes[i].default_modifier){
          var modifierArr = [];
          for(let j=0; j<obj.g_codes[i].default_modifier.length;j++){
            if(obj.g_codes[i].default_modifier[j].id){
              modifierArr.push(obj.g_codes[i].default_modifier[j].id);
            }else{
              modifierArr.push(obj.g_codes[i].default_modifier[j]);
            }
          }
          obj.g_codes[i].default_modifier = modifierArr.toString();
        }
      }
    }
    delete obj['cpt_code'];
    delete obj['procedure_name'];
  }
  errorPpsRate=[];
  errorLocationsss=[];
  errorPpsRateLocations=[];
  errorPpsRateEnmCodes=[];
  saveMedicareCode() {
    this.saveBtnClickEvt = new Date();
    let data:any = this.MedicareCodeForm.getRawValue();
    this.formSubmitted = true;
    let formValid = false;
    for(let i=0;i<this.locationsAndENMs.length;i++){
      let locationValid = false;
      let enmValid = false;
      for(let loc in this.locationsAndENMs[i]['locationChecked']){
        if(this.locationsAndENMs[i]['locationChecked'][loc]){
          locationValid = true;
          break;
        }
      }
      for(let enm in this.locationsAndENMs[i]['ENMChecked']){
        if(this.locationsAndENMs[i]['ENMChecked'][enm]){
          enmValid = true;
          break;
        }
      }
      if(locationValid && enmValid){
        formValid = true;
        break;
      }
    }
    if (this.MedicareCodeForm.valid && formValid) {
      var medicareCodeObj = Object.assign({}, this.MedicareCodeForm.getRawValue());
      if(!medicareCodeObj.is_enable_for_esuperbill && !medicareCodeObj.is_enable_for_charge){
        this.toasterService.error('Please select at least one option from given check boxes.');
        return;
      }
      if(this.medicareCodeID){
        medicareCodeObj['id'] = this.medicareCodeID;
      }
      this.beforeSaveMedicareCode(medicareCodeObj);
      this.shareData.showHideLoader('show');
      this.settingService.SaveMedicareCode(medicareCodeObj).subscribe(res => {
        var response = res['response'];
        if (response.code == 0) {
          this.shareData.showHideLoader('hide');
          if (this.popupSettings && this.popupSettings['view'] == 'popup') {
            this.medicareFQHCPpsUpdated.emit({
              id: response.data['id'],
              updated_name : data['name']
            });
            this.popupSettings.modalAdd.close();
          } else {
            this.closeMedicareCode();
          }
          this.toasterService.success(response.msg);
        }
         else if(response.code == 1){
          this.shareData.showHideLoader('hide');
           if(response.data.length!=0){
            this.errorPpsRate=response.data;
            for(let i=0;i< this.errorPpsRate.length;i++){ 
             if(this.errorPpsRate[i].error){
             this.toasterService.error(this.errorPpsRate[i].error);
             break;
             }
            }
          }else{
            this.toasterService.error(response.msg);   
           }
       }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }

  }
 
  closeMedicareCode() {
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('medicare-fqhc-pps-list-setting');
    let listSetting = data ? data : {};
    listSetting['id'] = this.medicareCodeID;
    this.shareData.setLocalData('medicare-fqhc-pps-list-setting', listSetting);
    if (this.popupSettings && this.popupSettings['view'] == 'popup') {
      this.popupSettings.modalAdd.close();
    } else {
      this.router.navigate(['setting/code-setup/medicare-fqhc-pps']);
    }
  }
  searchLocations() {
    var paramObj = {
      params: {
        response: 'detailed',
        all: 'true',
        active:true
      }
    }

    this.shareData.showHideLoader('show');
    this.settingService.getLocationListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.locationList = [];
      if (response.code == 0) {
        if (response.data) { 
          this.locationList = response.data;
          for(let i=0;i<this.locationList.length;i++){
            this.associativeLocations[this.locationList[i]['id']] = this.locationList[i]['name'];
          }
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
newArr = []
EnmCodeList=[];
  getEnmCodes() {
    var paramObj = {
      params: {
        response: 'list',

      }
    }

    this.shareData.showHideLoader('show');
    this.settingService.getEnmCodeListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.ENM_Codes = [];
      if (response.code == 0) {
        if (response.data) {
          this.ENM_Codes = response.data;
           for(let i=0;i<this.ENM_Codes.length;i++){
             this.ENM_Codes[i].subcodes_objects.forEach((item, index) => {
              if (this.newArr.findIndex(i => i.CPT_CODE == item.CPT_CODE) === -1) 
               {
                 this.associativeENMs[item.CPT_CODE] = item.title;
                 this.newArr.push(item)
               }
            });
           }
            this.EnmCodeList=this.newArr;
            if(this.medicareCodeID && this.medicareCodeID!=''){
              this.patchManuallyAddedEnmsData(this.allMedicareFqhcList);
            }
        }
        this.shareData.showHideLoader('hide');
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  onItemSelected(evt){
    this.locationsAndENMs = evt;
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
    onChangeIsEnableForCharge(is_enable_for_charge){
      if(is_enable_for_charge){
        this.form.appointment_type_id.setValidators([Validators.required]);
        this.form.appointment_type_id.setValue('0');
        this.form.appointment_type_id.enable();
      }else{
        this.form.appointment_type_id.clearValidators();
        this.form.appointment_type_id.setValue('');
        this.form.appointment_type_id.disable();
      }
      this.form.appointment_type_id.updateValueAndValidity();
    }
    patchManuallyAddedEnmsData(G_CodesObj) {
    if (G_CodesObj) {
      for (let i = 0; i < G_CodesObj.length; i++) {    
        for(let j=0;j<G_CodesObj[i]['e_and_m_codes'].length;j++){
          
          const isAlreadyExist = this.EnmCodeList.filter(item => item.CPT_CODE == G_CodesObj[i]['e_and_m_codes'][j]['code']);
          if(isAlreadyExist.length <= 0){
            const cpt_obj = {CPT_CODE:G_CodesObj[i]['e_and_m_codes'][j]['code'],title:G_CodesObj[i]['e_and_m_codes'][j]['name']}
            this.EnmCodeList.unshift(cpt_obj);
            this.associativeENMs[cpt_obj.CPT_CODE] = cpt_obj.title;
          }
        }
      }
    }
  }
}
