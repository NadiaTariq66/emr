import { Component, OnInit, EventEmitter, Output, Input, ViewChild, TemplateRef } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Validators, FormBuilder, FormArray } from '@angular/forms';
import { PatientService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from '../../billing.service';
import { DatePipe } from '@angular/common';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-era-popups',
  templateUrl: './era-popups.component.html',
  styleUrls: ['./era-popups.component.css']
})
export class EraPopupsComponent implements OnInit {
  PRACTICEIDs = PRACTICEIDs;
  @Input('setting') setting = {
    whichPopup:'',
    claim:null,
    claimsList:[],
    trace_id : '',
    era_plan_name : ''
  };
  @Output('popupDone') popupDone = new EventEmitter<any>();
  @ViewChild('LinkInsurances') LinkInsurances : TemplateRef<any>;
  @ViewChild('statusAlertPopup')statusAlertPopup;
  alertModalRef: NgbModalRef;
  LinkInsurancesErrors = [];

  popupSettings: any = {};
  PatientInsuranceList = [];
  ChargesInsuranceList = [];
  nextResponsibilityArray = [];
  modalRef: NgbModalRef;
  IsformSubmitted = true;
  rowSubmitted : Array <boolean> = [];
  linkInsurancesForm = this.fb.group({
    era_claim_id: ['', [Validators.required]],
    payment_by: ['', [Validators.required]],
    next_responsibility_id: ['', [Validators.required]],
    next_responsibility_error: ['', []],
  });
  
  chargeInsurancesForm = this.fb.group({
    charges:this.fb.array([
      this.fb.group({
        billing_charge_id: [null],
        patient_name: [null],
        dos: [null],
        era_claim_id: [null],
        payment_by: [null],
        next_responsibility_id: [null],
        PatientInsuranceList:[[]],
        ChargesInsuranceList : [[]],
        nextResponsibilityArray:[[]],
        invalid_insurance_error : ['',[]],
        invalid_next_responsible_error : ['',[]],
        invalid_next_responsible_global_error : ['',[]],
        originalInsuranceListTemp : [[]]
      })
    ]),
   
  });
  insurancePopupSettings = {};
  patient_id = '';
  invalidLinkedInsurance = "";
  nextResponsibilityError = "";
  current_practice_id = "";
  constructor(
    private modalService: NgbModal,
    private fb: FormBuilder,
    private shareData: ShareDataService,
    private billingService: BillingService,
    private toasterService: ToastrService,
    private patientService : PatientService
  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem("current_practice_id");
    if(this.setting.whichPopup == 'LinkSingleClaimInsurances')
      this.openLinkInsurances();
    else if(this.setting.whichPopup == 'LinkMultipleClaimInsurances')
       this.getInsurancesForMultipleClaims();
  }

  public get form() {
    return this.linkInsurancesForm.controls;
  }

