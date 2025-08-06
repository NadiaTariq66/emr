import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-split-charge',
  templateUrl: './split-charge.component.html',
  styleUrls: ['./split-charge.component.css']
})
export class SplitChargeComponent implements OnInit {

  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private settingService : SettingService,
    private billingService : BillingService
  ) { }

  @Input('pid') pid = '';
  @Input('chargeId') chargeId='';
  @Input('proceduresList') proceduresList = [];
  @Output('chargeSplitted') chargeSplitted = new EventEmitter<any>();
  
  formSubmitted = false;
  selectedInsuranceID = '';
  insuranceCtrlSettings = {
    multiple : true,
    hideSelected : false,
    closeOnSelect : false,
    compareWith : true,
    allowDisable : true,
    class : 'col-md-12',
    pid : '',
    isRequired : true, //Optional
    formSubmitted : this.formSubmitted, //Optional
    uniqueCategory : true,
    current_patient :{pid:'',name:'',MRN:'',rendering_id:'',rendering_name:'',default_location:''},
    isDental:false,
  }
  insuranceRelationList = [];
  claimInsuranceList = [];
  insuranceTypeKeyList = [];

  splitChargeForm = this.fb.group({
    id : ['' , []],
    insurance_name : ['',[Validators.required]],
    responsible_party : ['',[Validators.required]],
    procedures: ['',[Validators.required]],
  })
  get form(){
    return this.splitChargeForm.controls;
  }

  ngOnInit() {

    this.getInsuranceTypeUtilities();
    this.insuranceCtrlSettings.pid = this.pid;
    this.insuranceCtrlSettings['inputControl'] = this.form.insurance_name;
  }

  splitCharge(){

    this.formSubmitted = true;
    this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    if(this.splitChargeForm.valid){
      this.formSubmitted = false;
      var chargeObj = Object.assign({},this.splitChargeForm.getRawValue());
      chargeObj = this.beforeSave(chargeObj);
      this.shareData.showHideLoader('show');
      this.billingService.splitCharge(chargeObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.chargeSplitted.emit(true);
        }else{
          this.toasterService.info(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
     
    }
    

  }

  beforeSave(chargeObj){

    var insIDArr : Array<any> = [];
    for(let key in chargeObj.insurance_name){
      insIDArr.push(chargeObj.insurance_name[key].id);
    }
    chargeObj['insurances'] = insIDArr.toString();

    var final_chargeObj = {
        billing_charge_id:this.chargeId,
        pid:this.pid,
        insurances: chargeObj['insurances'],
        procedures:chargeObj['procedures'],
        responsible_party: chargeObj['responsible_party'],
    };

    return final_chargeObj;
  }
  selectedInsurance(result){
    let insuranceList : any = '';
    let isManualChange : boolean = (result && result['isManualChange'])? result['isManualChange'] : false;
    if(result && result.data){
      insuranceList = result.data;
    }
    console.log('Selected Insurance:',insuranceList);
    // console.log('Claim Insurance:',this.claimInsuranceList);
    if(insuranceList){
      if(insuranceList.length==0){
        this.form.responsible_party.setValue('');
      }else{
        /**************************************
         To patch the responsible value in edit case 
        but if that insurnce is removed then
        the value must be removed from responsible 
        dropdown too.
        *************************************/
        var patchedResInsurance : boolean = false;
        if(this.form.responsible_party.value){
          var resValue = this.form.responsible_party.value
          for(let i=0;i<insuranceList.length;i++){
            if(insuranceList[i].type==resValue){
              patchedResInsurance = true;
              break;

            }

          }
          if(patchedResInsurance==false){
            this.form.responsible_party.setValue('');
          }
        }
      }
      /*****************************************/
      let relation : Array<any> = [];
      this.insuranceRelationList = [];
      for(let index in insuranceList){
        if(relation[insuranceList[index].type]){
          continue;
        }else{
          for(let i in this.claimInsuranceList){
            if(this.claimInsuranceList[i].option_id==insuranceList[index].type){
              this.addInsurancePriorityOrder(this.claimInsuranceList[i]);
              relation[insuranceList[index].type] = this.claimInsuranceList[i];

              break;
            }
          }
        }
      }
      for(let i in relation){
        this.insuranceRelationList.push(relation[i]);

      }
      this.sortInsuranceRelationByPriorityOrder();

      // Ist relation will be selected By Default 
      if(this.insuranceRelationList.length>0){
        if(this.form.responsible_party.value==""){
          this.form.responsible_party.setValue(this.insuranceRelationList[0].option_id);
          this.onChangeInsuranceRelationship(this.insuranceRelationList[0].option_id,isManualChange);
        }else{
          this.onChangeInsuranceRelationship(this.form.responsible_party.value,isManualChange);
        }
        

      }

    }else{
      this.form.responsible_party.setValue('');
    }
  }

  onChangeInsuranceRelationship(responsible,isManualChange : boolean = false){
    this.selectedInsuranceID = '';

    // console.log('Responsible Insurnace:',this.form.insurance_name.value);
    var selectedValues = this.form.insurance_name.value;
    let itemFound : boolean = false;
    for(let i in selectedValues){
      if(selectedValues[i].type==responsible){
        itemFound = true;
        this.selectedInsuranceID = selectedValues[i].id;
        break;
      }

    }

    if(responsible!="PA"){
      var primaryInsuranceFound : boolean = false;
      for(let index in this.insuranceRelationList){
        console.log(this.insuranceRelationList[index]);
        if(this.insuranceRelationList[index].option_id=='P'){ 
          primaryInsuranceFound = true;
          break;
        }
      }
      /*** Primary Insurance Must Exist in
           Responsible dropdown **/
      if(primaryInsuranceFound){
        this.form.responsible_party.clearValidators();
        this.form.responsible_party.setValidators([Validators.required]);
        this.form.responsible_party.setErrors({required : true});
        this.form.responsible_party.updateValueAndValidity();

      }else{
        this.form.responsible_party.setValidators([Validators.required,Validators.pattern('primary-insurance')]);
        this.form.responsible_party.setErrors({pattern : true,required:true});
        this.form.responsible_party.updateValueAndValidity();
      }

    }else{
        this.form.responsible_party.clearValidators();
        this.form.responsible_party.setValidators([Validators.required]);
        this.form.responsible_party.setErrors({required : true});
        this.form.responsible_party.updateValueAndValidity();
    }
    
  }

  addInsurancePriorityOrder(insurance){
    if(insurance.option_id=="PA"){
      insurance['priority_order'] = 0;
    }else if(insurance.option_id=="P"){
      insurance['priority_order'] = 1;

    }else if(insurance.option_id=="S"){
      insurance['priority_order'] = 2;

    }else if(insurance.option_id=="T"){
      insurance['priority_order'] = 3;

    }else if(insurance.option_id=="A"){
      insurance['priority_order'] = 4;

    }else if(insurance.option_id=="B"){
      insurance['priority_order'] = 5;

    }else if(insurance.option_id=="C"){
      insurance['priority_order'] = 6;

    }else if(insurance.option_id=="D"){
      insurance['priority_order'] = 7;

    }else if(insurance.option_id=="E"){
      insurance['priority_order'] = 8;

    }else if(insurance.option_id=="F"){
      insurance['priority_order'] = 9;

    }else if(insurance.option_id=="G"){
      insurance['priority_order'] = 10;

    }else if(insurance.option_id=="H"){
      insurance['priority_order'] = 11;
    }else if(insurance.option_id=="U"){
      insurance['priority_order'] = 12;
    }



  }
  sortInsuranceRelationByPriorityOrder(){
    var path = ['priority_order'];
    var order = 1;
    this.insuranceRelationList =  this.insuranceRelationList.sort((a, b) => {
      // We go for each property followed by path
      path.forEach(property => {
        a = a[property];
        b = b[property];
      })

      // Order * (-1): We change our order
      return a > b ? order : order * (- 1);
    })

  }

  getInsuranceTypeUtilities(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.claimInsuranceList = response.data;
        for(let index in this.claimInsuranceList){
          this.insuranceTypeKeyList[this.claimInsuranceList[index].title] =this.claimInsuranceList[index];
        }

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  
}
