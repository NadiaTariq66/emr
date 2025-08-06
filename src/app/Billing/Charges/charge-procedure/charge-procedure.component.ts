import { Component, OnInit, Input, Output, EventEmitter, OnChanges, ViewChild } from '@angular/core';
import { FormArray, Validators, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter, NgbModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { forkJoin } from 'rxjs';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { alphaNumericMask } from 'src/app/shared/masks/masks';
import { isArray } from 'util';
import { effectiveDatesValidator,invalidCptValidator } from 'src/app/shared/components/validators/custom-validator';
import { formatDate } from '@angular/common';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'app-charge-procedure',
  templateUrl: './charge-procedure.component.html',
  styleUrls: ['./charge-procedure.component.css']
})
export class ChargeProcedureComponent implements OnInit,OnChanges {

  //#region " Properties "

  // chargeProcedureArr : Array<ChargeProcedure> = [];

  @Input('chargeID') chargeID;
  @Input('chargeForm') chargeForm;
  @Input('miscForm') miscForm:any;
  @Input('formSubmitted') formSubmitted = false;
  @Input('dxPointerList') dxPointerList = [];
  @Input('componentName') componentName = 'charge';
  @Input('IsViewOnly') IsViewOnly :boolean=false;
  @Input('appointmentID') appointmentID ='';
  @Input('isCreateChargeForm') isCreateChargeForm : boolean = false;
  @Input('is_hospice_enabled') is_hospice_enabled : boolean = false;
  @Input('encounter_date') encounter_date = null;
  @Output('procedureChanged') procedureChanged = new EventEmitter<any>();
  @Input('isBulkChargeForm') isBulkChargeForm : boolean = false;
  @Input('isInstitutionalCharge') isInstitutionalCharge : boolean = false;
  @Input('cptCollapsible') cptCollapsible : Array<any> = [false];
  @Input('billID') billID = '';
  @Output('CPTCodeSelected') CPTCodeSelected = new EventEmitter<any>();
  @Input('pps_rate') pps_rate = '';
  @Input('encounter_id') encounter_id = '';
  @Input('hippaReferralCodes') hippaReferralCodes = [];
  @Input('responsibleParty') responsibleParty = '';
  @Input('planAdjustBalance') planAdjustBalance : boolean = false;
  @Input('professionalChargeId') professionalChargeId : string = "";
  @Input('billingChargePayment') billingChargePayment = [];
  @Input('dos_from') dos_from = null;
  popupSettings:any = {view:'popup'};
  rowSubmitted : Array <boolean> = [];
  cptDOSMinDate = null;
  cptDOSMaxDate = null;
  cptNdcList : Array<any> = []; // Input required for Fill charge (patchCptNdcList)
  cptChargeFeeScheduleList : Array<any> = [];
  currentFeeScheduleList : Array<any> = [];
  cptValidatorCtrlsArr = ['procedure_name','dos_start','dos_end','charge_amount','unit','unit_type','ndc'];
  igonoredModifier = -1;
  modifierList = [];
  cptCodeUnitList = [];
  currentFeeScheduleIndex = -1;
  fsActiveModal;
  selectedFS  : Array<any> = [];
  rx_unit_max_length : Array <number> = [3];
  measurementUnitList = [];
  alphaNumericPatterns = alphaNumericSpaceMask();
  alphaNumericPattern = alphaNumericMask();
  totalChargeAmount = "0.00";
  chargeAmountSubscription;
  ignoredArr : Array<any> = [];

  @Input('enmList') enmList = []; // Input may or may not 
  selected_enmCode: any = null; // Input may or may not 
  checked_enmCode: string = ""; // Input may or may not
  hospiceCPTCodes = ['T2043','T2044','T2045','T2046','T2042'];
  cptRevenueCodeList : Array<any> = [];
  current_tab = 'stndrd_fee_schedule';
  cptChargeTierFeeScheduleList : Array<any> = [];
  tier_CptCodes:string = '';
  current_practice_id = localStorage.getItem('current_practice_id');
  isDisableFSSelection = false;
  @Input('billing_claims') billing_claims = []; 
  @Input('chargeSavedResponsibleParty') chargeSavedResponsibleParty = '';
  @ViewChild('ndcSelect') ndcSelect: NgSelectComponent;

  //#endregion " Properties "