  openLinkInsurances() {
    var paramObj = { params: { id: this.setting.claim.billing_charge_id}};
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res => {
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      let selfObj = this;
      let data = {};
      this.ChargesInsuranceList = [];
      this.PatientInsuranceList = [];
      this.nextResponsibilityArray = [];
      this.form.era_claim_id.setValue(selfObj.setting.claim.era_claim_id);
      this.getPatientInsurances(selfObj.setting.claim.pid).then((insurances) => {
        data['patient_insurances'] = insurances;
        data["BillingChargeInsurance"] = response.data["BillingChargeInsurance"]? response.data["BillingChargeInsurance"] : [];
        this.PatientInsurancePlans(data);
      }).catch((error) => {
        console.error("Error fetching insurances:", error);
      });
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  getInsurancesForMultipleClaims() {
    var billing_charge_ids = [];
    this.setting.claimsList.forEach(element => {
      if(billing_charge_ids.indexOf(element['billing_charge_id'])<0){
        billing_charge_ids.push(element['billing_charge_id']);
      }
    });
    if(billing_charge_ids.length>0){

      var paramObj = {
        params: {
          billing_charge_ids: billing_charge_ids.join(','),
        }
      }
  
      this.shareData.showHideLoader('show');
      this.billingService.getChargeInsurances(paramObj).subscribe(chargeInsRes => {
        let chgInsRes = chargeInsRes['response'];
        if(chgInsRes.code == 0){
          this.billingService.getPatientInsurancesListByPIDs(paramObj).subscribe(patInsRes => {
            var patInsResponse = patInsRes['response'];
            this.shareData.showHideLoader('hide');
            if (patInsResponse.code == 0) {
              if (patInsResponse.data) {
                for(let i=0;i<patInsResponse.data.length;i++){
                  if(patInsResponse.data[i]['id']){
                    patInsResponse.data[i]['billing_charge_id'] = patInsResponse.data[i]['id'];
                  }
                }
                this.FillChargeInsurancePlansData(patInsResponse.data,chgInsRes.data);
              }
              else if (patInsResponse.msg)
                this.toasterService.error(patInsResponse.msg);
            } else {
              this.toasterService.error(patInsResponse.msg);
            }
          }, err => {
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });
        }else {
          this.toasterService.error(chgInsRes.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  
  
    }
    else{
     this.toasterService.error('No billing charge found.')
    }
    
  }

  PatientInsurancePlans(data) {
    this.nextResponsibilityError = "";
    this.invalidLinkedInsurance = "";
    this.form.next_responsibility_error.reset();
    // set Patient Insurance Priority
    for (let i in data["BillingChargeInsurance"]) {
      this.shareData.addInsurancePriorityOrder(data["BillingChargeInsurance"][i]);
    }
    for (let i in data["patient_insurances"]) {
      this.shareData.addInsurancePriorityOrder(data["patient_insurances"][i]);
    }

    // sort Patient Insurance 
    this.shareData.sortInsuranceRelationByPriorityOrder(data["BillingChargeInsurance"]);
    this.shareData.sortInsuranceRelationByPriorityOrder(data["patient_insurances"]);
    data["patient_insurances"].forEach(element => {
      var isAlready = this.PatientInsuranceList.filter(p=>p.plan_id == element.plan_id);
      if (element.insurance_id != -1 && isAlready.length <=0 && element.plan_name && element.active) {
        element.plan_name_ex = element.type + ' - ' + element.plan_name;
        this.PatientInsuranceList.push(element);
      }
    });
    data["BillingChargeInsurance"].forEach(element => {
      var isAlready = this.ChargesInsuranceList.filter(p=>p.plan_id == element.plan_id);
      if (element.insurance_id != -1 && isAlready.length <=0 && element.plan_name) {
        element.plan_name_ex = element.type + ' - ' + element.plan_name;
        this.ChargesInsuranceList.push(element);
      }
    });
  
    // set Patient Insurance Priority
    for (let i in this.ChargesInsuranceList) {
      this.shareData.addInsurancePriorityOrder(this.ChargesInsuranceList[i]);
    }
    for (let i in this.PatientInsuranceList) {
      this.shareData.addInsurancePriorityOrder(this.PatientInsuranceList[i]);
    }

    // sort Patient Insurance 
    this.shareData.sortInsuranceRelationByPriorityOrder(this.ChargesInsuranceList);
    this.shareData.sortInsuranceRelationByPriorityOrder(this.PatientInsuranceList);
    if(this.setting && this.setting['claim']){
      let filterInsObj = {type : ''};
      let insList = [];
      if(this.current_practice_id != PRACTICEIDs.SHSS){
        filterInsObj = this.filterInsurancesByERAStatusCode(this.setting['claim'],this.ChargesInsuranceList);
        insList = filterInsObj['insurance_list'];
      }else{
        filterInsObj = this.filterInsurancesByERAStatusCode(this.setting['claim'],this.PatientInsuranceList);
        insList = filterInsObj['insurance_list'];
      }
      if(insList.length<=0 && filterInsObj.type){
        var dos_date = new DatePipe('en-US').transform(this.setting['claim']['dos_date'], 'MM/dd/yyyy');
        this.invalidLinkedInsurance = `To proceed with EOB payment posting, Add ${filterInsObj.type} insurance to dos ${dos_date} `;
      }
      if((this.setting['claim']['claim_status_code'] == 19 || this.setting['claim']['claim_status_code'] == 20) && this.current_practice_id != PRACTICEIDs.ARIZONA_HEART_SPECIALIST){
        if(this.setting['claim']['era_errors']  && this.setting['claim']['era_errors'].length>0 ){
          this.nextResponsibilityError = `To proceed with EOB payment posting, ${this.setting['claim']['era_errors'][0]['error_message']}`;
        }
      }
    }
    this.form.payment_by.reset();
    this.form.next_responsibility_id.setValue(null);
    var payment_by = [];
    if(this.current_practice_id != PRACTICEIDs.SHSS){
      payment_by = this.ChargesInsuranceList.filter(p=>p.plan_id == this.setting.claim.plan_id);
    }else{
      payment_by = this.PatientInsuranceList.filter(p=>p.plan_id == this.setting.claim.plan_id);
    }
    if(payment_by && payment_by.length > 0)
    {
      this.form.payment_by.setValue(payment_by[0].insurance_id);
      this.setNextResponsibility(payment_by[0].insurance_id);
      this.setDefaultItemForNextResponsibility();      
    }
    this.patient_id = this.setting.claim['pid'];
    this.setNextResponsibleError();
  }

  setNextResponsibility(insurance_id) {
    this.nextResponsibilityArray = [];
    this.form.next_responsibility_id.setValue(null);
    this.form.next_responsibility_id.enable();

    if (insurance_id) {

      var index = this.PatientInsuranceList.findIndex(p => p.insurance_id == insurance_id);

      //We need to display all insurances in Next Responsible which match the type Payment By Insurance
      //ForExample if Payment By is Secondary then we will start from Secodary insurance
      //and display all from top to bottom starting Secondary Insurance in Next Responsible.
      if(index>=0){
        for(let i=0;i < this.PatientInsuranceList.length;i++){
          if(this.PatientInsuranceList[i]['type'] == this.PatientInsuranceList[index]['type']){
            index = i;
            break;
          }
        }
        for (var i = index; i < this.PatientInsuranceList.length; i++) {
          if(this.PatientInsuranceList[i]['active']){
            let Item = this.PatientInsuranceList[i];
            this.nextResponsibilityArray.push(Item);
          }
        }
      }
      

      // add Patient at last
      if (this.nextResponsibilityArray.filter(p => p.insurance_id == '-1').length <= 0) {
        this.nextResponsibilityArray.push({
          insurance_id: -1,
          plan_id: -1,
          plan_name: 'Patient',
          plan_name_ex: 'Patient',
          type: "PA",
          responsible_party: "PA",
          priority_order: this.nextResponsibilityArray.length > 0 ? this.nextResponsibilityArray.length - 1 : 0
        });

      }
    }
  }

  linkInsurance() {
    this.IsformSubmitted = true;
    if (this.linkInsurancesForm.valid && !this.invalidLinkedInsurance) {
      var Obj = Object.assign({}, this.linkInsurancesForm.getRawValue());
      this.IsformSubmitted = false;
      var payment_by = [];
      if(this.current_practice_id != PRACTICEIDs.SHSS){
        payment_by = this.ChargesInsuranceList.filter(p=>p.insurance_id == Obj.payment_by);
      }else{
        payment_by = this.PatientInsuranceList.filter(p=>p.insurance_id == Obj.payment_by);
      }
      if(payment_by && payment_by.length > 0)
      {
        var paramObj = {
          era_claim_id: this.form.era_claim_id.value,
          insurance_id: payment_by[0].insurance_id,
          plan_id: payment_by[0].plan_id,
          plan_name: payment_by[0].plan_name,
          responsible_party: payment_by[0].type,
          next_responsible_plan_id: Obj.next_responsibility_id.plan_id,
          next_responsible_plan_name: Obj.next_responsibility_id.plan_name,
          next_responsible_insurance_id: Obj.next_responsibility_id.insurance_id,
          next_responsible_party: Obj.next_responsibility_id.type,
        }
        if(this.setting.trace_id){
          paramObj['trace_id'] = this.setting.trace_id;
        }
        if(this.setting.era_plan_name){
          paramObj['era_plan_name'] = this.setting.era_plan_name;
        }
        if(this.setting.claim['billing_charge_id']){
          paramObj['billing_charge_id'] = this.setting.claim['billing_charge_id'];
        }
        this.shareData.showHideLoader('show');
        this.billingService.updateERAStatus(paramObj).subscribe(res => {
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if (response.code == 0) {
            this.popupDone.emit({ action:'close', status:true });
            this.toasterService.success('Insurance updated successfully.');
          } else {
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });

      }
      else{
        this.toasterService.info("Select Insurance to link with claim.");
      }
    }
      
  }

  private get ChargeInsuranceArr(): FormArray {
    return this.chargeInsurancesForm.get('charges') as FormArray;
  };

  FillChargeInsurancePlansData(patientInsurances,chargesInsRes) {
    if(patientInsurances && patientInsurances.length>0){
      let selfObj = this;
      patientInsurances.forEach(element => {
        // insurances
        
        var chargeInsuranceList_= [];
        var PatientInsuranceList_=[];
        var originalinsurancelist = [];
        var payment_by_ = null;
        var era_claim_id_ = null;
        var ins_error = "";
        var next_responsible_error = "";
        let billingChargeObj = chargesInsRes.find(charge=> charge.billing_charge_id == element.billing_charge_id);
        if(billingChargeObj && billingChargeObj['BillingChargeInsurance']){
          for (let i in billingChargeObj['BillingChargeInsurance']) {
            selfObj.shareData.addInsurancePriorityOrder(billingChargeObj['BillingChargeInsurance'][i]);
          }
          // sort Patient Insurance 
          selfObj.shareData.sortInsuranceRelationByPriorityOrder(billingChargeObj['BillingChargeInsurance']);

          billingChargeObj["BillingChargeInsurance"].forEach(ele => {
            var isAlready = chargeInsuranceList_.filter(p=>p.plan_id == ele.plan_id);
            if (ele.insurance_id != -1 && isAlready.length <=0 && ele.plan_name) {
              ele.plan_name_ex = ele.type + ' - ' + ele.plan_name;
              chargeInsuranceList_.push(ele);
            }
          });
          for (let i in chargeInsuranceList_) {
            selfObj.shareData.addInsurancePriorityOrder(chargeInsuranceList_[i]);
          }
          // sort Patient Insurance 
          selfObj.shareData.sortInsuranceRelationByPriorityOrder(chargeInsuranceList_);

        }
        //Sorting Insurances is necessary before creating the final list.
        // Because var isAlready = PatientInsuranceList_.filter(p=>p.plan_id == element.plan_id);
        //causing issues
        for (let i in element["InsuranceDatum"]) {
          selfObj.shareData.addInsurancePriorityOrder(element["InsuranceDatum"][i]);
        }
        // sort Patient Insurance 
        selfObj.shareData.sortInsuranceRelationByPriorityOrder(element["InsuranceDatum"]);


        element["InsuranceDatum"].forEach(element => {
          var isAlready = PatientInsuranceList_.filter(p=>p.plan_id == element.plan_id);
          if (element.insurance_id != -1 && isAlready.length <=0 && element.plan_name && element.active) {
            element.plan_name_ex = element.type + ' - ' + element.plan_name;
            PatientInsuranceList_.push(element);
          }
    
        });

        var claim = selfObj.setting.claimsList.find(p=>p.billing_charge_id == element['billing_charge_id']);
       


        // set Patient Insurance Priority
        for (let i in PatientInsuranceList_) {
          selfObj.shareData.addInsurancePriorityOrder(PatientInsuranceList_[i]);
        }
        // sort Patient Insurance 
        selfObj.shareData.sortInsuranceRelationByPriorityOrder(PatientInsuranceList_);

        originalinsurancelist = PatientInsuranceList_;
        let filterInsObj = {type : '',insurance_list:[]};
        let insList_ = [];
        
        if(this.current_practice_id != PRACTICEIDs.SHSS){
          filterInsObj = selfObj.filterInsurancesByERAStatusCode(claim,chargeInsuranceList_);
          insList_ = filterInsObj.insurance_list;
        }else{
          filterInsObj = selfObj.filterInsurancesByERAStatusCode(claim,PatientInsuranceList_);
          insList_ = filterInsObj.insurance_list;
        }
        if(insList_.length<=0 && filterInsObj.type){
          var dos_date = new DatePipe('en-US').transform(claim['dos_date'], 'MM/dd/yyyy');
          ins_error = `To proceed with EOB payment posting, Add ${filterInsObj.type} insurance to dos ${dos_date} `;
        }

        let pid = '';
        let location_id = '';
        if(claim){
          if((claim['claim_status_code'] == 19 || claim['claim_status_code'] == 20)  && claim['era_errors'] && claim['era_errors'].length>0 && this.current_practice_id != PRACTICEIDs.ARIZONA_HEART_SPECIALIST){
            next_responsible_error = `To proceed with EOB payment posting, ${claim['era_errors'][0]['error_message']}.`;
          }
          era_claim_id_ = claim.era_claim_id;
          pid = claim.pid;
          location_id = claim.location_id;
          var payment_by = [];
          if(this.current_practice_id != PRACTICEIDs.SHSS){
            payment_by = chargeInsuranceList_.filter(p=>p.plan_id == claim.plan_id);
          }else{
            payment_by = PatientInsuranceList_.filter(p=>p.plan_id == claim.plan_id);
          }
          if(payment_by && payment_by.length > 0)
          {
            payment_by_ =  payment_by[0].insurance_id;// value
          }
        }
        

        selfObj.ChargeInsuranceArr.push(
          selfObj.fb.group({
            billing_charge_id: [element['billing_charge_id']],
            patient_name: [element['full_name']?element['full_name'] : element['patient_name']],
            dos: [element['dos_date']],
            era_claim_id: [era_claim_id_],
            payment_by: [payment_by_],
            next_responsibility_id: [null],
            PatientInsuranceList:[PatientInsuranceList_],
            ChargesInsuranceList:[chargeInsuranceList_],
            nextResponsibilityArray:[[]],
            pid : pid,
            location_id : location_id,
            invalid_insurance_error : [ins_error],
            invalid_next_responsible_error : [next_responsible_error],
            invalid_next_responsible_global_error : [next_responsible_error],
            originalInsuranceListTemp : [originalinsurancelist]
          })
        )

        // set next responsibility after added into list.
        selfObj.setNextResponsibilityItem(payment_by_,selfObj.ChargeInsuranceArr.controls[selfObj.ChargeInsuranceArr.length-1]);
        let row = selfObj.ChargeInsuranceArr.controls[selfObj.ChargeInsuranceArr.length-1];
        //Setting Default Next Responsible Plan
        this.setDefaultItemForNextResponsibilityForMultiple(row,claim,payment_by_);
        this.setNextResponsibleErrorForMultiple(row,claim);
        
      });
    }
    // Remove Top Empty Row
    this.ChargeInsuranceArr.removeAt(0);
  }

  linkMultipleInsurances(){
    this.IsformSubmitted = true;
    var Obj = Object.assign({}, this.chargeInsurancesForm.getRawValue());
    let isInvalid = false;
    Obj['charges'].forEach((element,index) => {
      if(element['invalid_insurance_error'] || element['invalid_next_responsible_error']){
        isInvalid = true;
      }
    })

    if (this.chargeInsurancesForm.valid && !isInvalid) {
      this.IsformSubmitted = false;
      this.LinkInsurancesErrors = [];
      var paramObj = [];
      Obj['charges'].forEach((element,index) => {

        var insurances = this.ChargeInsuranceArr.controls[index].get('PatientInsuranceList').value;
        var payment_by = insurances.filter(p=>p.insurance_id == element.payment_by)
        if(payment_by && payment_by.length > 0)
        {
          paramObj.push({
              billing_charge_id: element.billing_charge_id,
              era_claim_id: element.era_claim_id,
              insurance_id: payment_by[0].insurance_id,
              plan_id: payment_by[0].plan_id,
              plan_name: payment_by[0].plan_name,
              responsible_party: payment_by[0].type,
              next_responsible_plan_id: element.next_responsibility_id.plan_id,
              next_responsible_plan_name: element.next_responsibility_id.plan_name,
              next_responsible_insurance_id: element.next_responsibility_id.insurance_id,
              next_responsible_party: element.next_responsibility_id.type,
            });
        }

      });
     
      if(paramObj && paramObj.length > 0)
      {
        if(this.setting && this.setting.claimsList && this.setting.claimsList.length>0){
          for(let i=0;i<paramObj.length;i++){
            for(let j=0;j<this.setting.claimsList.length;j++){
              if(paramObj[i]['era_claim_id'] == this.setting.claimsList[j]['era_claim_id']){
                paramObj[i]['trace_id'] =  this.setting.claimsList[j]['trace_id'];
                paramObj[i]['era_plan_name'] =  this.setting.claimsList[j]['era_plan_name'];
                break;
              }
            }
  
          }
        }
        

        this.shareData.showHideLoader('show');
        this.billingService.linkClaimInsurances(paramObj).subscribe(res => {
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if (response.code == 0) {
            
            var successed  = response.data.filter(p=>p.status==true);
            var errored  = response.data.filter(p=>p.status==false);

            if(errored.length<=0){
              this.toasterService.success('Insurance updated successfully.');
              this.popupDone.emit({ action:'close', status:true });
            }
            else{

              if(successed.length>0)
                 this.toasterService.success('(' + successed.length + ') Claim Insurance updated successfully.');

                 errored.forEach(element => {

                  var obj  = this.getClaimDetail(element.era_claim_id);
                  this.LinkInsurancesErrors.push({
                    patient_name: obj['patient_name'],
                    dos: obj['dos'],
                    message: element.message,
                  });
                 });

                 if(this.LinkInsurancesErrors.length>0){
                  this.alertModalRef = this.modalService.open(this.statusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
                  this.alertModalRef.result.then((res) => { 
                    //on close
                    this.popupDone.emit({ action:'close', status:true });
                  },()=>{
                    //on dismiss
                    this.popupDone.emit({ action:'close', status:true });
                  });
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
      else{
        this.toasterService.info("Please link insurance for atleast one claim.");
      }
      
    }
  }

  getClaimDetail(era_claim_id){

    var obj = null;
    this.ChargeInsuranceArr.controls.forEach(charge => {
      if(charge.get('era_claim_id').value == era_claim_id)
      {
        obj = {
            patient_name:charge.get('patient_name').value,
            dos:charge.get('dos').value
        }
        return false;
      }

    });

    return obj;
  }

  setNextResponsibilityItem(insurance_id,charge) {
    charge.get('nextResponsibilityArray').setValue([]);
    var nextResponsibilityArray = [];
    charge.get('next_responsibility_id').setValue(null);
    charge.get('next_responsibility_id').enable();

    if (insurance_id) {
      let originalList = charge.get('originalInsuranceListTemp').value;
      var index = originalList.findIndex(p => p.insurance_id == insurance_id);
      //We need to display all insurances in Next Responsible which match the type Payment By Insurance
      //ForExample if Payment By is Secondary then we will start from Secodary insurance
      //and display all from top to bottom starting Secondary Insurance in Next Responsible.
      if(index>=0){
        for(let i=0;i < originalList.length;i++){
          if(originalList[i]['type'] == originalList[index]['type']){
            index = i;
            break;
          }
        }
        for (var i = index; i < originalList.length; i++) {
          if(originalList[i]['active']){
            let Item = originalList[i];
            nextResponsibilityArray.push(Item);
          }
        }
      }
      

      // add Patient at last
      if (nextResponsibilityArray.filter(p => p.insurance_id == '-1').length <= 0) {
        nextResponsibilityArray.push({
          insurance_id: -1,
          plan_id: -1,
          plan_name: 'Patient',
          plan_name_ex: 'Patient',
          type: "PA",
          responsible_party: "PA",
          priority_order: nextResponsibilityArray.length > 0 ? nextResponsibilityArray.length - 1 : 0
        });

      }
    }

    if(nextResponsibilityArray.length>0){
      charge.get('next_responsibility_id').setValidators([Validators.required]);
      charge.get('next_responsibility_id').setErrors({required : true});
    }else{
      charge.get('next_responsibility_id').clearValidators();
    }

    charge.get('next_responsibility_id').updateValueAndValidity();
    charge.get('nextResponsibilityArray').setValue(nextResponsibilityArray);
  }


  close(action)
  {
    this.popupDone.emit({ action:action,status:false });
  }
  openInsurancePopup(popupRef,formType='',isMultiple=false,charge=null){
    console.log(this.setting);
    if(isMultiple){
      if(charge && charge['pid']){
        this.patient_id = charge['pid'];
        this.insurancePopupSettings['id'] = charge['payment_by'];
        this.insurancePopupSettings['current_patient'] = {
          pid : charge['pid'],
          name : charge['patient_name'],
          default_location : charge['location_id']? charge['location_id'] : ''
        };
        this.insurancePopupSettings['modal'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }

    }else{
      if(this.setting && this.setting.claim && this.setting.claim['pid']){
        this.patient_id = this.setting.claim['pid'];
        this.insurancePopupSettings['id'] = this.form.payment_by.value;
        this.insurancePopupSettings['current_patient'] = {
          pid : this.setting.claim['pid'],
          name : this.setting.claim['full_name'],
          default_location : this.setting.claim['location_id']
        };
        this.insurancePopupSettings['modal'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
    
  }
  filterInsurancesByERAStatusCode(claim,PatientInsuranceList_){
    if(claim['status_code']){
      if(claim['status_code'].toLowerCase().indexOf('primary')>-1){
        let list = PatientInsuranceList_.filter(p=>p.type == 'P');
        return {insurance_list : list, type : "primary"};
      }else if(claim['status_code'].toLowerCase().indexOf('secondary')>-1){
        let list = PatientInsuranceList_.filter(p=>p.type == 'S');
        return {insurance_list : list, type : "secondary"};
      }else if(claim['status_code'].toLowerCase().indexOf('tertiary')>-1){
        let list = PatientInsuranceList_.filter(p=>p.type == 'T');
        return {insurance_list : list, type : "tertiary"};
      }else{
        return {insurance_list : PatientInsuranceList_, type : null};
      }
    }
  }
  getPatientInsurances(pid){
    return new Promise((resolve,reject)=>{
      if(pid){
        let paramObj = {
          params : {
            pid : pid
          }
        }
        this.patientService.getInsuranceListing(paramObj).subscribe(res=>{
          let response = res['response'];
          if(response.code == 0){
            let data = response['data']? response['data'] : [];
            for(let i=0;i<data.length;i++){
              if(data[i]['company']['id']){
                data[i]['plan_id'] = data[i]['company']['id'];
                data[i]['insurance_id'] = data[i]['id'];
              }
            }
            resolve(data);
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.toasterService.error(err.message);
        });
      }else{
        resolve(null);
      }
    });
  }
  setUpdatedInsuranceList(evt){
    if(this.setting.whichPopup == 'LinkSingleClaimInsurances'){
      this.openLinkInsurances();
    }else if(this.setting.whichPopup == 'LinkMultipleClaimInsurances'){
      this.getInsurancesForMultipleClaims();
    }
  }
  onPaymentByChange(evt,charge=null){
    console.log("Payment By:",evt)
    if(this.setting.whichPopup == 'LinkSingleClaimInsurances'){
      this.nextResponsibilityArray = [];
      this.setNextResponsibility(evt);
      if(evt){
        this.setDefaultItemForNextResponsibility(true)
      }
      this.setNextResponsibleError();

    }else if(this.setting.whichPopup == 'LinkMultipleClaimInsurances'){
      this.setNextResponsibilityItem(evt,charge);
      let billing_charge_id = charge.get("billing_charge_id").value;
      var claim = this.setting.claimsList.find(p=>p.billing_charge_id == billing_charge_id);
      this.setDefaultItemForNextResponsibilityForMultiple(charge,claim,evt,true);
      this.setNextResponsibleErrorForMultiple(charge,claim);
    }
    
  }
  setNextResponsibleError(){
    if(this.nextResponsibilityError){
      this.form.next_responsibility_error.setErrors(null);
      let payment_by_val = this.form.payment_by.value;
      let next_responsible_val = this.form.next_responsibility_id.value;
      if(!next_responsible_val || (next_responsible_val && next_responsible_val['type'] == 'PA' && this.setting.claim.payment_amount != 0)){
          this.form.next_responsibility_error.setErrors({customError: this.nextResponsibilityError});
      }else{
          this.form.next_responsibility_error.setErrors(null);
      }
    }
  }
  setNextResponsibleErrorForMultiple(charge,claim){
    let nextResponsibilityError = charge.get('invalid_next_responsible_global_error').value;
    if(nextResponsibilityError){
      charge.get('invalid_next_responsible_error').reset();
      let payment_by_val = charge.get('payment_by').value;
      let next_responsible_val = charge.get('next_responsibility_id').value;
      if(!next_responsible_val || (next_responsible_val && next_responsible_val['type'] == 'PA' && claim['payment_amount'] != 0)){
          charge.get('invalid_next_responsible_error').setValue(nextResponsibilityError);
      }else{
        charge.get('invalid_next_responsible_error').reset();
      }
    }
  }
  setDefaultItemForNextResponsibility(onChange=false){
    var next = this.nextResponsibilityArray.filter(p=>p.plan_id == this.setting.claim.next_responsible_plan_id);

    if((this.nextResponsibilityArray.length>1 && this.setting.claim.next_responsible_plan_id == -1) || onChange || (next.length<=0)){

      //Because of inactive entry index we have to PatientInsuranceList here and
      //We have to remove nextRespList Array from here because  it does not have inactive
      let paymentBy = this.form.payment_by.value;
      let paymentByObj = this.PatientInsuranceList.find(p=>p.id == paymentBy);
      let setting_plan_obj = this.PatientInsuranceList.find(p=>p.plan_id == this.setting.claim.plan_id);
      var next = this.nextResponsibilityArray.filter(p=>p.plan_id == this.setting.claim.next_responsible_plan_id);
      if(paymentByObj && paymentByObj['type']){
        //ager popup me payment by ki type Bahir wali plan ki type se matched hai
        // then use next resp of main setting obj.
        if(setting_plan_obj && (setting_plan_obj['type'] == paymentByObj['type']) && next && next.length>0 && this.setting.claim.next_responsible_plan_id != -1){
          this.form.next_responsibility_id.setValue(next[0]);
        }else{
          let nextRespObj = this.nextResponsibilityArray.find(p=>p.priority_order == (paymentByObj['priority_order']+1));
          if(nextRespObj){
            this.form.next_responsibility_id.setValue(nextRespObj);
          }else{
            //If no responsible found then we will select Patient which is saved in last index.
            this.form.next_responsibility_id.setValue(this.nextResponsibilityArray[this.nextResponsibilityArray.length-1]);
          }
        }
      }else{
        this.form.next_responsibility_id.setValue(this.nextResponsibilityArray[this.nextResponsibilityArray.length-1]);
      }
    }else{
      this.form.next_responsibility_id.setValue(next[0]);
    }
  }
  setDefaultItemForNextResponsibilityForMultiple(row,claim,payment_by_,onChange=false){
    let nextResList = row.get('nextResponsibilityArray').value;
    var next = nextResList.filter(p => claim && (p.plan_id == claim.next_responsible_plan_id));

    if((nextResList.length>1 && claim && claim.next_responsible_plan_id == -1) || onChange || next.length<=0){

      //Because of inactive entry index we have to PatientInsuranceList here and
      //We have to remove nextRespList Array from here because  it does not have inactive
      
      let paymentByObj = row.get('originalInsuranceListTemp').value.find(p=>p.id == payment_by_);
      let setting_plan_obj = row.get('originalInsuranceListTemp').value.find(p=> claim && (p.plan_id == claim.plan_id));
      var next = nextResList.filter(p=> claim && (p.plan_id == claim.next_responsible_plan_id));
      if(paymentByObj && paymentByObj['type']){
        //ager popup me payment by ki type Bahir wali plan ki type se matched hai
        // then use next resp of main setting obj.
        if(setting_plan_obj && (setting_plan_obj['type'] == paymentByObj['type']) && next && next.length>0 && claim && claim.next_responsible_plan_id != -1){
          row.get('next_responsibility_id').setValue(next[0]);
        }else{
          let nextRespObj = nextResList.find(p=>p.priority_order == (paymentByObj['priority_order']+1));
          if(nextRespObj){
            row.get('next_responsibility_id').setValue(nextRespObj);
          }else{
            //If no responsible found then we will select Patient which is saved in last index.
            row.get('next_responsibility_id').setValue(nextResList[nextResList.length-1]);
          }
        }
      }else{
        row.get('next_responsibility_id').setValue(nextResList[nextResList.length-1]);
      }
    }else{
      row.get('next_responsibility_id').setValue(next[0]);
    }
  }
}
