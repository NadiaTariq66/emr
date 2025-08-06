import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { FormArray } from '@angular/forms';

@Component({
  selector: 'app-icds-prodcedures',
  templateUrl: './icds-prodcedures.component.html',
  styleUrls: ['./icds-prodcedures.component.css']
})
export class IcdsProdceduresComponent implements OnInit {

  @Input('pid') pid = '';
  @Input('screen') screen = '';
  @Input('data') Codes = {ChargeProcedure : [],icd_10_codes : []};
  @Input('parent_form') parent_form;
  @Output('TemplateUpdated') TemplateUpdated = new EventEmitter<any>();
  iseSuperBillTemplate = false;
  isMostFrequent = false;
  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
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
      this.FormateData();
      this.iseSuperBillTemplate = true;
      this.shareData.showHideLoader('hide');
    }
  }

  getMostFrequentCodes(){
  
  }

  getLastVistedCodes(){

    var paramObj = { 
      params : 
      {
        pid : this.pid
      }
    };
    this.shareData.showHideLoader('show');
    this.billingService.getLastVisitCods(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){

        this.Codes = response.data;
        this.FormateData();

      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }


  FormateData(){

    if(this.Codes['ChargeProcedure'] && this.Codes['ChargeProcedure'].length>0){

      this.Codes['ChargeProcedure'].forEach(element => {
        element.modifiers = element.modifiersArr.map(p=>p.modifier_code);
      });

    }

    if(this.Codes['icd_10_codes'] && this.Codes['icd_10_codes'].length>0){

      this.Codes['icd_10_codes'].forEach(icd => {
        
        let is_icd = false;
        this.diagnosisArr.controls.forEach(element => {
          element["controls"].forEach(ct => {
            if(ct.value && ct.value['id'] == icd['code']){
              is_icd = true;
            }
          }); 
        });

        icd['selected'] = is_icd;

      });

    }

  }

  back(){
    this.TemplateUpdated.emit({is_close:true});
  }

  selectCPT(event,procedure) {

    if(event.currentTarget.checked){
      this.addCPTonCharge(procedure);
    }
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

  selectICD(event,icd) {

    if(event.currentTarget.checked && this.isICDhasLimit()){
      event.currentTarget.checked = false;
      this.toasterService.error('You cannot add more than 12 ICD’s on the '+ ( this.screen == 'charge-template' ? 'Charge' : 'eSuperbill' ));
      return;
    }

    if(event.currentTarget.checked){
      icd['index'] = this.getIndexForICD();
      icd['pointer'] = icd['index'];
      icd['id'] = icd["code"];
      this.addICDonCharge(icd);
    }
    else{
     // Remove ICD from List.
      this.diagnosisArr.controls.forEach((element,i) => {
        element["controls"].forEach((ct ,j)=> {
          if(ct.value && ct.value['id'] == icd['code']){
            ct.setValue('');
          }  
        }); 
      });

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
    this.diagnosisArr.controls.forEach((element,i) => {
      element["controls"].forEach((ct ,j)=> {
        if(ct.value){
          last_control_index++;
        }  
      }); 
    });
    return last_control_index + 1;

  }

  isICDhasLimit(){

    let count = 0;
    this.diagnosisArr.controls.forEach(element => {
      element["controls"].forEach(ct => {
        if(ct.value)
           count++;
      }); 
    });
    return count == 12;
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


}