  //#region " Constructor and Hookup Methods "

  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private settingService : SettingService,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
  ) { }


  ChargeProcedure = this.fb.array([
      this.fb.group({
        id : ['',[]],
        charge_id: [this.chargeID,[]],
        billing_charge_id: [this.chargeID,[]],
        cpt_code : ['',[]],
        procedure_name : ['',[Validators.required]],
        dos_start : [this.getToday(),[Validators.required]],
        dos_end : [this.getToday(),[Validators.required]],
        modifiers : ['',[]],
        charge_amount : ['0',[Validators.required]],
        diagnosis_pointer:['',[Validators.required]],
        unit : ['1',[Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')]],
        unit_type : ['UN',[Validators.required]],
        ordering_provider_id : ['',[]],
        ordering_provider_name : [null,[]],
        line_note : ['',[]],
        ctn : ['',[]],
        print_in_claim : [true,[]],
        is_emergency_procedure : ['',[]],
        adjust_balance : [this.planAdjustBalance,[]],
        family_planning : [false,[]],
        non_specific_desc : ['',[]],
        ndc : [null,[Validators.maxLength(13)]],
        rx_unit_type:['UN',[]],
        rx_units : ['1',[Validators.min(0.01)]],
        rx_no : ['',[]],
        rx_date : [null,[]],
        is_selected: ['',[]],
        is_self_pay: ['',[]],
        is_exclude_edi:[false,[]],
        order_index:['',[]],
        expected_fee : ['',[]],
        pos_code:['',[]],
        cpt_code_obj:['',[]],
        hipaa_referral_code : [null,[]],
        force_paper:[false,[]],
        pseudo_code:['',[]],
      })
    ]);

  ngOnInit() {
    var arr : Array<any> = [];
    this.cptNdcList[0] = arr;
    if(this.isInstitutionalCharge) {
      this.cptRevenueCodeList[0] = arr;
      (<FormGroup>this.ChargeProcedure.controls[0]).addControl('revenue_code',new FormControl(null,[Validators.required, Validators.maxLength(4)]));
      (<FormGroup>this.ChargeProcedure.controls[0]).addControl('revenue_code_description',new FormControl('',[]));
      (<FormGroup>this.ChargeProcedure.controls[0]).addControl('non_covered_charges',new FormControl('0',[]));
      (<FormGroup>this.ChargeProcedure.controls[0]).addControl('hipps_code_description',new FormControl('',[Validators.required]));
      this.cptValidatorCtrlsArr.push('revenue_code');
      this.cptValidatorCtrlsArr.push('hipps_code_description');
      this.ChargeProcedure.get('0').get('diagnosis_pointer').clearValidators();
      this.ChargeProcedure.get('0').get('diagnosis_pointer').updateValueAndValidity();
    }else{
      this.cptValidatorCtrlsArr.push('diagnosis_pointer');
    }
    this.form.ChargeProcedure = this.ChargeProcedure;
    this.subscribeServiceDate();
    this.setChargeAmountSubscription();
    this.setChargeAmountPristine(0);
    this.getModifierLookup();
    this.getCptCodeUnitUtilities();
    this.getDefaultUnitList();
  }
  ngOnChanges(changes){
    if(changes && changes['encounter_date'] && this.componentName== 'eSuperBill'){
      if(changes['encounter_date'].currentValue){
        this.updateChargeProcedureDOS(changes['encounter_date'].currentValue,changes['encounter_date'].currentValue);
      }else{
        this.updateChargeProcedureDOS(this.getToday(),this.getToday());
      }
    }
    if(changes && changes['dxPointerList'] && changes['dxPointerList']['currentValue'].length>0 && this.chargeForm.get('diagnosis').dirty){
      if(changes['dxPointerList']['currentValue'].length ==  changes['dxPointerList']['previousValue'].length){
        let currVal = changes['dxPointerList']['currentValue'];
        let preVal = changes['dxPointerList']['previousValue'];
        let changeExist = false;
        for(let i=0;i<currVal.length;i++){
          let codeExist = false;
          for(let j=0;j<preVal.length;j++){
            if(currVal[i]['icd10_code'] == preVal[j]['icd10_code']){
              codeExist = true;
              break;
            }
          }
          if(!codeExist){
            changeExist = true;
            break;
          }
        }
        if(changeExist){
          this.getClaimScrubberHealthChecks();
        }
      }else{
        this.getClaimScrubberHealthChecks();
      }
    }
    if(changes && changes['dos_from'] && !changes['dos_from']['firstChange'] && changes['dos_from'].currentValue){
      let currDosDate = changes['dos_from'].currentValue;
      let preDosDate = changes['dos_from'].previousValue;
      if(currDosDate && typeof currDosDate == 'object'){
        currDosDate = this.shareData.convertDate(currDosDate);
      }
      if(preDosDate && typeof preDosDate == 'object'){
        preDosDate = this.shareData.convertDate(preDosDate);
      }
      if(currDosDate != preDosDate){
        // We are commenting this func call in edit charge case first time
        // bcz it is causing confusion that when we open the charge
        // in edit case. It auto. add's the modifiers which not
        // actually exist in charge.
        // this.getClaimScrubberHealthChecks();
      }

    }
  }
  ngAfterViewInit()
  {
    //this.subscribeServiceDate();
  }

  ngOnDestroy(){
    if(this.chargeAmountSubscription){
      this.chargeAmountSubscription.unsubscribe();
    }
  }
  //#endregion " Constructor and Hookup Methods "

  //#region " Helping Methods "

  setChargeAmountSubscription(){

    this.chargeAmountSubscription = this.CPTControlsArr.valueChanges.subscribe(charges=>{

      var totalCharge = 0;
      charges.forEach((charge,index) => {

        if(!charge.charge_amount){
          charge.charge_amount = 0;
        }
        if(!isNaN(charge.charge_amount)){
          // console.log('Charge Val:',charge.charge_amount);
          var amount = (parseFloat(charge.charge_amount)*charge.unit);
          if(amount){
            // this.CPTControlsArr.at(index).get('total_charge').setValue(amount);
          }
          totalCharge = ((totalCharge) + amount);

        }

        
      });
      this.totalChargeAmount = Number(totalCharge).toFixed(2);

    });
  }

  subscribeServiceDate(){

    if(this.componentName == "eSuperBill")
    {
      this.setCPTDOSLimit(false);
      return;
    }
  }

  setCPTDOSLimit(setValidation : boolean = true){
    if(setValidation){
      if(this.form.dos_date.value){
        this.cptDOSMinDate = this.form.dos_date.value;
      }
      if(this.form.dos_date_end.value){
        this.cptDOSMaxDate = this.form.dos_date_end.value;
      }
      this.setDOS(this.form.dos_date.value,this.form.dos_date_end.value);
    }else{
      this.cptDOSMinDate = null;
      this.cptDOSMaxDate = null;
     
    }
  }

  setDOS(dos_start,dos_end){
    if(dos_start && dos_end){
      this.CPTControlsArr.controls.forEach(element => {

        let d1 : NgbDate = element.get('dos_start').value;
        let d2 : NgbDate = element.get('dos_end').value; 
        const dos_s : NgbDate = new NgbDate(d1.year,d1.month,d1.day);
        const dos_e : NgbDate = new NgbDate(d2.year,d2.month,d2.day);
        if(!element.get('id').value){
          element.get('dos_start').setValue(dos_start);
          element.get('dos_end').setValue(dos_end);
        }
        // if(dos_s.before(dos_start) || dos_s.after(dos_end)){
        //     element.get('dos_start').setValue(dos_start);
        // }
        // if(dos_e.after(dos_end) || dos_e.before(dos_start)){
        //     element.get('dos_end').setValue(dos_end);
        // }
      });

    }
  }

  procedureSelected(proCode){
    if(proCode && proCode.index>0){
      if(proCode.code==""){
        this.clearChargeProcedureValidation(proCode.index);
      }else{
        this.addChargeProcedureValidation(proCode.index);

      }

    }
    if(proCode.code != "" ){
      if(proCode['currentProcedure']){
        if(proCode['currentProcedure']['short_description']){
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').setValue(proCode['currentProcedure']['short_description']);
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').disable();
        }else if(proCode['currentProcedure']['long_description']){
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').setValue(proCode['currentProcedure']['long_description']);
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').disable();
        }else if(proCode['currentProcedure']['name']){
          let descp : string = proCode['currentProcedure']['name'].split('-');
          if(descp && descp[1]){
            this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').setValue(descp[1]);
            this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').disable();
          }
        }else{
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').setValue('');
          this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').enable();
        }
        
      }
      this.CPTControlsArr.controls[proCode.index].get('pseudo_code').setValue(proCode.pseudo_code?proCode.pseudo_code:"");
      this.getProcedureDataByCode(proCode.code , proCode.index , proCode.isManualChange,false,proCode['short_desc']);
    }else if(proCode.controlID && proCode.controlID == 'cpt_code'){
      if(this.responsibleParty=='PA' && this.componentName== 'charge'){
        this.CPTControlsArr.controls[proCode.index].get('is_self_pay').setValue(true);
      }else{
        this.CPTControlsArr.controls[proCode.index].get('is_self_pay').setValue(false);
      }
      this.CPTControlsArr.controls[proCode.index].get('modifiers').setValue('');
      this.CPTControlsArr.controls[proCode.index].get('adjust_balance').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('family_planning').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('force_paper').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('is_exclude_edi').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('ndc').setValue(null);
      this.CPTControlsArr.controls[proCode.index].get('pseudo_code').setValue('');
      //if( this.CPTControlsArr.controls[proCode.index].get('id').value==""){
        this.CPTControlsArr.controls[proCode.index].get('charge_amount').setValue('0');
        this.CPTControlsArr.controls[proCode.index].get('expected_fee').setValue('');
      //}
      this.cptNdcList[proCode.index] = [];
      if(this.isInstitutionalCharge) {
        this.CPTControlsArr.controls[proCode.index].get('revenue_code').setValue(null);
        this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').setValue('');
        this.CPTControlsArr.controls[proCode.index].get('hipps_code_description').enable();
        this.cptRevenueCodeList[proCode.index] = [];
      }
      var newArr : Array<any> = [];
      this.cptChargeFeeScheduleList[proCode.index] = newArr;
      this.currentFeeScheduleList = newArr;
      this.cptChargeTierFeeScheduleList[proCode.index] = newArr;
      this.CPTControlsArr.controls[proCode.index].get('pos_code').setValue(null);
      this.CPTCodeSelected.emit({index:proCode.index,cpt_code:null,is_set_pos : true,isManualChange:true});
    }

     //Check  Is selected Procedure is an ENM CODE
     if(this.componentName == "eSuperBill")
     {
        this.IsENMCode(proCode.code,proCode.index);
     }
  }

  clearChargeProcedureValidation(index){
    for(let ctrl in this.cptValidatorCtrlsArr){
      this.CPTControlsArr.at(index).get(this.cptValidatorCtrlsArr[ctrl]).clearValidators();
      this.CPTControlsArr.at(index).get(this.cptValidatorCtrlsArr[ctrl]).updateValueAndValidity({emitEvent:false});
    }

  }

  addChargeProcedureValidation(index){
    for(let ctrl in this.cptValidatorCtrlsArr){
      this.CPTControlsArr.at(index).get(this.cptValidatorCtrlsArr[ctrl]).setValidators([Validators.required]);
      this.CPTControlsArr.at(index).get(this.cptValidatorCtrlsArr[ctrl]).setErrors({required : true});
      this.CPTControlsArr.at(index).get(this.cptValidatorCtrlsArr[ctrl]).updateValueAndValidity({emitEvent:false});
    }
    this.CPTControlsArr.at(index).get('unit').setValidators([Validators.pattern('\[1-9\]\[0-9\]*')]);
    this.CPTControlsArr.at(index).get('unit').setErrors({pattern : true});
    this.CPTControlsArr.at(index).get('unit').updateValueAndValidity({emitEvent:false});

    this.CPTControlsArr.at(index).get('ndc').setValidators([Validators.maxLength(13)]);
    this.CPTControlsArr.at(index).get('ndc').setErrors({maxlength : true});
    this.CPTControlsArr.at(index).get('ndc').updateValueAndValidity({emitEvent:false});

    if(this.isInstitutionalCharge) {
      this.CPTControlsArr.at(index).get('revenue_code').setValidators([Validators.required,Validators.maxLength(4)]);
      this.CPTControlsArr.at(index).get('revenue_code').setErrors({maxlength : true,required:true});
      this.CPTControlsArr.at(index).get('revenue_code').updateValueAndValidity({emitEvent:false});
    }
    
    
  }
  
cptChargeChangeDetection(evt,showLoader:boolean = false, isManualChange : boolean = false){
    // console.log('Date Selected:',evt.chargeProcedure.value);
    var cptObj = evt.chargeProcedure.value;
    if(cptObj.cpt_code!=""){
      var modType = typeof cptObj.modifiers;
      if(modType=="string"){

      }else{
        var arr : Array<any> = cptObj.modifiers;
        cptObj.modifiers = arr.toString();
      }
      var param = {
        index : evt.index,
        cpt_code :cptObj.cpt_code,
        modifier : cptObj.modifiers
      }
      this.getCptFeeScheduleChargeListing(param,showLoader,false,isManualChange);


    }

  }

  IsENMCode(code,index){

    var isENM: boolean = false;
    for(var i=0; i<=this.enmList.length-1 ; i++)
    {
      this.enmList[i]["subcodes_objects"].map((item, j) => {
        if (item.CPT_CODE == code){
          isENM = true;
          code = item;
          i = this.enmList.length;
        }
      });
    }
    
    if(isENM)
    {
      if (code["is_selected"]!="1")
        this.setCheckBoxsState(code);
      this.CPTControlsArr.controls[index].get('is_selected').setValue("1");
    }
    else
    {
      this.CPTControlsArr.controls[index].get('is_selected').setValue("");
    }
      
  }

  setCheckBoxsState(code)
  {
    if(this.selected_enmCode && this.selected_enmCode["subcodes_objects"])
    {
      this.selected_enmCode["subcodes_objects"].map((item, i) => {
          if (item.CPT_CODE == code.CPT_CODE)
             code["is_selected"] == "1" ? item["is_selected"] = "" : item["is_selected"] = "1";
          else
             item["is_selected"] = "";
       });
    }
  }

  getProcedureDataByCode(cptCode,index,isManualChange = false,calledFromTemplates=false,short_desc,callPPSRate=true){
    var paramObj ={params : {cpt_code : cptCode,displayLoader:false}}
    let cpt_pos_code = null;
    if(short_desc){
      paramObj.params['short_desc'] = short_desc;
    }
    var insurances = this.form.insurance_name.value
    var insuranceType = this.form.responsible_party.value;
    if(insurances){
      for(let i=0;i<insurances.length;i++){
        if(insurances[i].type==insuranceType){
          paramObj.params['plan_id'] = insurances[i].plan_id;
          break;
        }
      }
    }else{
      paramObj.params['plan_id']  = "";
    }
    this.settingService.getProcedureListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data : any = [];
          if(response.data['cpt_code']){
            data = response.data['cpt_code'];
          }else{
            data = response.data;

          }
          console.log('GET CPT By Code:',response.data);
          if(!calledFromTemplates){
            if(data[0]){
              var data = data[0];
              if(this.CPTControlsArr.controls[index]){
              cpt_pos_code = data['pos_code']? data['pos_code'] : null;
              this.CPTControlsArr.controls[index].get('pos_code').setValue(cpt_pos_code);

              /* To Get NDC Code List By CPT ID */
              // this.getProcedureDataByID(data.id,index);       
              if(this.responsibleParty=='PA' && this.componentName== 'charge'){
                this.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
              }else if(data['cpt_code']){
                this.CPTControlsArr.controls[index].get('is_self_pay').setValue(data.is_bill_to_patient);
              }
              var defaultModifiers : any = data.default_modifier;
              if(data.default_modifier){
                defaultModifiers =  defaultModifiers.split(',');
              }
              //console.log('Default Midifier:',defaultModifiers);
              this.CPTControlsArr.controls[index].get('adjust_balance').setValue(data.adjust_balance==true?data.adjust_balance:this.planAdjustBalance==true?this.planAdjustBalance:data.adjust_balance);
              this.CPTControlsArr.controls[index].get('family_planning').setValue(data.family_planning);
              this.CPTControlsArr.controls[index].get('force_paper').setValue(data.force_paper);
              this.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(data.is_exclude_edi);
              if(!this.CPTControlsArr.controls[index].get('cpt_code_obj').value.is_pps_code){
                this.CPTControlsArr.controls[index].get('modifiers').setValue(defaultModifiers);
              }
              if(this.is_hospice_enabled){
                this.setDefaultHospiceModifier(index);
              }
              if(data['ndc_codes']){
                this.formatNDCCodesInDashes(data['ndc_codes']);
                if(data['ndc_codes'].length==1){
                  var ndc_codes:number=data['ndc_codes'][0].ndc_code;
                  this.CPTControlsArr.at(index).get('ndc').setValue(ndc_codes);
                }  
                 if(this.cptNdcList[index]){
                  this.cptNdcList[index] = data['ndc_codes'];
                }else{
                  var arr : Array<any> = [];
                  this.cptNdcList[index] = arr;
                  this.cptNdcList[index] = data['ndc_codes'];
                }
              }
              if(this.isInstitutionalCharge){
                if(data['revenue_code']){
                  data['revenue_code'] = JSON.parse(data['revenue_code']);
                  if(this.cptRevenueCodeList[index]){
                    this.cptRevenueCodeList[index] = data['revenue_code'];
                  }else{
                    var arr : Array<any> = [];
                    this.cptRevenueCodeList[index] = arr;
                    this.cptRevenueCodeList[index] = data['revenue_code'];
                  }
                  if(isArray(data['revenue_code']) && data['revenue_code'].length == 1){
                    this.CPTControlsArr.controls[index].get('revenue_code').setValue(data['revenue_code'][0]['revenue_code']);
                    this.CPTControlsArr.controls[index].get('revenue_code_description').setValue(data['revenue_code'][0]['description']);
                  }
                }
              }
              this.getClaimScrubberHealthChecksListing(cptCode).then((scrubRes)=>{
              this.getHealthChecksListing(cptCode).then(() => {
                  let modList = this.CPTControlsArr.controls[index].get('modifiers').value;
                  if(typeof modList == 'object' && modList){
                    if(modList.length>0){
                      modList = modList.join(',');
                    }else{
                      modList = "";
                    }
                  }
                  let cptFSParams = {
                    modifier : modList,
                    cpt_code : cptCode,
                    index : index
                  }
                  this.getCptFeeScheduleChargeListing(cptFSParams,false,false,isManualChange).then(()=>{
                  // this.CPTControlsArr.controls[index].get('pos_code').setValue(data['pos_code']);
                  if(this.pps_rate && this.pps_rate != '' && callPPSRate){
                    this.getMedicareFQHCListing(cptFSParams);
                  }
                  let claim_scrub_pos_param = null;
                  if(scrubRes && scrubRes['claim_scrub_pos']){
                    claim_scrub_pos_param = scrubRes['claim_scrub_pos'];
                  }
                  this.CPTCodeSelected.emit({index:index,cpt_code:data,is_set_pos : true,claim_scrub_pos : claim_scrub_pos_param,isManualChange:isManualChange});
                })
              })
              })
             }
            }else{
              if(this.CPTControlsArr.controls[index]){
              if(!this.CPTControlsArr.controls[index].get('cpt_code_obj').value.is_pps_code){
                this.resetCptData(index,isManualChange);
              }
              this.getClaimScrubberHealthChecksListing(cptCode).then((scrubRes)=>{
              this.getHealthChecksListing(cptCode).then(() => {
                let modifiersVal = this.CPTControlsArr.controls[index].get('modifiers').value;
                if(typeof modifiersVal == 'object' && modifiersVal){
                  if(modifiersVal.length>0){
                    modifiersVal = modifiersVal.join(',');
                  }else{
                    modifiersVal = "";
                  }
                }
                let cptFSParams = {
                  modifier : modifiersVal ,
                  cpt_code : cptCode,
                  index : index
                }
                this.getCptFeeScheduleChargeListing(cptFSParams,false,false,isManualChange).then(()=>{
                if(this.pps_rate && this.pps_rate != '' && callPPSRate){
                  this.getMedicareFQHCListing(cptFSParams);
                }
                let claim_scrub_pos_param = null;
                if(scrubRes && scrubRes['claim_scrub_pos']){
                  claim_scrub_pos_param = scrubRes['claim_scrub_pos'];
                }
                this.CPTCodeSelected.emit({index:index,cpt_code:data,is_set_pos : true,claim_scrub_pos : claim_scrub_pos_param,isManualChange:isManualChange});
              })
              })
              });
             }
            }
          }else if(calledFromTemplates){
            if(data[0]){
              var data = data[0];
              if(this.CPTControlsArr.controls[index]){
              if(data['ndc_codes']){
                this.formatNDCCodesInDashes(data['ndc_codes']);
                if(this.cptNdcList[index]){
                  this.cptNdcList[index] = data['ndc_codes'];
                }else{
                  var arr : Array<any> = [];
                  this.cptNdcList[index] = arr;
                  this.cptNdcList[index] = data['ndc_codes'];
                }
              }
            }
              if(this.isInstitutionalCharge && data['revenue_code']){
                data['revenue_code'] = JSON.parse(data['revenue_code']);
                if(this.cptRevenueCodeList[index]){
                  this.cptRevenueCodeList[index] = data['revenue_code'];
                }else{
                  var arr : Array<any> = [];
                  this.cptRevenueCodeList[index] = arr;
                  this.cptRevenueCodeList[index] = data['revenue_code'];
                }
              }
              this.CPTCodeSelected.emit({index:index,cpt_code:data,is_set_pos : true,isManualChange:isManualChange});
            }
            if(this.is_hospice_enabled){
              this.setDefaultHospiceModifier(index);
            }
            if(this.CPTControlsArr.controls[index]){
            this.getClaimScrubberHealthChecksListing(cptCode).then((scrubRes)=>{
              this.getHealthChecksListing(cptCode).then(()=>{
                let modifiersVal = this.CPTControlsArr.controls[index].get('modifiers').value;
                if(typeof modifiersVal == 'object' && modifiersVal){
                  if(modifiersVal.length>0){
                    modifiersVal = modifiersVal.join(',');
                  }else{
                    modifiersVal = "";
                  }
                }
                let cptFSParams = {
                  modifier : modifiersVal,
                  cpt_code : cptCode,
                  index : index
                }
                this.getCptFeeScheduleChargeListing(cptFSParams,false,false,isManualChange).then(()=>{
                if(this.pps_rate && this.pps_rate != '' && callPPSRate){
                  this.getMedicareFQHCListing(cptFSParams);
                }
              });
              });   
            });  
           }  
          }
        }else{
         this.resetCptData(index,isManualChange);
        }
      }else{
        this.toasterService.error(response.msg);
        this.resetCptData(index,isManualChange);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.resetCptData(index,isManualChange);

    });
  }

  patchCptNdcList(obsArr){
    let selfObj = this;
    if(obsArr.length>0){
      var count = 0;
      forkJoin(obsArr).subscribe(res=>{
        for(let index in res){
            var response = res[index]['response'];
            if(response.code==0){
              if(response.data){
                let cpt_code = response.data['cpt_code'] && response.data['cpt_code'].length>0? response.data['cpt_code'][0] : null;
                if(selfObj.CPTControlsArr.controls[index]){
                if(response.data['cpt_code'] && response.data['cpt_code'].length>1){
                  for(let i=0;i<response.data['cpt_code'].length;i++){
                    if(response.data['cpt_code'][i]['revenue_code']){
                      cpt_code = response.data['cpt_code'][i];
                      break;
                    }
                  }
                }
                //Create Charge from eSuperbill scenario 
                //We need to bind some checkboxes data from procedure details
                if(selfObj.billID && !selfObj.chargeID && cpt_code){
                  if(selfObj.responsibleParty=='PA' && this.componentName== 'charge'){
                  selfObj.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
                  }else{
                  selfObj.CPTControlsArr.controls[index].get('is_self_pay').setValue(cpt_code['is_bill_to_patient']);
                  }
                  selfObj.CPTControlsArr.controls[index].get('adjust_balance').setValue(cpt_code['adjust_balance']==true?cpt_code['adjust_balance']:selfObj.planAdjustBalance==true?selfObj.planAdjustBalance:cpt_code['adjust_balance']);
                  selfObj.CPTControlsArr.controls[index].get('family_planning').setValue(cpt_code['family_planning']);
                  selfObj.CPTControlsArr.controls[index].get('force_paper').setValue(cpt_code['force_paper']);
                  selfObj.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(cpt_code['is_exclude_edi']);
                  
                }
                if(selfObj.isInstitutionalCharge && cpt_code && cpt_code['revenue_code']){
                    cpt_code['revenue_code'] = JSON.parse(cpt_code['revenue_code']);
                    if(selfObj.cptRevenueCodeList[index]){
                      selfObj.cptRevenueCodeList[index] = cpt_code['revenue_code'];
                    }else{
                      var arr : Array<any> = [];
                      selfObj.cptRevenueCodeList[index] = arr;
                      selfObj.cptRevenueCodeList[index] = cpt_code['revenue_code'];
                    }
                    if((selfObj.billID || selfObj.professionalChargeId) && !selfObj.chargeID && cpt_code){
                      if(isArray(cpt_code['revenue_code']) && cpt_code['revenue_code'].length == 1){
                        selfObj.CPTControlsArr.controls[index].get('revenue_code').setValue(cpt_code['revenue_code'][0]['revenue_code']);
                        selfObj.CPTControlsArr.controls[index].get('revenue_code_description').setValue(cpt_code['revenue_code'][0]['description']);
                      }
                    }
                }
                selfObj.formatNDCCodesInDashes(response.data['ndc_codes']);
                if(selfObj.cptNdcList[index]){
                  selfObj.cptNdcList[index] = response.data['ndc_codes'];
                }else{
                  var arr : Array<any> = [];
                  selfObj.cptNdcList[index] = arr;
                  selfObj.cptNdcList[index] = response.data['ndc_codes'];
                }
                if(cpt_code && cpt_code['pos_code']){
                  if(selfObj.CPTControlsArr.controls[index]){
                      selfObj.CPTControlsArr.controls[index].get('pos_code').setValue(cpt_code['pos_code']);
                  }
                }else{
                  if(selfObj.CPTControlsArr.controls[index]){
                      selfObj.CPTControlsArr.controls[index].get('pos_code').setValue(null);
                  }
                }
               }
               this.zeroChargeAmountForLabCodes(cpt_code?cpt_code['cpt_code']:"");
              }

            }else if(response.code==-1){
              this.toasterService.error(response.msg);
            }else if(response.code==1){
              this.toasterService.info(response.msg);

            }
          }
          this.CPTCodeSelected.emit({index:0,cpt_code:null,is_set_pos : false});
      },err=>{
        this.toasterService.error(err.message);
      })
    }
      

  }

  ignoreCptChargeModifier(index,modArr,modifierIndex){
    this.igonoredModifier = modifierIndex;
    var cptObj = this.CPTControlsArr.at(index).value;
    // if(this.ignoredArr.length==0){
    //   var arr : Array<any> = [];
    //   this.ignoredArr[index] = arr;
    // }
    if((this.ignoredArr.length>0) && (this.ignoredArr[index][modifierIndex] || this.ignoredArr[index][modifierIndex]==false) ){
      this.ignoredArr[index][modifierIndex] = !this.ignoredArr[index][modifierIndex];

    }else{
      this.ignoredArr[index][modifierIndex] = true;
    }
    if(cptObj.cpt_code!=""){
      var modType = typeof modArr;
      if(modType=="string"){

      }else{
      //   // var arr : Array<any> = modArr;
      //   var spliceArr : Array<any> = Object.assign([],modArr);
      //   spliceArr.splice(modifierIndex,1);
      //   // arr.splice(modifierIndex,1);
      //  // cptObj.modifiers = arr.toString();
      var newModArr : Array<any> = [];
        for(let i=0;i<modArr.length;i++){
          if(this.ignoredArr[index][i]!=true){
            newModArr.push(modArr[i]);

          }
          
        }
      }
      var param = {
        index : index,
        cpt_code :cptObj.cpt_code,
        // modifier :  arr.toString()
        // modifier :  cptObj.modifiers
        modifier : newModArr.toString()
      }
      this.getCptFeeScheduleChargeListing(param,true,true);
    }
  }

  resetCptData(index,isManualChange = false){
    this.CPTControlsArr.controls[index].get('modifiers').setValue('');
    this.CPTControlsArr.controls[index].get('ndc').setValue(null);
    this.CPTControlsArr.controls[index].get('adjust_balance').setValue(this.planAdjustBalance);
    this.CPTControlsArr.controls[index].get('family_planning').setValue(false);
    this.CPTControlsArr.controls[index].get('force_paper').setValue(false);
    this.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(false);
    if(this.responsibleParty=='PA' && this.componentName== 'charge'){
    this.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
    }else{
    this.CPTControlsArr.controls[index].get('is_self_pay').setValue(false);
    }
    this.cptNdcList[index] = [];
    if(this.isInstitutionalCharge) {
      this.CPTControlsArr.controls[index].get('revenue_code').setValue(null);
      this.cptRevenueCodeList[index] = [];
    }
    
    if(this.is_hospice_enabled){
      this.setDefaultHospiceModifier(index);
    }
    this.CPTControlsArr.controls[index].get('pos_code').setValue(null);
    this.CPTCodeSelected.emit({index:index,cpt_code:null,is_set_pos : true,isManualChange:isManualChange});
  }

  getCptFeeScheduleChargeListing(obj,showLoader : boolean=false,clearIgnoreModArr = false, isManualChange = false){
    let selfObj = this;
    this.arrangeFeeScheduleIndexing();
    return new Promise((resolve, reject) => {
      console.log('Charge Procede:',obj,);
      this.selectedFS = [];
      var paramObj = {
        cpt_code : obj.cpt_code,
        modifier : obj.modifier,
        plan_id : '',
        provider_id : this.form.rendering_provider_id.value,
        location_id : this.form.location_id.value?(this.form.location_id.value.id?this.form.location_id.value.id : this.form.location_id.value):'',
        dos_start : null,
        dos_end : null
      }
      var newIndex ;
      var cptObj = selfObj.CPTControlsArr.at(obj.index) ? selfObj.CPTControlsArr.at(obj.index).value : null;
      if(obj.index==0 && cptObj && cptObj.cpt_code_obj && cptObj.cpt_code_obj.is_pps_code==true){
        newIndex = this.CPTControlsArr.controls.map(j=>j.get('cpt_code').value).indexOf(obj.cpt_code);
      }else{
        newIndex = obj.index;
      }
      if(selfObj.CPTControlsArr.at(newIndex).get('pseudo_code').value){
        paramObj['pseudo_code'] = selfObj.CPTControlsArr.at(newIndex).get('pseudo_code').value;
      }
      var chargeProcedure = selfObj.CPTControlsArr.at(newIndex).value;
      var insurances = selfObj.form.insurance_name.value
      var insuranceType = selfObj.form.responsible_party.value;
      let isModifier50Exist = false;
    if(clearIgnoreModArr==false){
      if(chargeProcedure.modifiers){
        if(typeof chargeProcedure.modifiers =='object'){
          var mArr : Array<any> = [];
          this.ignoredArr[newIndex] = mArr;
          for(var i=0;i<chargeProcedure.modifiers.length;i++){
            this.ignoredArr[newIndex][i] = false;
            if(chargeProcedure.modifiers[i] == '50'){
              isModifier50Exist = true;
            }
      
          }

        }else if(typeof chargeProcedure.modifiers =='string'){
          if(chargeProcedure.modifiers!=""){
              var mArr : Array<any> = [];
              this.ignoredArr[newIndex] = mArr;
              var modArr = chargeProcedure.modifiers.split(',');
              for(var i=0;i<modArr.length;i++){
                this.ignoredArr[newIndex][i] = false;
                if(modArr[i] == '50'){
                  isModifier50Exist = true;
                }
              }
          }
        }
      }
    }
      
      
      
    if(insurances){
      for(let i=0;i<insurances.length;i++){
        if(insurances[i].type==insuranceType){
          paramObj.plan_id = insurances[i].plan_id;
          break;
        }
      }
    }else{
      paramObj.plan_id = "";
    }
    
    if(chargeProcedure.dos_end){
      var dos_end = this.dateParser.format(chargeProcedure.dos_end);
      paramObj.dos_end = convertDate(dos_end);
    }
    if(chargeProcedure.dos_start){
      var dos_start = this.dateParser.format(chargeProcedure.dos_start);
      paramObj.dos_start = convertDate(dos_start);
    }
    //If All required fields are selected then fetch the data
    if(paramObj.plan_id && paramObj.provider_id && paramObj.location_id && paramObj.cpt_code){
      if(showLoader){
        this.shareData.showHideLoader('show');
      }
      //  if(this.componentName == 'charge'){
      //   paramObj['billing_charge_id'] = this.chargeID;
      //  }
      if(this.CPTControlsArr.length > 1) {
        let cptCodeList = this.getCptCodeList();
        console.log('Cpt Code List: ' + cptCodeList);
        paramObj['cpt_code_list'] = cptCodeList;
      }
      
      this.billingService.getCptFeeScheduleChargeListing({params : paramObj}).subscribe(res=>{
        var response = res['response'];
        if(showLoader){
          this.shareData.showHideLoader('hide');
        }
        let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
        let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
        let validators = [Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))];
        //  let ctrl = this.CPTControlsArr.controls[newIndex]['controls'].procedure_name;
        let ctrlErrors = {};
        //  if(ctrl['is_scrubber_error_exist']){
        //    if(ctrl['validator']){
        //      validators.push(ctrl['validator']);
        //    }
        //    if(ctrl['errors'] && ctrl['errors']['pattern']){
        //      ctrlErrors = ctrl['errors'];
        //    }
        //  }
        

        if(response.code==0){
          let isIdExistInPaymentOrClaim = false;
          if(selfObj.CPTControlsArr.at(newIndex).get('id').value ){
            isIdExistInPaymentOrClaim=this.checkIfAnyPaymentOrClaimExistInProcedure(this.CPTControlsArr.at(newIndex).get('id').value);
          }

          var cpt_Obj = selfObj.CPTControlsArr.at(newIndex) ? selfObj.CPTControlsArr.at(newIndex).value : null;
          if((selfObj.current_practice_id == '165' || selfObj.current_practice_id == '102') && response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0 && selfObj.CPTControlsArr.at(newIndex)){
            validators.push(invalidCptValidator(cpt_Obj,selfObj))
          }else{
            var isCurrentCptLieOnTier;
            if(response.data.tier_fee_schedules_charges.length!=0){
              isCurrentCptLieOnTier = response.data.tier_fee_schedules_charges.some(tierCharge =>
                tierCharge.procedure_codes.some(cptCode => cptCode.procedure_code == obj.cpt_code)
                );
              if(isCurrentCptLieOnTier) {
                if(selfObj.cptChargeTierFeeScheduleList[newIndex]){
                  selfObj.cptChargeTierFeeScheduleList[newIndex] = response.data.tier_fee_schedules_charges
                }else{
                  var newArr : Array<any> = [];
                  selfObj.cptChargeTierFeeScheduleList[newIndex] = newArr;
                  selfObj.cptChargeTierFeeScheduleList[newIndex] = response.data.tier_fee_schedules_charges
                }
              }
                for(let i=0;i<response.data.tier_fee_schedules_charges.length;i++){
                  for(let u=0;u<response.data.tier_fee_schedules_charges[i].procedure_codes.length;u++){
                    selfObj.fillTierFeeSchedulesChargeData(response.data.tier_fee_schedules_charges[i].procedure_codes[u],isManualChange,response.data['is_override'],response.data.tier_fee_schedules_charges);
                  }
                }
            }else if(response.data.tier_fee_schedules_charges.length==0){
              var newArr : Array<any> = [];
              selfObj.cptChargeTierFeeScheduleList[newIndex] = newArr;
              if((selfObj.CPTControlsArr.at(newIndex).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && response.data['is_override']){
                selfObj.CPTControlsArr.at(newIndex).get('charge_amount').setValue('0');
              }
            }
            if(response.data.fee_schedules_charges.length!=0){
              if(selfObj.cptChargeFeeScheduleList[newIndex]){
                selfObj.cptChargeFeeScheduleList[newIndex] = response.data.fee_schedules_charges
                selfObj.cptChargeFeeScheduleList[newIndex][0]['modifier'] = chargeProcedure.modifiers;

              }else{
                var newArr : Array<any> = [];
                selfObj.cptChargeFeeScheduleList[newIndex] = newArr;
                selfObj.cptChargeFeeScheduleList[newIndex] = response.data.fee_schedules_charges
                if(selfObj.cptChargeFeeScheduleList[newIndex][0]){
                  selfObj.cptChargeFeeScheduleList[newIndex][0]['modifier'] = chargeProcedure.modifiers;
                }
                selfObj.cptChargeFeeScheduleList[newIndex] = response.data.fee_schedules_charges

              }
              var defaultData = null;
                for(let u=0;u<response.data.fee_schedules_charges.length;u++){
                  if(response.data.fee_schedules_charges[u]['is_default']){
                    defaultData = response.data.fee_schedules_charges[u];
                    break;
                  }
                }
                if(defaultData && defaultData.is_default){
                  if((selfObj.CPTControlsArr.at(newIndex).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && response.data['is_override']){
                    selfObj.CPTControlsArr.at(newIndex).get('expected_fee').setValue(defaultData.expected_fee);
                  }
                }
              //if(!isCurrentCptLieOnTier) {
                if(defaultData && defaultData.is_default){
                  if((selfObj.CPTControlsArr.at(newIndex).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && response.data['is_override']){
                    if(isModifier50Exist && (selfObj.current_practice_id == '204' || selfObj.current_practice_id == '449')){
                      selfObj.CPTControlsArr.at(newIndex).get('charge_amount').setValue((defaultData.charge*2));
                    }else{
                      selfObj.CPTControlsArr.at(newIndex).get('charge_amount').setValue(defaultData.charge);
                    }
                  }
                  selfObj.currentFeeScheduleList = selfObj.cptChargeFeeScheduleList[newIndex];
                  var modType = typeof selfObj.currentFeeScheduleList[0].modifier;
    
                  if(modType=="string"){
                  selfObj.currentFeeScheduleList[0].modifier =  selfObj.currentFeeScheduleList[0].modifier.split(',');
    
                  }
                }
              //}
            }else {
              var newArr : Array<any> = [];
              selfObj.cptChargeFeeScheduleList[newIndex] = newArr;
              selfObj.currentFeeScheduleList = selfObj.cptChargeFeeScheduleList[newIndex];
              if((selfObj.CPTControlsArr.at(newIndex).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && response.data['is_override']){
                selfObj.CPTControlsArr.at(newIndex).get('charge_amount').setValue('0');
              }
              selfObj.currentFeeScheduleList = [{procedure_code : '',modifier : ''}];
              selfObj.currentFeeScheduleList[0]['procedure_code'] = chargeProcedure.cpt_code;
              selfObj.currentFeeScheduleList[0]['modifier'] = chargeProcedure.modifiers;
              if(typeof selfObj.currentFeeScheduleList[0]['modifier']=="string"){
                var modStr : string = selfObj.currentFeeScheduleList[0]['modifier'];
                selfObj.currentFeeScheduleList[0]['modifier'] = modStr.split(',');
              }
            }
          }
          selfObj.zeroChargeAmountForLabCodes();
          selfObj.CPTControlsArr.controls[newIndex]['controls'].procedure_name.setValidators(validators);
          selfObj.CPTControlsArr.controls[newIndex]['controls'].procedure_name.setErrors(ctrlErrors);
          selfObj.CPTControlsArr.controls[newIndex]['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
          resolve(response);
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
          resolve(response.msg);
        }else if(response.code==1){
          this.toasterService.info(response.msg);
          resolve(response.msg);

        }
      },err=>{
        this.toasterService.error(err.message);
        resolve(err.message);

        if(showLoader){
          this.shareData.showHideLoader('hide');
        }

      });
      }
    })
 }

 getCptFeeScheduleList(isManualChange : boolean = false){
  console.log('Provider:',this.form.rendering_provider_id.value);
   return new Promise((resolve, reject) => {
  // console.log('Plan:',this.form.plan_id.value);
  console.log('Location:',this.form.location_id.value);
  this.selectedFS = [];
  var paramObj = {
    cpt_code : '',
    modifier : '',
    plan_id : '',
    provider_id : this.form.rendering_provider_id.value,
    location_id : this.form.location_id.value?(this.form.location_id.value.id?this.form.location_id.value.id : this.form.location_id.value):'',
    dos_start : null,
    dos_end : null
  }
  if(paramObj.location_id && paramObj.provider_id){
    var insurances = this.form.insurance_name.value
    var insuranceType = this.form.responsible_party.value;
    if(insurances){
      for(let i=0;i<insurances.length;i++){
        if(insurances[i].type==insuranceType){
          paramObj.plan_id = insurances[i].plan_id;
          break;
        }
      }
    }else{
      paramObj.plan_id='';
    }
    if(paramObj.plan_id){
      let observableList : Array<any> = [];
      let cptIndexArr : Array<any> = [];
      
      for(let i=0;i<this.CPTControlsArr.length;i++){
        var cptObj = this.CPTControlsArr.at(i).value;
        var cptCode = cptObj.cpt_code;
        if(cptCode){
          paramObj.cpt_code = cptCode;
          if(cptObj.pseudo_code){
            paramObj['pseudo_code']=cptObj.pseudo_code;
          }else{
            paramObj['pseudo_code']='';
          }
          if(cptObj.dos_end){
            var dos_end = this.dateParser.format(cptObj.dos_end);
            paramObj.dos_end = convertDate(dos_end);
          }
          if(cptObj.dos_start){
            var dos_start = this.dateParser.format(cptObj.dos_start);
            paramObj.dos_start = convertDate(dos_start);
          }
          var modType = typeof cptObj.modifiers;
          if(modType=="object"){
            paramObj.modifier = cptObj.modifiers.toString();
          }else{
            paramObj.modifier = cptObj.modifiers;
          }
          // if(this.componentName == 'charge'){
          //   paramObj['billing_charge_id'] = this.chargeID;
          //  }
           if(this.CPTControlsArr.length > 1) {
            let cptCodeList = this.getCptCodeList();
            console.log('Cpt Code List: ' + cptCodeList);
            paramObj['cpt_code_list'] = cptCodeList;
          }
          var obj = {params : paramObj};
          observableList.push(this.billingService.getCptFeeScheduleChargeListing(obj));
          cptIndexArr.push(i);
        }

      }
      if(observableList.length>0){
        var count = 0;
        let selfObj = this;
        forkJoin(observableList).subscribe(res=>{
          for(let key in cptIndexArr){
            var response = res[count]['response'];
            console.log('Ignored Modif:',this.ignoredArr);

            let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
            let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
            let validators = [Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))];
            // let ctrl = this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name;
            let ctrlErrors = {};
            // if(ctrl['is_scrubber_error_exist']){
            //   if(ctrl['validator']){
            //     validators.push(ctrl['validator']);
            //   }
            //   if(ctrl['errors'] && ctrl['errors']['pattern']){
            //     ctrlErrors = ctrl['errors'];
            //   }
            // }
           

            if(response.code==0){
              var cpt_Obj = this.CPTControlsArr.at(cptIndexArr[key]) ? this.CPTControlsArr.at(cptIndexArr[key]).value :null;
            if((this.current_practice_id == '165' || this.current_practice_id == '102') && response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0 && this.CPTControlsArr.at(cptIndexArr[key])){
              validators.push(invalidCptValidator(cpt_Obj,selfObj));
            }else{
              if(this.CPTControlsArr.at(cptIndexArr[key])){
              let modifier = this.CPTControlsArr.at(cptIndexArr[key]).get('modifiers').value;
              
              let isModifier50Exist = false;
              if(typeof modifier =='object'){
                if(!this.ignoredArr[key]){
                  let arr  : Array<any> = [];
                  this.ignoredArr[key] = arr;
                }
                for(var i=0;i<modifier.length;i++){
                  this.ignoredArr[key][i] = false;
                  if(modifier[i] == '50'){
                    isModifier50Exist = true;
                  }
                }
              }else if(typeof modifier =='string'){
                if(modifier!=''){
                  modifier = modifier.split(',');
                  var mArr : Array<any> = [];
                  this.ignoredArr[key] = mArr;
                  for(var i=0;i<modifier.length;i++){
                    this.ignoredArr[key][i] = false;
                    if(modifier[i] == '50'){
                      isModifier50Exist = true;
                    }
                  }

                }
              }
              var isCurrentCptLieOnTier;
              if(response.data.tier_fee_schedules_charges.length!=0){
                var cptObj = this.CPTControlsArr.at(cptIndexArr[key]).value;
                var cpt_Code = cptObj.cpt_code;
                isCurrentCptLieOnTier = response.data.tier_fee_schedules_charges.some(tierCharge =>
                  tierCharge.procedure_codes.some(cpt_Obj => cpt_Obj.procedure_code == cpt_Code)
                  );
                 
                if(isCurrentCptLieOnTier) {
                  if(selfObj.cptChargeTierFeeScheduleList[cptIndexArr[key]]){
                    selfObj.cptChargeTierFeeScheduleList[cptIndexArr[key]] = response.data.tier_fee_schedules_charges
                  }else{
                    var newArr : Array<any> = [];
                    selfObj.cptChargeTierFeeScheduleList[cptIndexArr[key]] = newArr;
                    selfObj.cptChargeTierFeeScheduleList[cptIndexArr[key]] = response.data.tier_fee_schedules_charges
                  }
                }
                  for(let i=0;i<response.data.tier_fee_schedules_charges.length;i++){
                    for(let u=0;u<response.data.tier_fee_schedules_charges[i].procedure_codes.length;u++){
                      this.fillTierFeeSchedulesChargeData(response.data.tier_fee_schedules_charges[i].procedure_codes[u],isManualChange,response.data['is_override'],response.data.tier_fee_schedules_charges);
                    }
                  }
              }
              if(response.data.fee_schedules_charges.length!=0){
                

                if(selfObj.cptChargeFeeScheduleList[cptIndexArr[key]]){
                  selfObj.cptChargeFeeScheduleList[cptIndexArr[key]] = response.data.fee_schedules_charges
    
                }else{
                  var newArr : Array<any> = [];
                  selfObj.cptChargeFeeScheduleList[cptIndexArr[key]] = newArr;
                  selfObj.cptChargeFeeScheduleList[cptIndexArr[key]] = response.data.fee_schedules_charges
    
                }
                //if(!isCurrentCptLieOnTier) {
                  var defaultData = null;
                  for(let u=0;u<response.data.fee_schedules_charges.length;u++){
                    if(response.data.fee_schedules_charges[u]['is_default']){
                      defaultData = response.data.fee_schedules_charges[u];
                      break;
                    }
                  }
                  if(defaultData && defaultData.is_default){
                    let isIdExistInPaymentOrClaim=false
                    if(this.CPTControlsArr.at(cptIndexArr[key]).get('id').value ){
                      isIdExistInPaymentOrClaim=this.checkIfAnyPaymentOrClaimExistInProcedure(this.CPTControlsArr.at(cptIndexArr[key]).get('id').value);
                    }
                    if((this.CPTControlsArr.at(cptIndexArr[key]).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && response.data['is_override']){
                      if(isModifier50Exist &&  (this.current_practice_id == '204' || this.current_practice_id == '449')){
                        this.CPTControlsArr.at(cptIndexArr[key]).get('charge_amount').setValue(defaultData.charge*2);
                      }else{
                        this.CPTControlsArr.at(cptIndexArr[key]).get('charge_amount').setValue(defaultData.charge);
                      }
                      
                    }
                  }
                //}
              }
              }
            }
            this.zeroChargeAmountForLabCodes();
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.setValidators(validators);
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.setErrors(ctrlErrors);
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
            resolve(response);
            }else if(response.code==1){
              this.toasterService.info(response.msg);
              resolve(response.msg);
  
            }else if(response.code==-1){
            this.toasterService.error(response.msg);
            resolve(response.msg);
  
            }
            count++;
          }
          

        },err=>{
          this.toasterService.error(err.message);
          resolve(err.message);
        })
      }
      
    }else{
      this.clearCptFeeScheduleList()
      resolve(null);
    }

    

  }else{
    this.clearCptFeeScheduleList();
    resolve(null);
  }
  })
}

clearCptFeeScheduleList(){
  for(let i=0;i<this.CPTControlsArr.length;i++){
    if(this.CPTControlsArr.at(i).get('id').value==''){
      this.CPTControlsArr.at(i).get('charge_amount').setValue('0');
    }
    if(this.currentFeeScheduleList.length>0){
      this.currentFeeScheduleList[i] = [];
    }

  }
}

 getCptCodeUnitUtilities(){
  var paramObj = {params : {cache : true}};
  this.settingService.getCptCodeUnitUtilities(paramObj,this.isInstitutionalCharge).subscribe(res=>{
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

getDefaultUnitList(){
  var paramObj = {params : {cache : true}};

  this.settingService.getMeasurementCodeList(paramObj).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      this.measurementUnitList = response.data;
    }else if(response.code==-1){
    this.toasterService.error(response.msg);

    }
  },err=>{
    this.toasterService.error(err.message);
  })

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

addNewLine(cpt,evt,cptIndex){
  // debugger
  // let cptVal : String = cpt.get('charge_amount').value;
  // if(cptVal){
  //   if(evt && evt.key=='.'){
  //     this.charge_amount_max_length[cptIndex] = 13;
  //     cpt.get('charge_amount').setValue(cptVal+'.');
  //   }else if(cptVal.indexOf('.')>-1){
  //     this.charge_amount_max_length[cptIndex] = 13;
  //   }else{
  //     this.charge_amount_max_length[cptIndex] = 10;
  //     if(cptVal[0]=='0'){
  //       cpt.get('rx_units').setValue('0');
  //       cpt.get('charge_amount').setValue('0');
  //     }
  //   }
  // }
  // else{
  //   this.charge_amount_max_length[cptIndex] = 10;
  // }
  // cpt.get('charge_amount').updateValueAndValidity();
  evt.preventDefault();
  if(evt.keyCode==13){
    this.addCPTControl();
  }
}

addCPTControl(cpt_code:string = '',procedure_name:any= '', is_selected:string='',is_toGetProcedureData=false,short_desc='') {
  var diagnosis_pointer:any = "";
  let current_practice = localStorage.getItem('current_practice_id');
  // Practice based pointers CC-28135
  if((this.isBulkChargeForm || current_practice == '320' || current_practice == '108' || current_practice == '204' || current_practice == '449' || current_practice == '450') && this.dxPointerList.length>0)
  {
    if(this.dxPointerList.length>4)
        diagnosis_pointer = this.dxPointerList.slice(0,4);
    else
        diagnosis_pointer = this.dxPointerList;
  }else if(this.dxPointerList.length>0){
    diagnosis_pointer = this.dxPointerList.slice(0,1);
  }

  var ctr = this.fb.group({
    id : ['',[]],
    charge_id: [this.chargeID,[]],
    billing_charge_id: [this.chargeID,[]],

    cpt_code : ['',[]],
    procedure_name : ['',[]],//Validators.required
    dos_start : [this.setCPTDOSDateForNewRow('dos_start'),[]],
    dos_end : [this.setCPTDOSDateForNewRow('dos_end'),[]],
    modifiers : ['',[]],
    charge_amount : ['0',[]],//Validators.required
    //total_charge : [{value : '',disabled : true},[]],
    diagnosis_pointer:[diagnosis_pointer,[]], //Validators.required
    unit : ['1',[]], //Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')
    unit_type : ['UN',[]], //Validators.required

    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    line_note : ['',[]],
    ctn : ['',[]],
    print_in_claim : [true,[]],
    is_emergency_procedure : ['',[]],
    adjust_balance : [this.planAdjustBalance,[]],
    family_planning : [false,[]],
    non_specific_desc : ['',[]],
    ndc : [null,[]], //Validators.maxLength(11)
    rx_unit_type:['UN',[]],
    rx_units : ['1',[Validators.min(0.01)]],
    rx_no : ['',[]],
    rx_date : [null,[]],
    is_selected : ['',[]],
    is_self_pay: [(this.responsibleParty=='PA' && this.componentName== 'charges')?true:'',[]],
    is_exclude_edi:[false,[]],
    order_index: [this.CPTControlsArr.length+1,[]],
    expected_fee : ['',[]],
    pos_code:['',[]],
    cpt_code_obj:['',[]],
    hipaa_referral_code : [null,[]],
    force_paper:[false,[]],
    pseudo_code:['',[]],

});
if(this.isInstitutionalCharge) {
  ctr.addControl('revenue_code',new FormControl(null,[Validators.required]));
  ctr.addControl('revenue_code_description',new FormControl('',[]));
  ctr.addControl('non_covered_charges',new FormControl('0',[]));
  ctr.addControl('hipps_code_description',new FormControl('',[Validators.required]));
}
  if(this.IsViewOnly)
    ctr.disable();

  this.CPTControlsArr.push(ctr);
  this.setChargeAmountPristine(this.CPTControlsArr.controls.length-1);
  var arr : Array<any> = [];
  this.cptNdcList[this.CPTControlsArr.controls.length-1] = arr;
  if(this.isInstitutionalCharge) {
    this.cptRevenueCodeList[this.CPTControlsArr.controls.length-1] = arr;
  }

  var index = this.CPTControlsArr.length - 1;
  setTimeout(() => {
    this.CPTControlsArr.controls[index].get('cpt_code').setValue(cpt_code);
    this.CPTControlsArr.controls[index].get('procedure_name').setValue(procedure_name);
    this.CPTControlsArr.controls[index].get('is_selected').setValue(is_selected);
  }, 10);
  if(is_toGetProcedureData)
     this.getProcedureDataByCode(cpt_code,index,false,false,short_desc);


  return index;
}

setCPTDOSDateForNewRow(dos_name){
  if(this.appointmentID && this.appointmentID!='0'){
    // let unchargedApp = this.shareData.getCurrentUnchargedAppointment();
    let unchargedApp = this.shareData.getLocalData('create-charge');
    if(unchargedApp){
      if(this.appointmentID==unchargedApp['appointment_id']){
        var date = this.dateParser.parse(unchargedApp['appointment_date']);
        return date;
      }else{
        return null;
      }
    }else{
      return null;
    }
  }else if(this.chargeID && this.chargeID!='0'){
    if(this.componentName == 'eSuperBill'){
      if(this.encounter_date){
        return this.shareData.convertDate(this.encounter_date,true);
      }else{
        return this.getToday();
      }
    }else if(this.componentName == 'charge' && dos_name){
      if(dos_name == 'dos_start'){
        return this.chargeForm.get('dos_date').value;
      }else if(dos_name == 'dos_end'){
        return this.chargeForm.get('dos_date_end').value;
      }
    }else {
      return this.chargeForm.get('dos_date').value;
    }
  }else if(this.componentName == 'eSuperBill'){
    if(this.encounter_date){
      return this.shareData.convertDate(this.encounter_date,true);
    }else{
      return this.getToday();
    }
  }else{
    if(this.isCreateChargeForm==true){
      return null;
    }else if(dos_name == 'dos_end'  && this.form.dos_date_end.value){
      return this.form.dos_date_end.value;
    }
    else if(dos_name == 'dos_start' && this.form.dos_date.value){
      return this.form.dos_date.value;
    }
    else{
      return this.getToday();
    }
  }
}
pseudo_code:string='';
openFeeSchedulePopup(popupRef,index,charge_procedure_id,pseudo_code){
  this.current_tab = 'stndrd_fee_schedule';
  this.currentFeeScheduleIndex = index;
  this.pseudo_code = pseudo_code;
  this.isDisableFSSelection = this.checkIfAnyPaymentOrClaimExistInProcedure(charge_procedure_id);

  if(this.cptChargeFeeScheduleList[index] && this.cptChargeFeeScheduleList[index].length!=0){ 
    this.currentFeeScheduleList = this.cptChargeFeeScheduleList[index];
    var modType = typeof this.currentFeeScheduleList[0].modifier;
    if(modType=="string"){
      this.currentFeeScheduleList[0].modifier =  this.currentFeeScheduleList[0].modifier.split(',');
    }
    console.log('FEES List:',this.currentFeeScheduleList);
  }
  else{
    let modifier = this.CPTControlsArr.at(index).get('modifiers').value;
    let cpt_code = this.CPTControlsArr.at(index).get('cpt_code').value;
    if(typeof modifier=="string"){
      if(modifier!=''){
        modifier =  modifier.split(',');
      }else{
        modifier = []
      }
    }
    var obj = {
      procedure_code : cpt_code,
      modifier : modifier
    }
    this.currentFeeScheduleList = [];
    this.currentFeeScheduleList.push(obj);
   
  }
 
  this.fsActiveModal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:"lg"});
  this.fsActiveModal.result.then(resp=>{
    this.isDisableFSSelection = false;
    if(resp.data){
    console.log('FS Close:',resp.data);
    if(resp.current_tab == 'tier_fee_schedule'){
      for(let i=0;i<this.currentFeeScheduleList.length;i++){
        for(let u=0;u<this.currentFeeScheduleList[i].procedure_codes.length;u++){
          this.fillTierFeeSchedulesChargeData(this.currentFeeScheduleList[i].procedure_codes[u],true,true,[],true);
        }
      }
    }else{
      var chargeAmount = resp.data.charge;
      let isIdExistInPaymentOrClaim = false;
      if(this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('id').value){
        isIdExistInPaymentOrClaim=this.checkIfAnyPaymentOrClaimExistInProcedure(this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('id').value);
      }
      if(!isIdExistInPaymentOrClaim){
        this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('charge_amount').setValue(chargeAmount);
      }
      this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('expected_fee').setValue(resp.data.expected_fee);
    }
    
    if(this.selectedFS[index]){

    }else{
      var arr : Array<any> = [];
      this.selectedFS[index] = arr;
      this.selectedFS[index][resp.data.id] = true;
    }
    }
  });
}

selectFeeSchedule(fs,current_tab){
  if(this.isDisableFSSelection){
    return;
  }
  this.fsActiveModal.close({data : fs,current_tab : current_tab});

}

openEditProvider(content,ctrlID,name,type,formGroup=''){
  let id = formGroup['controls'][ctrlID].value;
  this.popupSettings['type'] = type; 
  this.popupSettings.user = id; 
  this.popupSettings.input = ctrlID;
  this.popupSettings.name = name;
  this.popupSettings.form = formGroup;
  this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
}

popupUserAdded(event){
  if(event.data.input){
    let input = event.data.input;
    // var ctrlName = event.data.type + '_provider_name' //Either Blling or Rendering
    var ctrlName =  event.data.name //Either Blling or Rendering
    event.data.form.controls[input].setValue(event.data.userObj.id);
    event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
  }
}

updateSpecialtyList(evt){
  if(evt && evt.type=='rendering'){
    this.procedureChanged.emit({key:"RenderingProvider", value: Object.assign({}, {id : evt.provider_id})});
  }else if(evt && evt.type=='billing'){
    this.procedureChanged.emit({key:"BillingProvider", value: Object.assign({}, {id : evt.provider_id})});
  }
}

selectedProvider(event){
  // console.log('Selected Provider:',event);
  
  if(event.field == "supervising_provider_name" && this.miscForm){
    this.miscForm.get('supervising_provider').setValue(event.id);
  
  }
  else if( event.field == "payto_provider_name" && this.miscForm){
    this.miscForm.get('payto_provider').setValue(event.id);
    this.getProviderGroup("payto");
  }
  else if( event.field == "ordering_provider_name"){
    //FormGroup is needed here becuase Ordering provider 
    //belongs to array form group and we don't know from which form group
    //It belongs to, To set the id value
    event.form.get('ordering_provider_id').setValue(event.id);

  }
  else if( event.field == "billing_provider_name"){
      this.getProviderGroup();
  }

}

getProviderGroup(type="billing"){

  var insurance = this.form.insurance_name.value 
                  && this.form.insurance_name.value.length > 0 
                  && this.form.responsible_party.value 
                  ? this.form.insurance_name.value.filter(p=>p.type == this.form.responsible_party.value)
                  : [];

  if(!this.chargeID 
    && this.form.location_id.value && this.form.location_id.value.id 
    && insurance.length > 0
    && (( type =="billing" && this.form.billing_provider_id.value) || 
        ( type =="payto" && this.misc_form.payto_provider.value))
    )
  {
    var paramObj = {
      params : {
        location_id : this.form.location_id.value.id,
        plan_id:insurance[0].plan_id,
        provider_id: type == "billing" ? this.form.billing_provider_id.value : this.misc_form.payto_provider.value,
        provider_group_type:type,
        pid : this.form.pid.value,
        dos_date : this.form.dos_date.value?this.shareData.convertDate(this.form.dos_date.value) : null,
        billing_charge_id : this.chargeID ? this.chargeID : '',
      }
    }
    this.settingService.getProviderGroup(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(type =="payto")
          this.misc_form.is_pay_to_provider_individual.setValue(response.data ? "0" : "1");
        else
          this.form.is_billing_provider_individual.setValue(response.data ? "0" : "1");

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);

    });
  }
}

