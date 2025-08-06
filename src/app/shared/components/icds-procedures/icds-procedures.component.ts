import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { FormArray } from '@angular/forms';
import { SettingService } from '../../services';

@Component({
  selector: 'app-icds-procedures',
  templateUrl: './icds-procedures.component.html',
  styleUrls: ['./icds-procedures.component.css']
})
export class IcdsProceduresComponent implements OnInit {

  // @Input('form') form = '';
  @Input('diagnosisControlName') diagnosisControlName = '';
  @Input('procedureControlName') procedureControlName = '';
  @Input('pid') pid = '';
  @Input('providerID') providerID = '';
  @Input('screen') screen = 'template-setting';
  @Input('data') Codes = {ChargeProcedure : [],icd_10_codes : []};
  @Input('parent_form') parent_form;
  @Input('componentName') componentName = '';
  @Output('TemplateUpdated') TemplateUpdated = new EventEmitter<any>();
  @Output('procedureSelectedEvt') procedureSelectedEvt = new EventEmitter<any>();
  @Output('diagnosisSelectedEvt') diagnosisSelectedEvt = new EventEmitter<any>();
  @Output('result') result = new EventEmitter<any>();

  iseSuperBillTemplate = false;
  isMostFrequent = false;
  modifierList = [];
  cptCodeUnitList = [];
  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private settingService : SettingService
  ) { }

  ngOnInit() {
    
    if(this.screen == 'last-visit')
       this.getLastVistedCodes();
    else if(this.screen == 'most-frequent'){
      this.isMostFrequent = true;
      this.getMostFrequentCodes();
    }
    else if(this.screen == 'esuperbill-template' || this.screen == 'charge-template'){
      this.shareData.showHideLoader('show');
      this.formateData();
      this.iseSuperBillTemplate = true;
      this.shareData.showHideLoader('hide');
    }else if(this.screen == 'template-setting'){
      this.getModifierLookup();
      this.getCptCodeUnitUtilities();
      console.log(this.Codes.ChargeProcedure);
    }
  }
  
  getMostFrequentCodes(){
    var paramObj = { 
      params : {
        provider_id : this.providerID
      }
    };
    this.Codes = {ChargeProcedure : [],icd_10_codes : []};
    this.shareData.showHideLoader('show');
    this.billingService.getMostFrequentCPTICDCodes(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.Codes = response.data;
        // this.Codes.ChargeProcedure = response.data['cpt_codes']?response.data['cpt_codes'] : [];
        // this.Codes.icd_10_codes = response.data['icd_codes']?response.data['icd_codes'] : [];

        this.formateData();

      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  getLastVistedCodes(){

    var paramObj = { 
      params : 
      {
        pid : this.pid,
        only_codes : 0,
        provider_id : this.providerID,
        type : 1,
        active : 1
      }
    };
    this.shareData.showHideLoader('show');
    this.Codes = {ChargeProcedure : [],icd_10_codes : []};
    if(this.componentName == 'charge') {
      this.getBillingChargeLastVisitCods(paramObj);
    }
    else {
      this.billingService.getLastVisitCods(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
  
          this.Codes = response.data;
          this.formateData();
  
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    
  }
  getBillingChargeLastVisitCods(paramObj) {
    this.billingService.getBillingChargeLastVisitCods(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
    
        this.Codes.ChargeProcedure = response.data.BillingChargeProcedure;
        this.Codes.icd_10_codes = response.data.icd_10_codes;
        
        this.formateData();

      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  formateData(){

    if(this.Codes['ChargeProcedure'] && this.Codes['ChargeProcedure'].length>0){
      this.Codes['ChargeProcedure'].forEach(element => {
        element.modifiersArr = element.modifiers?element.modifiers.split(',') : [];
        element.modifiers = element.modifiersArr;
      });

    }

    if(this.Codes['icd_10_codes'] && this.Codes['icd_10_codes'].length>0){
      this.Codes['icd_10_codes'].forEach(icd => {
        let is_icd = false;
        if(!icd['short_desc'] && !icd['long_desc'] && icd['name']){
          let dgName : string = icd['name'];
          let dgNameArr = dgName.split('-');
          if(dgNameArr.length==2){
            icd['short_desc'] = dgNameArr[1].trim();
            icd['long_desc'] = dgNameArr[1].trim();
          }else{
            icd['short_desc'] = icd['long_desc'] = icd['icd_short_desc'] ? icd['icd_short_desc']  : '';
          }
        }else if(!icd['short_desc'] && !icd['long_desc'] && (icd['icd10_long_description'] || icd['icd10_short_description'])){
          icd['long_desc'] =  icd['icd10_long_description'] ?icd['icd10_long_description'] : '';
          icd['short_desc'] = icd['icd10_short_description']?icd['icd10_short_description'] : '';
        }
       


        let diagnosisCtrlValue = this.diagnosisArr.value;
        for(let i in diagnosisCtrlValue){
          for(let j in diagnosisCtrlValue[i]){
            if(diagnosisCtrlValue[i][j]['code'] == icd['code']){
                    is_icd = true;
                    break;
            }
          }
          if(is_icd){
            break;
          }
        }
        // this.diagnosisArr.controls.forEach(element => {
        //   element["controls"].forEach(ct => {
        //     if(ct.value && ct.value['id'] == icd['code']){
        //       is_icd = true;
        //     }
        //   }); 
        // });

        icd['selected'] = is_icd;

      });

    }

  }

  back(){
    this.TemplateUpdated.emit({is_close:true});
  }

  selectCPT(event,procedure) {
    if(this.screen != 'template-setting'){
      if(event.currentTarget.checked)
        this.addCPTonCharge(procedure);
      else{
        let index = -1
        this.CPTControlsArr.controls.forEach((element,i) => {
          if(element["controls"].cpt_code.value == procedure.cpt_code.CPT_CODE)
          {
            index = i;
          }
        });
        if(index==0){
          this.CPTControlsArr.at(index).reset();
        }
        else if(index>-1){
          this.CPTControlsArr.removeAt(index);
        }
      }
    }
  }

  selectICD(event,icd) {
    if(this.screen != 'template-setting'){
      if(event.currentTarget.checked && !this.isICDhasLimit()){
        event.currentTarget.checked = false;
        this.toasterService.error('You cannot add more than 12 ICD’s on the '+ ( this.screen == 'charge-template' ? 'Charge' : 'eSuperbill' ));
        return;
      }

      if(event.currentTarget.checked){
        icd['index'] = this.getIndexForICD();
        icd['pointer'] = icd['index'];
        // icd['id'] = icd["code"];
        this.addICDonCharge(icd);
      }
      else{
      // Remove ICD from List.
        // this.diagnosisArr.controls.forEach((element,i) => {
        //   element["controls"].forEach((ct ,j)=> {
        //     if(ct.value && ct.value['id'] == icd['code']){
        //       ct.setValue('');
        //     }  
        //   }); 
        // });
        let diagnosisCtrlValue = this.diagnosisArr.value;
        for(let i in diagnosisCtrlValue){
          for(let j in diagnosisCtrlValue[i]){
            if(diagnosisCtrlValue[i][j]['code'] == icd['code']){
              this.diagnosisArr.get(i).get(j).setValue('');
              break;
            }
          }
        }
      }
    }
  }

  private get CPTControlsArr(): FormArray {
    return this.parent_form.get('ChargeProcedure') as FormArray;
  };
  private get diagnosisArr(): FormArray {
    return this.parent_form.get('diagnosis') as FormArray;
  };

  getIndexForICD(){
    let last_control_index = 0;
    let spaceFound : boolean = false;
    let diagnosisCtrlValue = this.diagnosisArr.value;
    for(let i in diagnosisCtrlValue){
      for(let j in diagnosisCtrlValue[i]){
        last_control_index++;
        if(!diagnosisCtrlValue[i][j]){
          spaceFound = true;
          break;
        }
      }
      if(spaceFound){
        break;
      }
    }
    // let last_control_index = 0;
    // this.diagnosisArr.controls.forEach((element,i) => {
    //   element["controls"].forEach((ct ,j)=> {
    //     if(ct.value){
    //       last_control_index++;
    //     }  
    //   }); 
    // });
    if(!spaceFound && last_control_index<12){
      last_control_index = last_control_index + 1;
    }
    return last_control_index;

  }

  isICDhasLimit(){
    
    let count = 0;
    let diagnosisCtrlValue = this.diagnosisArr.value;
    for(let i in diagnosisCtrlValue){
      for(let j in diagnosisCtrlValue[i]){
        if(diagnosisCtrlValue[i][j]){
          count++;
        }
      }
    }
    return (count<12?true : false)
    // this.diagnosisArr.controls.forEach(element => {
    //   element["controls"].forEach(ct => {
    //     if(ct.value)
    //        count++;
    //   }); 
    // });
    // return count == 12;
  }

  addICDonCharge(data){

    this.TemplateUpdated.emit({
      is_icd:true,
      data:data
    });
  }

  addCPTonCharge(data){

    this.TemplateUpdated.emit({
      is_cpt:true,
      data:data
    });

  }
  diagnosisSelected(evt){
    if(evt){
      let diagnosisObj = Object.assign({},evt);
      if(diagnosisObj.icd10_code){ //Diagnosis was selected from popup
        diagnosisObj['code'] = diagnosisObj.icd10_code;
        diagnosisObj['short_desc'] = diagnosisObj.icd10_short_description;
        diagnosisObj['long_desc'] = diagnosisObj.icd10_long_description;
      }else if(diagnosisObj.id){ //Diagnosis was selected from 3rd party API{
        let dgName : string = diagnosisObj.name;
        let dgNameArr = dgName.split('-');
        if(dgNameArr.length==2){
          diagnosisObj['code'] = dgNameArr[0].trim();
          diagnosisObj['short_desc'] = dgNameArr[1].trim();
          diagnosisObj['long_desc'] = dgNameArr[1].trim();
        }else{
          diagnosisObj['code'] = diagnosisObj['short_desc'] = diagnosisObj['long_desc'] = '';
        }
      }
      if(this.Codes['icd_10_codes']){
        let codeExist : boolean = false;
        for(let index in this.Codes['icd_10_codes']){
          if(this.Codes['icd_10_codes'][index]['code']==diagnosisObj['code']){
            codeExist = true;
          } 
        }
        if(codeExist){
          this.toasterService.error('The same problem already exists');
          return;
        }
        this.Codes['icd_10_codes'].push(diagnosisObj);
      }else{
        let arr : Array<any> = [];
        this.Codes['icd_10_codes'] = arr;
        this.Codes['icd_10_codes'].push(diagnosisObj);
      }
      this.result.emit(this.Codes);
    }
    
  }
  procedureSelected(evt){
    console.log('ProEvt,',evt);
    if(evt){
        let procedureObj = {};
        if(evt.cpt_code){ //Procedure is selected from popup
          procedureObj['cpt_code'] = evt;
          procedureObj['cpt_code']['CPT_CODE'] = evt['cpt_code'];
          procedureObj['cpt_code']['CPT_DESC_LONG'] = evt['long_description'];
          procedureObj['cpt_code']['CPT_DESC_SHORT'] = evt['short_description'];
          let modArr : Array<any> = evt['default_modifier']?evt['default_modifier'].split(',') : [];
          procedureObj['modifiersArr'] = [];
          for(let i=0;i<modArr.length;i++){
            let obj = {
              id : modArr[i],
              modifier_code : modArr[i]
            }
            procedureObj['modifiersArr'].push(obj);

          }
          procedureObj['unit'] = '1';
          procedureObj['unit_type'] = 'UN';
        }else if(evt.name){ //Diagnosis was selected from 3rd party API{
          procedureObj['cpt_code'] = {};
          procedureObj['cpt_code']['CPT_CODE'] = evt['id'];
          
          procedureObj['cpt_code']['pseudo_code'] = evt['is_custom_code']?evt['pseudo_code']:"";
          let cptName : string = evt.name;
          let cptNameArr = cptName.split('-');
          if(cptNameArr.length==2){
            procedureObj['cpt_code']['CPT_DESC_LONG'] = cptNameArr[1].trim();
            procedureObj['cpt_code']['CPT_DESC_SHORT'] = cptNameArr[1].trim();
          }else{
            procedureObj['short_desc'] = procedureObj['long_desc'] = '';
          }
          procedureObj['modifiersArr'] = [];
          procedureObj['unit'] = '1';
          procedureObj['unit_type'] = 'UN';
        }
        if(this.Codes['ChargeProcedure']){
          this.Codes['ChargeProcedure'].push(procedureObj);
        }else{
          let arr : Array<any> = [];
          this.Codes['ChargeProcedure'] = arr;
          this.Codes['ChargeProcedure'].push(procedureObj);
        }
        this.result.emit(this.Codes);
      }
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
    getCptCodeUnitUtilities(){
      var paramObj = {params : {cache : true}};
      this.cptCodeUnitList = [];
      this.settingService.getCptCodeUnitUtilities(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.cptCodeUnitList = response.data;
        }else{
          this.toasterService.error(response.msg);
    
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    removeCptIcdItem(key,index){
      if(this.Codes[key] && this.Codes[key].length>0){
        this.Codes[key].splice(index,1);
      }
    }

}