addValidateTag(name) {
  return new Promise((resolve) => {
    var is_valid = false;
    // if(!name.match("^[a-zA-Z0-9]*$"))
    //    name =  name.slice(0, name.length-1);

    name = name.length > 13 ? name.slice(0,13) : name ;
    // name =  name.slice(0,13);

    if(name.length < 13 || !name.match("^[a-zA-Z0-9]{1,5}-?[a-zA-Z0-9]{0,4}-?[a-zA-Z0-9]{0,2}$"))
    {
      is_valid = false;
      name = null;
      resolve(null);
    }
    else
        resolve({  ndc_code: name, valid: is_valid });

  })
}
//CC-46224 NDC format 5-4-2 
onInput(event,ndcSelect: NgSelectComponent){
  var value_ = event.srcElement["value"];
  if(ndcSelect.filterValue && ndcSelect.filterValue.length>13){
    ndcSelect.filterValue = value_.slice(0,13);
  }
  if(value_)
  {
    var valid_value = value_;
    var last_ch = value_[value_.length-1];
    if(last_ch == '-' && valid_value.length!=6 && valid_value.length!=11){
      valid_value =  value_.slice(0, value_.length-1);
    }
    if(valid_value && ((valid_value.length == 5 || valid_value.length == 10))){
      if(event.inputType == 'deleteContentBackward'){
        valid_value =  value_.slice(0, value_.length-1);
      }else{
        valid_value = valid_value + '-';
      }
    }
    // if(event.inputType == 'deleteContentBackward'){
    //   let valArr = valid_value.split("-");
    //   if(valArr.length >= 2 && valArr[0].length!=5 || valArr[1].length != 4){
    //     valid_value =  "";
    //   }
    // }
    
    if((valid_value.length<5 && !valid_value.match("^[a-zA-Z0-9]*$")) || (valid_value.length>=5 && !valid_value.match("^[a-zA-Z0-9-]*$"))){
      valid_value =  value_.slice(0, value_.length-1);
    }
    if(valid_value.length>13)
      valid_value =  value_.slice(0,13);

    if(valid_value.length == 13 && !valid_value.match("^[a-zA-Z0-9]{1,5}-?[a-zA-Z0-9]{0,4}-?[a-zA-Z0-9]{0,2}$")){
      valid_value = null;
    }
    event.srcElement["value"] = valid_value
    var change_ = new Event('onchange');
    event.srcElement.dispatchEvent(change_);
  }

}

onNdcChange(ndc){
  //console.log('NDC:',ndc);
}

setTypeValidation(cpt,event,cptIndex)
{
  let cptVal : String = cpt.get('rx_units').value;
  if(cptVal){
    if(event && event.key=='.'){
      this.rx_unit_max_length[cptIndex] = 6;
      cpt.get('rx_units').setValue(cptVal+'.');
    }else if(cptVal.indexOf('.')>-1){
      this.rx_unit_max_length[cptIndex] = 6;
    }else{
      this.rx_unit_max_length[cptIndex] = 3;
      if(cptVal[0]=='0'){
        cpt.get('rx_units').setValue('0');
      }
    }
    cpt.get('rx_unit_type').setValidators([Validators.required]);
    cpt.get('rx_unit_type').setErrors({required:true});
  }else{
    cpt.get('rx_unit_type').clearValidators();
    this.rx_unit_max_length[cptIndex] = 3;
  }
  
  cpt.get('rx_unit_type').updateValueAndValidity();
}

setChargeAmountPristine(index){
  this.CPTControlsArr.at(index).get('charge_amount').markAsDirty();
}

getToday(){
  var d = new Date();
  var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  return this.dateParser.parse(newDate);
}

 compareDxPointerWithFn = (item, selected) => {
  if(item.pointer==selected.pointer){
    return true;
  }
  return false;
  };

  private get CPTControlsArr(): FormArray {
    return this.chargeForm.get('ChargeProcedure') as FormArray;
  };
  
  get form(){
    return this.chargeForm.controls;
  }
  get misc_form(){
    return this.miscForm.controls;
  }

  removeCPTControl(index: number = 0) {
    this.CPTControlsArr.removeAt(index);
    this.CPTCodeSelected.emit({index:index,cpt_code:null,is_set_pos : true,isManualChange:true});
    this.reArrangeCPT();
 }

 fillCPTRow(index:number, code,isPpsCall=true)
  {
    this.CPTControlsArr.at(index).get('cpt_code').setValue(code.CPT_CODE);
    this.CPTControlsArr.at(index).get('is_selected').setValue("1");
    this.CPTControlsArr.at(index).get('procedure_name').setValue({  id : code.CPT_CODE, name  : code.CPT_CODE + " - " + code.CPT_DESC_SHORT  });
    this.CPTControlsArr.at(index).get('charge_amount').setValue("0");

    let short_desc = code.CPT_DESC_SHORT? code.CPT_DESC_SHORT : '';
    this.getProcedureDataByCode(code.CPT_CODE,index,false,false,short_desc,isPpsCall);
  }

  deleteChargeProcedure(popupRef,index){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        var cptRow = this.CPTControlsArr.at(index).value
        if(this.componentName == "eSuperBill")
        {
          this.removeCPTControl(index);
          if(!cptRow.cpt_code_obj || (cptRow.cpt_code_obj && cptRow.cpt_code_obj.is_pps_code==false)){
            this.removeGcodes(cptRow.cpt_code,false,cptRow.id).then(()=>{});
          }
          return;
        }
        if(cptRow){
          if(cptRow.id){
            if(!this.checkIfAnyPaymentOrClaimExistInProcedure(cptRow.id)){
              var paramObj = {id : cptRow.id};
              // var paramObj = {params : {id : cptRow.id}}
              this.shareData.showHideLoader('show');
              this.billingService.removeChargeProcedure(paramObj).subscribe(res=>{
                var response = res['response'];
                if(response.code==0){
                  this.toasterService.success(response.msg);
                  this.removeCPTControl(index);
                  if(!cptRow.cpt_code_obj || (cptRow.cpt_code_obj && cptRow.cpt_code_obj.is_pps_code==false)){
                    this.removeGcodes(cptRow.cpt_code,false,cptRow.id).then(()=>{});
                  }
                  this.shareData.showHideLoader('hide');
                  this.getCptFeeScheduleList();
    
                }else if(response.code==1){
                  this.toasterService.info(response.msg);
                  this.shareData.showHideLoader('hide');
    
    
                }else  if(response.code==-1){
                  this.toasterService.error(response.msg);
                  this.shareData.showHideLoader('hide');
    
    
                }
              },err=>{
                this.toasterService.error(err.message);
                this.shareData.showHideLoader('hide');
    
                
              });
            }else{
              this.toasterService.error(`This  ${cptRow.cpt_code} cannot be deleted because this is associated with Payment or Claim.`)
            }
          }else{
            this.removeCPTControl(index);
            if(!cptRow.cpt_code_obj || (cptRow.cpt_code_obj && cptRow.cpt_code_obj.is_pps_code==false)){
             this.removeGcodes(cptRow.cpt_code,false,cptRow.id).then(()=>{});
            }
            this.getCptFeeScheduleList();
          }
        }else{
          this.removeCPTControl(index);
          if(!cptRow.cpt_code_obj || (cptRow.cpt_code_obj && cptRow.cpt_code_obj.is_pps_code==false)){
            this.removeGcodes(cptRow.cpt_code,false,cptRow.id).then(()=>{});
          }
          this.getCptFeeScheduleList();
        }
      }
    });
    
  }

  createCPTFields(length){
    let diagnosis_pointer_validation = [];
    if(!this.isInstitutionalCharge){
      diagnosis_pointer_validation = [Validators.required];
    }
    for(let i = 1;i<length;i++){
      this.CPTControlsArr.push(

        this.fb.group({
          id : ['',[]],
          charge_id: [this.chargeID,[]],
          billing_charge_id: [this.chargeID,[]],
          cpt_code : ['',[]],
          procedure_name : ['',[Validators.required]],
          dos_start : [this.getToday(),[]],
          dos_end : [this.getToday(),[]],
          modifiers : ['',[]],
          charge_amount : ['',[Validators.required]],
          //total_charge : [{value : '',disabled : true},[]],
          diagnosis_pointer:['',diagnosis_pointer_validation],
          unit : ['1',[Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')]],
          unit_type : ['UN',[Validators.required]],
  
          ordering_provider_id : ['',[]],
          ordering_provider_name : [null,[]],
          line_note : ['',[]],
          ctn : ['',[]],
          print_in_claim : [true,[]],
          is_emergency_procedure : ['',[]],
          adjust_balance : [false,[]],
          family_planning : [false,[]],
          non_specific_desc : ['',[]],
          ndc : [null,[Validators.maxLength(13)]],
          rx_unit_type:['UN',[]],
          rx_units : ['1',[Validators.min(0.01)]],
          rx_no : ['',[]],
          rx_date : [null,[]],
          is_selected : ['',[]],
          is_self_pay: ['',[]],
          is_exclude_edi:[false,[]],
          order_index: [this.CPTControlsArr.length+1,[]],
          expected_fee : ['',[]],
          pos_code:['',[]],
          cpt_code_obj:['',[]],
          hipaa_referral_code : [null,[]],
          force_paper:[false,[]],
          pseudo_code:['',[]],

      })
      
      );
      
      if(this.isInstitutionalCharge) {
        (<FormGroup>this.CPTControlsArr.controls[i]).addControl('revenue_code',new FormControl(null,[Validators.required, Validators.maxLength(4)]));
        (<FormGroup>this.CPTControlsArr.controls[i]).addControl('revenue_code_description',new FormControl('',[]));
        (<FormGroup>this.CPTControlsArr.controls[i]).addControl('non_covered_charges',new FormControl('0',[]));
        (<FormGroup>this.CPTControlsArr.controls[i]).addControl('hipps_code_description',new FormControl({value:'',disabled:true},[Validators.required]));
      }
      if(this.IsViewOnly)
         this.CPTControlsArr.disable();

    }
    if(this.isInstitutionalCharge){
      this.CPTControlsArr.controls[0].get('hipps_code_description').disable();
    }

  }

  //#endregion " Helping Methods "

  setAllCptRowValidation(){
    for(let i=0;i<this.CPTControlsArr.length;i++){
      let cpt = this.CPTControlsArr.at(i);
      let rxUnitVal : String = cpt.get('rx_units').value;
      if(rxUnitVal){
        if(rxUnitVal.indexOf('.')>-1){
          this.rx_unit_max_length[i] = 6;
        }else{
          this.rx_unit_max_length[i] = 3;
          if(rxUnitVal[0]=='0'){
            cpt.get('rx_units').setValue('0');
          }
        }
        cpt.get('rx_unit_type').setValidators([Validators.required]);
        cpt.get('rx_unit_type').setErrors({required:true});
      }else{
        cpt.get('rx_unit_type').clearValidators();
        this.rx_unit_max_length[i] = 3;
      }
      cpt.get('rx_unit_type').updateValueAndValidity();
   }
  } 
  setDefaultHospiceModifier(index){
      let modifiers = this.CPTControlsArr.controls[index].get('modifiers').value;
      let hospiceModifier=(this.current_practice_id == '204' || this.current_practice_id=='102' || this.current_practice_id == '449')?'GW':'GV';
      if(typeof modifiers == 'string'){
        modifiers = modifiers == "" ? [] : modifiers.split(',');
      }
      let checkIfGVModAlreadyExist = modifiers.findIndex(function(modifier){
        return modifier == hospiceModifier;
      });
      if(checkIfGVModAlreadyExist<0){
        if(modifiers.length == 4){
          modifiers.pop();
          modifiers.push(hospiceModifier);
        }else{
          modifiers.push(hospiceModifier);
        }
        this.CPTControlsArr.controls[index].get('modifiers').setValue(modifiers);
      }
  }
  updateChargeProcedureDOS(dos_start,dos_end){
    dos_start = this.shareData.convertDate(dos_start,true);
    dos_end = this.shareData.convertDate(dos_end,true);
    this.cptDOSMinDate = dos_start;
    this.cptDOSMaxDate = dos_end;

    this.CPTControlsArr.controls.forEach(element => {
      if(!element.get('id').value){
        element.get('dos_start').setValue(dos_start);
        element.get('dos_end').setValue(dos_end);
      }
    });
  }
  updateChargeProcedureSelfPayCheck(isSelfPay){
    let selfPay=isSelfPay?true:false;
    for(let i=0;i<this.CPTControlsArr.length;i++){
       this.CPTControlsArr.at(i).get('is_self_pay').setValue(selfPay);
    }
  }
  updateProcedureAdjustBalanceCheck(adjustBalance){
    for(let i=0;i<this.CPTControlsArr.length;i++){
      if(this.CPTControlsArr.at(i).get('adjust_balance').value==false && adjustBalance==true){
        this.CPTControlsArr.at(i).get('adjust_balance').setValue(adjustBalance);
      }
    }
  }
  addNewReveneCode(revenue_code: string) {
    return new Promise((resolve) => {
      if(!revenue_code.match("^[a-zA-Z0-9]*$"))
        revenue_code =  revenue_code.slice(0, revenue_code.length-1);
  
      revenue_code = revenue_code.length > 4 ? revenue_code.slice(0,4) : revenue_code ;
      resolve(revenue_code);
  
     })
  }
  onRevenueCodeInput(event){
    var value_ = event.srcElement["value"];
    if(value_)
    {
      var valid_value = value_;
      if(!value_.match("^[a-zA-Z0-9]*$"))
        valid_value =  value_.slice(0, value_.length-1);
  
      if(valid_value.length>4)
        valid_value =  value_.slice(0,4);
  
      event.srcElement["value"] = valid_value
      var change_ = new Event('onchange');
      event.srcElement.dispatchEvent(change_);
    }
  
  } 

  moveCPT(index,isUp){
    
    var curr_  = this.CPTControlsArr.controls[index];
    var per_  = this.CPTControlsArr.controls[index-1];
    var nxt_  = this.CPTControlsArr.controls[index+1];

    var curr_cptNdcList  = this.cptNdcList[index];
    var per_cptNdcList  = this.cptNdcList[index-1];
    var nxt_cptNdcList  = this.cptNdcList[index+1];

    if(isUp){
      if(per_){
        this.CPTControlsArr.controls[index-1] = curr_;
        this.CPTControlsArr.controls[index] = per_;
        this.cptNdcList[index-1] = curr_cptNdcList;
        this.cptNdcList[index] = per_cptNdcList;
      }
    }
    else{
      if(nxt_){
        this.CPTControlsArr.controls[index+1] = curr_;
        this.CPTControlsArr.controls[index] = nxt_;
        this.cptNdcList[index+1] = curr_cptNdcList;
        this.cptNdcList[index] = nxt_cptNdcList;
      }
    }

    this.reArrangeCPT();
    this.arrangeFeeScheduleIndexing()
  }           

  reArrangeCPT(){
    this.CPTControlsArr.controls.forEach((element,index) => {
      element.get('order_index').setValue(index+1,{emitEvent : false});
    });
  }
 
  getCptCodeList() {
    let cptCodeList = [];
    for(let i=0;i<this.CPTControlsArr.length;i++){
      var cptObj = this.CPTControlsArr.at(i).value;
      var cptCode = cptObj.cpt_code;
      if(cptCode){
        cptCodeList.push(cptCode);
      }
    }
    return cptCodeList.join(',');
  }
  getCsvICDCodeList() {
    let icdCodeList = [];
    for(let i=0;i<this.dxPointerList.length;i++){
      if(this.dxPointerList[i]['icd10_code']){
        icdCodeList.push(this.dxPointerList[i]['icd10_code']);
      }else if(this.dxPointerList[i]['code']){
        icdCodeList.push(this.dxPointerList[i]['code']);
      }
    }
    return icdCodeList.join(',');
  }
  
  openTab(screen)
  {
    this.current_tab = screen;
    if(this.current_tab == 'stndrd_fee_schedule'){
      if(this.cptChargeFeeScheduleList[this.currentFeeScheduleIndex] && this.cptChargeFeeScheduleList[this.currentFeeScheduleIndex].length!=0){ 
        this.currentFeeScheduleList = this.cptChargeFeeScheduleList[this.currentFeeScheduleIndex];
        var modType = typeof this.currentFeeScheduleList[0].modifier;
        if(modType=="string"){
          this.currentFeeScheduleList[0].modifier =  this.currentFeeScheduleList[0].modifier.split(',');
        }
        console.log('FEES List:',this.currentFeeScheduleList);
      }
      else{
        let modifier = this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('modifiers').value;
        let cpt_code = this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('cpt_code').value;
        if(typeof modifier=="string"){
          if(modifier!=''){
            modifier =  modifier.split(',');
          }else{
            modifier = []
          }
        }
        var obj = {
          procedure_code : cpt_code,
          modifier : modifier
        }
        this.currentFeeScheduleList = [];
        this.currentFeeScheduleList.push(obj);
      
      }
    }else if(this.current_tab == 'tier_fee_schedule'){
      if(this.cptChargeTierFeeScheduleList[this.currentFeeScheduleIndex] && this.cptChargeTierFeeScheduleList[this.currentFeeScheduleIndex].length!=0){ 
        this.currentFeeScheduleList = this.cptChargeTierFeeScheduleList[this.currentFeeScheduleIndex];
        console.log('FEES List:',this.currentFeeScheduleList);
        let tierCptCodeList = [];
        for(let i=0;i<this.currentFeeScheduleList.length;i++){
          for(let u=0;u<this.currentFeeScheduleList[i].procedure_codes.length;u++){
            tierCptCodeList.push(this.currentFeeScheduleList[i].procedure_codes[u].procedure_code);
          }
        }
        this.tier_CptCodes = tierCptCodeList.join();
      }
      else{
        let cpt_code = this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('cpt_code').value;
        this.tier_CptCodes = cpt_code;
        var tierObj = {
          procedure_code : this.tier_CptCodes
        }
        this.currentFeeScheduleList = [];
        this.currentFeeScheduleList.push(tierObj);
      }
    }
  }
  fillTierFeeSchedulesChargeData(tierChargeObj,isManualChange,is_override,tier_fee_schedules_charges,isFromFSPopup=false) {
    for(let i=0;i<this.CPTControlsArr.length;i++){
      var cptObj = this.CPTControlsArr.at(i).value;
      var cptCode = cptObj.cpt_code;
      if(cptCode == tierChargeObj.procedure_code){
        let isIdExistInPaymentOrClaim = false;
        if(this.CPTControlsArr.at(i).get('id').value){
          isIdExistInPaymentOrClaim=this.checkIfAnyPaymentOrClaimExistInProcedure(this.CPTControlsArr.at(i).get('id').value);
        }
        if((this.CPTControlsArr.at(i).get('id').value=="" || isManualChange) && !isIdExistInPaymentOrClaim && is_override && isFromFSPopup){
              this.CPTControlsArr.at(i).get('charge_amount').setValue(tierChargeObj.charge);
        }
        if(tier_fee_schedules_charges.length > 0) {
          this.cptChargeTierFeeScheduleList[i] = tier_fee_schedules_charges
        }
      }
    }
  }
  gcodePpsCombination:any = [];
  cptGcode=[];
  createGCodeFields(data,cptCodeObj){
    var diagnosis_pointer:any = "";
    let current_practice = localStorage.getItem('current_practice_id');
     if((this.isBulkChargeForm || current_practice == '320' || current_practice == '108' || current_practice == '204' || current_practice == '449' || current_practice == '450') && this.dxPointerList.length>0)
      {
        if(this.dxPointerList.length>4)
            diagnosis_pointer = this.dxPointerList.slice(0,4);
        else
            diagnosis_pointer = this.dxPointerList;
      }else if(this.dxPointerList.length>0){
        diagnosis_pointer = this.dxPointerList.slice(0,1);
      }
    this.cptGcode=[];
    let diagnosis_pointer_validation = [];
    if(!this.isInstitutionalCharge){
      diagnosis_pointer_validation = [Validators.required];
    }
    for(let i = 0;i<data.length;i++){
      var index=this.CPTControlsArr.controls.map(j=>j.get('cpt_code').value).indexOf(data[i].g_code);
      if(index==-1){
      if(!cptCodeObj.cpt_code_obj || (cptCodeObj.cpt_code_obj && cptCodeObj.cpt_code_obj.is_pps_code==false)){
        this.cptGcode.push({gcode:data[i].g_code,id:"",is_active:true});
      }
        // delete all empty rows
        for(let j=this.CPTControlsArr.length-1;j >= 0;j--){
          var cpt_Obj = this.CPTControlsArr.at(j).value;
          if(cpt_Obj.cpt_code == ''){
            this.removeCPTControl(j);
          }
        }

        let cptObj = {
          id: data[i].g_code,
          name: data[i].g_code +' - ' + data[i].description,
        }
        let cpt_code_obj = {
          CPT_CODE: data[i].g_code,
          CPT_DESC_LONG: data[i].description,
          CPT_DESC_SHORT: data[i].description,
          effective_end_date: null,
          effective_start_date: null,
          is_selected: "",
          is_pps_code : true,
          gcodeCodeCombinations:[],
          cptRelatedGcode : cptCodeObj.cpt_code                                                                                                         
        }
      var defaultModifiers : any = data[i].default_modifier;
      if(typeof defaultModifiers == 'string'){
        defaultModifiers = defaultModifiers == "" ? [] : defaultModifiers.split(',');
      }
     this.CPTControlsArr.insert(0, 

        this.fb.group({
          id : ['',[]],
          charge_id: [this.chargeID,[]],
          billing_charge_id: [this.chargeID,[]],
          cpt_code : [data[i].g_code,[]],
          procedure_name : [cptObj,[Validators.required]],
          dos_start : [this.setCPTDOSDateForNewRow('dos_start'),[]],
          dos_end : [this.setCPTDOSDateForNewRow('dos_end'),[]],
          modifiers : [defaultModifiers,[]],
          charge_amount : ['0',[Validators.required]],
          //total_charge : [{value : '',disabled : true},[]],
          diagnosis_pointer:[diagnosis_pointer,diagnosis_pointer_validation],
          unit : ['1',[Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')]],
          unit_type : ['UN',[Validators.required]],
  
          ordering_provider_id : ['',[]],
          ordering_provider_name : [null,[]],
          line_note : ['',[]],
          ctn : ['',[]],
          print_in_claim : [true,[]],
          is_emergency_procedure : ['',[]],
          adjust_balance : [this.planAdjustBalance,[]],
          family_planning : [false,[]],
          non_specific_desc : ['',[]],
          ndc : [null,[Validators.maxLength(13)]],
          rx_unit_type:['UN',[]],
          rx_units : ['1',[Validators.min(0.01)]],
          rx_no : ['',[]],
          rx_date : [null,[]],
          is_selected : ['',[]],
          is_self_pay: ['',[]],
          is_exclude_edi:[false,[]],
          order_index: ['',[]],
          expected_fee : ['',[]],
          pos_code:['',[]],
          cpt_code_obj:[cpt_code_obj,[]],
          hipaa_referral_code : [null,[]],
          force_paper:[false,[]],
          pseudo_code:['',[]],
      })
      
      );  

      // Update order_index for existing controls  
      for (let j = 1; j < this.CPTControlsArr.length; j++) {
        const control = this.CPTControlsArr.at(j);
        control.get('order_index').setValue(j + 1);
      }
      if(this.isInstitutionalCharge) {
        (<FormGroup>this.CPTControlsArr.controls[0]).addControl('revenue_code',new FormControl(null,[Validators.required, Validators.maxLength(4)]));
        (<FormGroup>this.CPTControlsArr.controls[0]).addControl('revenue_code_description',new FormControl('',[]));
        (<FormGroup>this.CPTControlsArr.controls[0]).addControl('non_covered_charges',new FormControl('0',[]));
        (<FormGroup>this.CPTControlsArr.controls[0]).addControl('hipps_code_description',new FormControl({value:'',disabled:true},[Validators.required]));
      }
      if(this.IsViewOnly)
        this.CPTControlsArr.disable();

       
       if(this.is_hospice_enabled){
       this.setDefaultHospiceModifier(0);
      }
      // this.getProcedureDataByCode( data[i].g_code,0,false,false,'',false);
    }
   }
  //  for(let i = 0;i<data.length;i++){
  //   let index1 = this.CPTControlsArr.controls.findIndex(control => control.get('cpt_code').value === data[i].g_code);
  //   this.getProcedureDataByCode( data[i].g_code,index1,false,false,'',false);
  //  }
    if(this.isInstitutionalCharge){
      this.CPTControlsArr.controls[0].get('hipps_code_description').disable();
    }
    const existingIndex = this.gcodePpsCombination.findIndex(obj => obj.hasOwnProperty(cptCodeObj.cpt_code));
    if (existingIndex != -1) {
      this.gcodePpsCombination[existingIndex][cptCodeObj.cpt_code].push(...this.cptGcode);
    } else {
      this.gcodePpsCombination.push({
        [cptCodeObj.cpt_code]: this.cptGcode,
        id: ""
      });
    }
    console.log('test key value pair',this.gcodePpsCombination);
  }
  getMedicareFQHCListing(obj,pps_rate='') {
     return new Promise((resolve, reject) => {
    var chargeProcedure = this.CPTControlsArr.at(obj.index).value;
    var paramObj = {
      params : {
        id : this.pps_rate?this.pps_rate:pps_rate,
        location_id : this.form.location_id.value?(this.form.location_id.value.id?this.form.location_id.value.id : this.form.location_id.value):'',
        start_date : null,
        end_date : null,
        e_and_m_code: obj.cpt_code
      }
    }
    if(chargeProcedure.dos_end){
      var dos_end = this.dateParser.format(chargeProcedure.dos_end);
      paramObj.params['end_date'] = convertDate(dos_end);
    }
    if(chargeProcedure.dos_start){
      var dos_start = this.dateParser.format(chargeProcedure.dos_start);
      paramObj.params['start_date'] = convertDate(dos_start);
    }
    this.shareData.showHideLoader('show');
    this.settingService.getMedicareFQHCListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data && response.data.pps_rates){
          let medicareFQHCList = [];
          medicareFQHCList = response.data.pps_rates;
          if(medicareFQHCList.length > 0) { 
            this.gcodePpsCombination = this.gcodePpsCombination.filter(item => Object.keys(item)[0] != chargeProcedure.cpt_code);                        
            for(let i=0;i<medicareFQHCList.length;i++){
              if(this.isEnablePPSRate(medicareFQHCList[i]['is_enable_for_esuperbill'],medicareFQHCList[i]['is_enable_for_charge'],medicareFQHCList[i]['appointment_type_id'])){
                this.createGCodeFields(medicareFQHCList[i]['g_codes'],chargeProcedure);
              }
            }
          }
          console.log('All Calls End',this.gcodePpsCombination);
        }
      }
      resolve(response);
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    resolve(err);
    });
    })
  }
  
  getHealthChecksListing(cptCode,isClear:boolean=false) {
    return new Promise((resolve, reject) => {
      if(this.form.encounter_visit_type && this.form.encounter_visit_type.value){
        var paramObj = {
          params : {
            pid : this.form.pid.value,
            visit_type:this.form.encounter_visit_type.value,
            cpt_code:cptCode
          }
        }
         if(this.CPTControlsArr.length > 1) {
           let cptCodeList = this.getCptCodeList();
           paramObj.params['cpt_code'] = cptCodeList;
        }
         if(this.encounter_id){
           paramObj.params['is_encounter']=1;
         }else{
           paramObj.params['is_encounter']=0;
         }
        this.shareData.showHideLoader('show');
        this.billingService.getEPSTDScrubberHealthChecks(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            if(response.data && response.data.CPT){
            let HealthModifiers = [];
               for(let i=0;i<this.CPTControlsArr.length;i++){
               var cptObj = this.CPTControlsArr.at(i).value;
                var cptCode = cptObj.cpt_code;
                for(let j=0;j<response.data.CPT.length;j++){
                  if(cptCode == response.data.CPT[j].cpt_code){
                     for(let k=0;k<response.data.CPT[j].modifier.length;k++){
                        let modifier=this.CPTControlsArr.controls[i].get('modifiers').value;
                        HealthModifiers=modifier==''?[]:modifier;
                        let checkIfModAlreadyExist = HealthModifiers.findIndex(function(modifier){
                          return modifier == response.data.CPT[j].modifier[k];
                        });
                        if(checkIfModAlreadyExist==-1){
                          if(HealthModifiers.length==4){
                          HealthModifiers.shift();
                          HealthModifiers.push(response.data.CPT[j].modifier[k]);
                          }else{
                          HealthModifiers.push(response.data.CPT[j].modifier[k]);
                          }
                        }
                        // Check OR SET GV MODIFIER
                        let hospiceModifier=(this.current_practice_id == '204' || this.current_practice_id=='102' || this.current_practice_id == '449')?'GW':'GV';
                         if(this.is_hospice_enabled){
                            let checkIfGVModAlreadyExist = HealthModifiers.findIndex(function(modifier){
                             return modifier == hospiceModifier;
                            });
                          if(checkIfGVModAlreadyExist==-1){
                           if(HealthModifiers.length==4){
                             HealthModifiers.shift();
                             HealthModifiers.push(hospiceModifier);
                            }else{
                             HealthModifiers.push(hospiceModifier);
                            }
                           }
                        }
                        // SET MODIFIER
                        if(HealthModifiers.length>0){
                           this.CPTControlsArr.controls[i].get('modifiers').setValue(HealthModifiers);
                        }
                     }
                 }
               }
              }
            this.form.is_epsdt.setValue(true);
            }else{
              // only calls when we change Visit type in Dropdown and  clear Modifiers in CPT and set GV Modifier
              if(isClear){
                for(let i=0;i<this.CPTControlsArr.length;i++){
                  this.CPTControlsArr.controls[i].get('modifiers').setValue('');
                  var cptObj = this.CPTControlsArr.at(i).value;
                  var cptCode = cptObj.cpt_code;
                  if(cptCode && this.is_hospice_enabled){
                    this.setDefaultHospiceModifier(i);
                  }
                }
              }
              // check if EP Modifier exist then is_epsdt checkbox is true
              for(let i=0;i<this.CPTControlsArr.length;i++){
                let modifiers = this.CPTControlsArr.controls[i].get('modifiers').value;
                if(typeof modifiers == 'string'){
                  modifiers = modifiers == "" ? [] : modifiers.split(',');
                }
                let checkIfEPModAlreadyExist = modifiers.findIndex(function(modifier){
                  return modifier == 'EP';
                });
                if(checkIfEPModAlreadyExist==-1){
                  this.form.is_epsdt.setValue(false);
                }else{
                  this.form.is_epsdt.setValue(true);
                  break;
                }
              }  
           }
          }
          resolve(response);
        },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
        resolve(err);
        });
        }
        else{
        resolve(null);
        }
    });
  }
  getClaimScrubberHealthChecksListing(cptCode,isClear:boolean=false) {
    let selfObj = this;
    return new Promise((resolve, reject) => {
      var responsible_party = this.form.responsible_party.value;
      var pid = this.form.pid.value;
      if(pid && responsible_party!= 'PA' && (selfObj.current_practice_id == '165' || selfObj.current_practice_id == '720' || selfObj.current_practice_id == '462' || selfObj.current_practice_id == '108')){
        let claim_scrub_pos = null;
        let icdCodeList = this.getCsvICDCodeList();
        let location_id = this.form.location_id.value?(this.form.location_id.value.id?this.form.location_id.value.id : this.form.location_id.value):'';

        var paramObj = {
          params : {
            pid : pid,
            cpt_code:cptCode,
          }
        }
        if(icdCodeList){
          paramObj.params['icd_codes'] = icdCodeList;
        }
        if(this.form.encounter_visit_type && this.form.encounter_visit_type.value){
          paramObj.params['visit_type'] = this.form.encounter_visit_type.value;
        }
        if(this.CPTControlsArr.length > 1) {
           let cptCodeList = this.getCptCodeList();
           paramObj.params['cpt_code'] = cptCodeList;
        }
        if(this.encounter_id){
           paramObj.params['is_encounter']=1;
        }else{
           paramObj.params['is_encounter']=0;
        }
        var insurances = this.form.insurance_name.value

        // var insuranceType = this.form.responsible_party.value;
        if(insurances){
          for(let i=0;i<insurances.length;i++){
            if(insurances[i].type == responsible_party){
              paramObj.params['ins_plan_id'] = insurances[i].plan_id;
              break;
            }
          }
        }else{
          paramObj.params['ins_plan_id']='';
        }
        if(location_id){
          paramObj.params['location_id'] = location_id;
        }
        if(this.dos_from && typeof this.dos_from == 'object'){
          paramObj.params['dos_from'] = this.shareData.convertDate(this.dos_from);
        }
        this.shareData.showHideLoader('show');
        this.billingService.getClaimScrubberHealthChecks(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            if(response.data && response.data.length>0){
              for(let i=0;i<this.CPTControlsArr.length;i++){
                let HealthModifiers = [];
                var cptObj = this.CPTControlsArr.at(i).value;
                var cptCode = cptObj.cpt_code;
                for(let j=0;j<response.data.length;j++){
                  if(!response.data[j]['cpt_code']){
                    if(response.data[j]['modifier']){
                      if(typeof response.data[j]['modifier'] != 'string'){
                        response.data[j]['modifier'] = response.data[j]['modifier'].toString();
                      }
                      let modifier=this.CPTControlsArr.controls[i].get('modifiers').value;
                      HealthModifiers = modifier==''?[]:modifier;
                      // const checkIfModAlreadyExist = HealthModifiers.some(m => response.data[j].modifier.includes(m));
                      // if(!checkIfModAlreadyExist){
                        if(response.data[j]['case'] == 'modify'){
                          let replaceModIdx = HealthModifiers.indexOf(response.data[j]['modifier']);
                          if(replaceModIdx>-1){
                            HealthModifiers.splice(replaceModIdx,1);
                          }
                          let checkIfModAlreadyExist = false;
                          if(HealthModifiers && HealthModifiers.length>0){
                            checkIfModAlreadyExist = HealthModifiers.some(m => response.data[j].replaceWith.includes(m));
                          }
                          if(!checkIfModAlreadyExist){
                            if(HealthModifiers.length==4){
                              HealthModifiers.shift();
                              HealthModifiers.push(response.data[j]['replaceWith']);
                            }else{
                              HealthModifiers.push(response.data[j]['replaceWith']);
                            }
                          }
                        }else{
                          let checkIfModAlreadyExist = false;
                          if(HealthModifiers && HealthModifiers.length>0){
                            checkIfModAlreadyExist = HealthModifiers.some(m => response.data[j].modifier.includes(m));
                          }
                          if(!checkIfModAlreadyExist){
                            if(HealthModifiers.length==4){
                              HealthModifiers.shift();
                              HealthModifiers.push(response.data[j].modifier);
                            }else{
                              HealthModifiers.push(response.data[j].modifier);
                            }
                          }
                        }
                       
                      // }
                      // SET MODIFIER
                      if(HealthModifiers.length>0){
                        this.CPTControlsArr.controls[i].get('modifiers').setValue(HealthModifiers);
                      }
                    }
                    if(response.data[j]['pos']){
                      claim_scrub_pos = response.data[j]['pos'];
                      this.CPTControlsArr.at(i).get('pos_code').setValue(response.data[j]['pos']);
                    }

                  }else if(cptCode == response.data[j].cpt_code){
                    if(response.data[j]['modifier']){
                      if(typeof response.data[j]['modifier'] != 'string'){
                        response.data[j]['modifier'] = response.data[j]['modifier'].toString();
                      }
                      let modifier=this.CPTControlsArr.controls[i].get('modifiers').value;
                      HealthModifiers = modifier==''?[]:modifier;
                      if(response.data[j]['case'] == 'modify'){
                        let replaceModIdx = HealthModifiers.indexOf(response.data[j]['modifier']);
                        if(replaceModIdx>-1){
                          HealthModifiers.splice(replaceModIdx,1);
                        }
                        let checkIfModAlreadyExist = false;
                        if(HealthModifiers && HealthModifiers.length>0){
                          checkIfModAlreadyExist = HealthModifiers.some(m => response.data[j].replaceWith.includes(m));
                        }
                        if(!checkIfModAlreadyExist){
                          if(HealthModifiers.length==4){
                            HealthModifiers.shift();
                            HealthModifiers.push(response.data[j]['replaceWith']);
                          }else{
                            HealthModifiers.push(response.data[j]['replaceWith']);
                          }
                        }
                      }else{
                        let checkIfModAlreadyExist = false;
                        if(HealthModifiers && HealthModifiers.length>0){
                          checkIfModAlreadyExist = HealthModifiers.some(m => response.data[j].modifier.includes(m));
                        }
                        if(!checkIfModAlreadyExist){
                          if(HealthModifiers.length==4){
                            HealthModifiers.shift();
                            HealthModifiers.push(response.data[j].modifier);
                          }else{
                            HealthModifiers.push(response.data[j].modifier);
                          }
                        }
                      }
                        // SET MODIFIER
                        if(HealthModifiers.length>0){
                        this.CPTControlsArr.controls[i].get('modifiers').setValue(HealthModifiers);
                      }
                    }
                    if(response.data[j]['pos']){
                      claim_scrub_pos = response.data[j]['pos'];
                      this.CPTControlsArr.at(i).get('pos_code').setValue(response.data[j]['pos']);
                    }
                    if(response.data[j]['icd_pointer']){
                      let pointers = this.CPTControlsArr.controls[i].get('diagnosis_pointer').value;
                      let icd_pointers = pointers==''?[]:pointers;
                      let selected_icd_pointer = null;
                      for(let k=0;k<selfObj.dxPointerList.length;k++){
                        if(
                          selfObj.dxPointerList[k]['code'] == response.data[j].icd_pointer || 
                          selfObj.dxPointerList[k]['icd10_code'] == response.data[j].icd_pointer 
                           
                        ){
                          selected_icd_pointer = selfObj.dxPointerList[k];
                          break;
                        }
                      }
                      if(selected_icd_pointer && response.data[j]['case'] == 'add'){

                        let checkIfPointerAlreadyExist = false;
                        if(icd_pointers && icd_pointers.length>0){
                          checkIfPointerAlreadyExist = icd_pointers.some(p =>response.data[j].icd_pointer.includes(p.code?p.code : p.icd10_code))
                        }
                        if (!checkIfPointerAlreadyExist) {
                          if(icd_pointers.length==4){
                            icd_pointers.pop(); //removes last pointer
                          }
                          icd_pointers.push(selected_icd_pointer);
                          this.CPTControlsArr.controls[i].get('diagnosis_pointer').setValue(icd_pointers);
                        }
                      }
                    }
                 }
               }
              }
            }
          }
          resolve({response : response,claim_scrub_pos : claim_scrub_pos});
        },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
        resolve(err);
        });
      }else{
        resolve(null);
      }
    });
  }

  getClaimScrubberHealthChecks(){
    return new Promise((resolve, reject) => {
      let cptCodeList = this.getCptCodeList();
      if(cptCodeList){
        this.getClaimScrubberHealthChecksListing(cptCodeList,true).then((claimScrubRes)=>{
          resolve(claimScrubRes);
        }).catch(()=>{
          resolve({});
        });
      }
    });
  }
    getEPSDTHealthChecks(claimScrubRes){
      let epsdtObsList = [];
      let cptCodeList = this.getCptCodeList();
      if(cptCodeList){
          epsdtObsList.push(this.getHealthChecksListing(cptCodeList));
      }
      if(epsdtObsList.length>0){
        Promise.all(epsdtObsList).then(()=>{
          this.getCptFeeScheduleList();
          
          let claim_scrub_pos = null;
          if(claimScrubRes && claimScrubRes['claim_scrub_pos']){
            claim_scrub_pos = claimScrubRes['claim_scrub_pos'];
          }
          this.CPTCodeSelected.emit({is_set_pos : true,claim_scrub_pos : claim_scrub_pos});
        });
      }
    }
    removeProcedureEvt(evt){
      if(evt){
        this.removeGcodes(evt.id,evt.crossRemove).then(()=>{});
      }
      let cptCodeList= this.getCptCodeList();
      if(cptCodeList){
        this.getHealthChecksListing(cptCodeList);
      }else{
        this.form.is_epsdt.setValue(false);
      }
    }
   removeGcodes(cpt,crossRemove,id=''){
    return new Promise((resolve) => {
      if(crossRemove){
         let deletedCptGcodes=[];
         let cptGcodeArray=[];
         let cptGcodeId=[];
          for(let i in this.gcodePpsCombination){
            if(this.gcodePpsCombination[i][cpt] && this.gcodePpsCombination[i][cpt].length>0){
              deletedCptGcodes=this.gcodePpsCombination[i][cpt];
              this.gcodePpsCombination[i][cpt].map(obj=>obj.is_active=false);
              cptGcodeArray = deletedCptGcodes.map(obj => obj.gcode);
              cptGcodeId = deletedCptGcodes.filter(obj => obj.id!='');
            }
          }
          if(cptGcodeId.length>0){
            for(let i=0;i<cptGcodeId.length;i++){
              let isIdExistInPayments= this.checkIfAnyPaymentOrClaimExistInProcedure(cptGcodeId[i].id);
              if(!isIdExistInPayments){
                let index=this.CPTControlsArr.controls.findIndex(obj=>obj.get('id').value==cptGcodeId[i].id);
                if(index!=-1){
                  if (this.CPTControlsArr.controls.length > 1){
                    this.removeCPTControl(index);
                  }else if(this.CPTControlsArr.controls.length == 1){
                    this.CPTControlsArr.controls[index].get('cpt_code').setValue('');
                    this.CPTControlsArr.controls[index].get('procedure_name').setValue('');
                    this.CPTControlsArr.controls[index].get('cpt_code_obj').setValue('');
                    this.CPTControlsArr.controls[index].get('is_selected').setValue('');
                  }
                }
              }
            }
          }else if(cptGcodeArray.length>0){
            for(let i=0;i<cptGcodeArray.length;i++){
                const index = this.CPTControlsArr.controls.findIndex((control,index) => {
                  const cpt_Obj = this.CPTControlsArr.at(index).value;
                  return cpt_Obj.cpt_code==cptGcodeArray[i] && cpt_Obj.cpt_code_obj && cpt_Obj.cpt_code_obj.cptRelatedGcode == cpt && cpt_Obj.cpt_code_obj.is_pps_code==true;
                });
                if(index!=-1){
                  if (this.CPTControlsArr.controls.length > 1){
                    this.removeCPTControl(index);
                  }else if(this.CPTControlsArr.controls.length == 1){
                    this.CPTControlsArr.controls[index].get('cpt_code').setValue('');
                    this.CPTControlsArr.controls[index].get('procedure_name').setValue('');
                    this.CPTControlsArr.controls[index].get('cpt_code_obj').setValue('');
                    this.CPTControlsArr.controls[index].get('is_selected').setValue('');
                  }
                }
            }
          }
          resolve({});
      }else if(!crossRemove){
        let deletedCptGcodesOnBtn=[];
        let cptGcodeArrayOnBtn=[];
        let cptGcodeIdOnBtn=[];
        for(let i in this.gcodePpsCombination){
          if(id){
            if(this.gcodePpsCombination[i].id==id){
              let value=Object.keys(this.gcodePpsCombination[i]);
              deletedCptGcodesOnBtn=this.gcodePpsCombination[i][value[0]];
              this.gcodePpsCombination[i][value[0]].map(obj=>obj.is_active=false);
              cptGcodeArrayOnBtn = deletedCptGcodesOnBtn.map(obj => obj.gcode);
              cptGcodeIdOnBtn = deletedCptGcodesOnBtn.filter(obj => obj.id!='');
              this.gcodePpsCombination.splice(i,1);
            }
          }else{
            if(this.gcodePpsCombination[i][cpt] && this.gcodePpsCombination[i][cpt].length>0){
              deletedCptGcodesOnBtn=this.gcodePpsCombination[i][cpt];
              this.gcodePpsCombination[i][cpt].map(obj=>obj.is_active=false);
              cptGcodeArrayOnBtn = deletedCptGcodesOnBtn.map(obj => obj.gcode);
              cptGcodeIdOnBtn = deletedCptGcodesOnBtn.filter(obj => obj.id!='');
              this.gcodePpsCombination.splice(i,1);
            }
          }
        } 
        if(cptGcodeIdOnBtn.length>0){
          for(let i=0;i<cptGcodeIdOnBtn.length;i++){
            let isIdExistInPayment= this.checkIfAnyPaymentOrClaimExistInProcedure(cptGcodeIdOnBtn[i].id);
            if(!isIdExistInPayment){
              let index=this.CPTControlsArr.controls.findIndex(obj=>obj.get('id').value==cptGcodeIdOnBtn[i].id);
              if(index!=-1){
                if (this.CPTControlsArr.controls.length > 1){
                  this.removeCPTControl(index);
                }else if(this.CPTControlsArr.controls.length == 1){
                  this.CPTControlsArr.controls[index].get('cpt_code').setValue('');
                  this.CPTControlsArr.controls[index].get('procedure_name').setValue('');
                  this.CPTControlsArr.controls[index].get('cpt_code_obj').setValue('');
                  this.CPTControlsArr.controls[index].get('is_selected').setValue('');
                }
              }
              if(this.componentName=='charge'){
                var paramObj = {id : cptGcodeIdOnBtn[i].id};
                this.billingService.removeChargeProcedure(paramObj).subscribe(res=>{
                  var response = res['response'];
                  if(response.code==0){
                    this.toasterService.success(response.msg);
                  }
                })
              } 
            }
          }
        }else if(cptGcodeArrayOnBtn.length>0){
          for(let i=0;i<cptGcodeArrayOnBtn.length;i++){
              const index = this.CPTControlsArr.controls.findIndex((control,index) => {
                const cpt_Obj = this.CPTControlsArr.at(index).value;
                return cpt_Obj.cpt_code==cptGcodeArrayOnBtn[i] && cpt_Obj.cpt_code_obj && cpt_Obj.cpt_code_obj.cptRelatedGcode == cpt && cpt_Obj.cpt_code_obj.is_pps_code==true;
              });
              if(index!=-1){
                if (this.CPTControlsArr.controls.length > 1){
                  this.removeCPTControl(index);
                }else if(this.CPTControlsArr.controls.length == 1){
                  this.CPTControlsArr.controls[index].get('cpt_code').setValue('');
                  this.CPTControlsArr.controls[index].get('procedure_name').setValue('');
                  this.CPTControlsArr.controls[index].get('cpt_code_obj').setValue('');
                  this.CPTControlsArr.controls[index].get('is_selected').setValue('');
                }
              }
          }
        }
          resolve({});
      }
      console.log('testing',this.gcodePpsCombination);
    });   
    }
    visitTypeChangeEffect(){
      this.getClaimScrubberHealthChecks().then((claimScrubRes)=>{
        this.getEPSDTHealthChecks(claimScrubRes);
      });
    }
    insuranceChangeEffect(){
      this.getClaimScrubberHealthChecks().then((claimScrubRes)=>{
        let claim_scrub_pos = null;
        if(claimScrubRes && claimScrubRes['claim_scrub_pos']){
          claim_scrub_pos = claimScrubRes['claim_scrub_pos'];
        }
        this.CPTCodeSelected.emit({is_set_pos : true,claim_scrub_pos : claim_scrub_pos});
      });
    }
    isEnablePPSRate(is_enable_for_esuperbill,is_enable_for_charge,appointment_type_id) {
      if(is_enable_for_esuperbill && this.componentName=='eSuperBill'){
        return true;
      }
      else if(is_enable_for_charge && appointment_type_id == '0' && this.componentName =='charge'){
        return true;
      }
      else if(is_enable_for_charge && appointment_type_id == '1' && !this.isInstitutionalCharge && this.componentName =='charge'){
        return true;
      }
      else if(is_enable_for_charge && appointment_type_id == '4' && this.isInstitutionalCharge && this.componentName =='charge'){
        return true;
      }
      return false;
    }
       
    callPpsGcodes(pps_rate:string=''){
      this.isGcodeAssociatedWithPayments();
      if(pps_rate && pps_rate != ''){
        this.CPTControlsArr.controls.forEach((element, index) => {
            if ((element["controls"].cpt_code.value && element["controls"].cpt_code_obj.value && !element["controls"].cpt_code_obj.value.is_pps_code ||(element["controls"].cpt_code.value && !element["controls"].cpt_code_obj.value))){
            let obj={
              modifier : element["controls"].modifiers.value,
              cpt_code : element["controls"].cpt_code.value,
              index : index
            }
            this.gcodePpsCombination = this.gcodePpsCombination.filter(item => Object.keys(item)[0] != element["controls"].cpt_code.value);
            this.getMedicareFQHCListing(obj,pps_rate);
          }   
        });
      }
    }
    isGcodeAssociatedWithPayments(){
      for(let j=this.CPTControlsArr.length-1;j >= 0;j--){
        var cpt_Obj = this.CPTControlsArr.at(j).value;
        let isIdExistInPaymentOrClaim= false;
        if(cpt_Obj.id){
          isIdExistInPaymentOrClaim = this.checkIfAnyPaymentOrClaimExistInProcedure(cpt_Obj.id)
        }
        if(cpt_Obj.cpt_code_obj && !isIdExistInPaymentOrClaim && cpt_Obj.cpt_code_obj.is_pps_code == true && cpt_Obj.cpt_code){
          this.removeCPTControl(j);
        }else if(isIdExistInPaymentOrClaim && cpt_Obj.cpt_code_obj && cpt_Obj.cpt_code_obj.is_pps_code == true && cpt_Obj.cpt_code){
          this.toasterService.error(`This  ${cpt_Obj.cpt_code} cannot be deleted because this is associated with Payment.`)
        }
      }
    }
    formatNDCCodesInDashes(ndcCodeList){
      for(let i=0;i<ndcCodeList.length;i++){
        if(ndcCodeList[i]['ndc_code']){
          ndcCodeList[i]['ndc_code'] = ndcCodeList[i]['ndc_code'].substring(0, 5) + "-" + ndcCodeList[i]['ndc_code'].substring(5, 9) + "-" + ndcCodeList[i]['ndc_code'].substring(9);
        }
      }
    }
    // CC-48049
    zeroChargeAmountForLabCodes(cptCode:string=''){
      if(this.billID && this.responsibleParty!='PA' && !this.chargeID && this.componentName === 'charge' && this.current_practice_id === '387'){
        this.CPTControlsArr.controls.forEach((control, index) => {
          const cpt_code = control.get('cpt_code').value?control.get('cpt_code').value:(cptCode?cptCode:"");
          if (this.shareData.checkCodeInLabCodes(cpt_code)) {
              control.get('is_exclude_edi').setValue(true);
              let isIdExistInPaymentOrClaim=false
              if(control.get('id').value){
                isIdExistInPaymentOrClaim=this.checkIfAnyPaymentOrClaimExistInProcedure(control.get('id').value);
              }
              if (this.responsibleParty != 'PA' && !isIdExistInPaymentOrClaim) {
                  control.get('charge_amount').setValue('0');
              }
              control.get('print_in_claim').setValue(false);
          }
        });
      }
    }
    arrangeFeeScheduleIndexing() {
      const arrangedCptChargeFeeScheduleList: any[][] = [];
      const arrangedCptChargeTierFeeScheduleList: any[][] = [];
      let selfObj = this;
      selfObj.CPTControlsArr.controls.forEach(control => {
        let cptCode = control.get('cpt_code').value;
        // Find the matched object in cptChargeFeeScheduleList
        const matchedFeeSchedule = selfObj.cptChargeFeeScheduleList.find(schedule => {
          return schedule && schedule[0] && schedule[0].procedure_code === cptCode;
        });
        const matchedTierFeeSchedule = selfObj.cptChargeFeeScheduleList.find(schedule => {
          return schedule && schedule[0] && schedule[0].procedure_code === cptCode;
        });
        if (matchedFeeSchedule) {
          // Add the matched object to the arranged array
          arrangedCptChargeFeeScheduleList.push(matchedFeeSchedule);
        } else {
          // No match found, add an empty array to the arranged array
          arrangedCptChargeFeeScheduleList.push([]);
        }
        if (matchedTierFeeSchedule) {
          // Add the matched object to the arranged array
          arrangedCptChargeTierFeeScheduleList.push(matchedTierFeeSchedule);
        } else {
          // No match found, add an empty array to the arranged array
          arrangedCptChargeTierFeeScheduleList.push([]);
        }
      });
    
      // Update the original cptChargeFeeScheduleList with the arranged array
      selfObj.cptChargeFeeScheduleList = arrangedCptChargeFeeScheduleList;
      selfObj.cptChargeTierFeeScheduleList = arrangedCptChargeTierFeeScheduleList;
    }
    checkProcedurePaymentExist(id){
      let isIdExistInPayment=false;
      let totalPaidAmountDebit = 0;
      for (const payment of this.billingChargePayment) {
        const procedureDetails = payment.BillingChargePaymentsDetails.filter(proc => proc.billing_charge_procedure_id === id);
        let paidAmountDebitSum = 0;
        let other_transfers_sum = 0;

        for(let i=0; i<procedureDetails.length; i++){
          let proc = procedureDetails[i];
          const amount = parseFloat(proc.paid_amount_debit);
          paidAmountDebitSum = paidAmountDebitSum + (isNaN(amount) ? 0 : amount);

          if(proc.other_transfers){
            let other_transfers_arr = JSON.parse(proc.other_transfers);
            for(let j=0;j<other_transfers_arr.length;j++){
              //In case of denial we will not consider it as transfer amt
              if(!other_transfers_arr[j]['other_pr_amount']){
                if(other_transfers_arr[j]['amount']){
                  const transfer_amount = parseFloat(other_transfers_arr[j]['amount']);
                  other_transfers_sum = other_transfers_sum + (isNaN(transfer_amount) ? 0 : transfer_amount);
                }else if(other_transfers_arr[j]['other_amount']){
                  const transfer_amount = parseFloat(other_transfers_arr[j]['other_amount']);
                  other_transfers_sum = other_transfers_sum + (isNaN(transfer_amount) ? 0 : transfer_amount);
                }
              }
              
            }
          }
        }
        totalPaidAmountDebit += paidAmountDebitSum;
        console.log("other_transfers_sum: ",other_transfers_sum);
        console.log("totalPaidAmountDebit: ",totalPaidAmountDebit);
        if (totalPaidAmountDebit > 0 || other_transfers_sum > 0) {
            isIdExistInPayment=true;
            break;
        }
      }
      return isIdExistInPayment;
    }
    checkProcedureClaimExist(id){
      let isIdExistInClaims=false;
      for (const claim of this.billing_claims) {
          if (claim['billing_charge_procedure_ids'].indexOf(id) > -1 && claim['response_claim_status_title'].toLowerCase() == 'accepted') {
            isIdExistInClaims=true;
              break;
          }
      }
      return isIdExistInClaims;
    }
    checkIfAnyPaymentOrClaimExistInProcedure(charge_procedure_id){
      if(charge_procedure_id && (this.checkProcedurePaymentExist(charge_procedure_id) || this.checkProcedureClaimExist(charge_procedure_id))){
        return true;
      }else{
        return false;
      }
    }
    checkChargeAmountIfDisabled(charge_procedure_id){
      if(this.chargeSavedResponsibleParty != 'PA' && this.checkIfAnyPaymentOrClaimExistInProcedure(charge_procedure_id)){
        return true;
      }else{
        return false;
      }
    }
    onDxPointerChange(selectedItems: any[], cpt: FormGroup) {
      if (selectedItems.length > 4) {
        const trimmedSelection = selectedItems.slice(0, 4);
        cpt.get('diagnosis_pointer').setValue(trimmedSelection);
        this.toasterService.error('You can only select up to 4 diagnosis pointers.');
      }
    }
  }
