import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, SimpleChange, OnChanges } from '@angular/core';
import { FormArray, Validators, FormBuilder, FormGroup } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter, NgbModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { forkJoin } from 'rxjs';
import { ToothModel } from 'src/app/shared/models/Charges/ToothModel';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Tooth } from 'src/app/shared/models/Charges/tooth';
import { alphaNumericMask } from 'src/app/shared/masks/masks';
import { effectiveDatesValidator,invalidCptValidator } from 'src/app/shared/components/validators/custom-validator';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-charge-dental-procedure',
  templateUrl: './charge-dental-procedure.component.html',
  styleUrls: ['./charge-dental-procedure.component.css']
})
export class ChargeDentalProcedureComponent implements OnInit,OnChanges {

 //#region " Properties "

  // chargeProcedureArr : Array<ChargeProcedure> = [];

  @Input('chargeID') chargeID;
  @Input('chargeForm') chargeForm;
  @Input('formSubmitted') formSubmitted = false;
  @Input('dxPointerList') dxPointerList = [];
  @Input('componentName') componentName = 'charge';
  @Input('IsViewOnly') IsViewOnly :boolean=false;
  @Input('appointmentID') appointmentID ='';
  @Input('isCreateChargeForm') isCreateChargeForm : boolean = false;
  @Input('Missing_Tooths') Missing_Tooths = [];
  @Input('encounter_date') encounter_date = null;
  @Input('billID') billID = '';
  @Input('hippaReferralCodes') hippaReferralCodes = [];
  @Input('responsibleParty') responsibleParty = '';
  @Output('procedureChanged') procedureChanged = new EventEmitter<any>();
  @Output('CPTCodeSelected') CPTCodeSelected = new EventEmitter<any>();
  @Input('professionalChargeId') professionalChargeId : string = "";
  @Input('billingChargePayment') billingChargePayment = [];


  cptCollapsible : Array<any> = [false];
  popupSettings:any = {view:'popup'};
  rowSubmitted : Array <boolean> = [];
  cptDOSMinDate = null;
  cptDOSMaxDate = null;
  cptNdcList : Array<any> = []; // Input required for Fill charge (patchCptNdcList)
  cptChargeFeeScheduleList : Array<any> = [];
  currentFeeScheduleList : Array<any> = [];
  cptValidatorCtrlsArr = ['dental_category_id','surface','tooth_number','oral_cavity','procedure_name','dos','charge_amount','diagnosis_pointer','unit','unit_type','ndc'];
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
  dentalCategoryList = [];
  SrcToothList = [];
  ToothList = [];
  AdditionalToothList = [];
  AdditionalSurfaceList = [];
  PlacementStatusList = [];
  SurfaceList = [];
  SrcSurfaceList = [];
  OralCavityDesignationList = [];
  PriorPlacementList = [];

  enmList = []; // Input may or may not 
  selected_enmCode: any = null; // Input may or may not 
  checked_enmCode: string = ""; // Input may or may not
  missingToothSubscription;
  toothsSubscription = [];
  current_tab = 'stndrd_fee_schedule';
  cptChargeTierFeeScheduleList : Array<any> = [];
  tier_CptCodes:string = '';
  current_practice_id = localStorage.getItem('current_practice_id');
  @Input('billing_claims') billing_claims = []; 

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
        cpt_code : [null,[]],
        procedure_name : [{value : null,disabled : true},[Validators.required]],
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
        non_specific_desc : ['',[]],
        ndc : [null,[Validators.maxLength(11)]],
        rx_unit_type:['',[]],
        rx_units : ['',[]],
        rx_no : ['',[]],
        rx_date : [null,[]],
        is_selected: ['',[]],
        is_self_pay: ['',[]],
        dental_category_id: [null,[Validators.required]],
        surface: [null,[Validators.required]],
        tooth_number: [null,[Validators.required]],
        oral_cavity: [null,[Validators.required]],
        placement_status:[null,[]],
        placement_date: [this.getToday(),[]],
        prior_placement_date: [null,[]],
        prior_placement: [null,[]],
        dos : [this.getToday(),[Validators.required]],
        additional_tooth_number_n_surface: ['',[]],
        additional_tooth_number: [null,[]],
        additional_surface_number: [null,[]],
        treatment_start_date: [this.getToday(),[]],
        treatment_completion_date: [null,[]],
        additional_tooth_array: [[],[]],
        tooth_array: [[],[]],
        surface_array: [[],[]],
        additional_tooths: [[],[]],
        additional_surfaces: [[],[]],
        is_exclude_edi : [false,[]],
        order_index:['',[]],
        adjust_balance : [false,[]],
        family_planning : [false,[]],
        expected_fee : ['',[]],
        pos_code:['',[]],
        cpt_code_obj:['',[]],
        hipaa_referral_code : [null,[]]
      })
  ]);

  ngOnInit() {

    var arr : Array<any> = [];
    this.cptNdcList[0] = arr;
    this.form.ChargeProcedure = this.ChargeProcedure;
    
    this.subscribeServiceDate();
    this.setChargeAmountSubscription();
    this.setChargeAmountPristine(0);
    this.getModifierLookup();
    this.getCptCodeUnitUtilities();
    this.getDefaultUnitList();
    this.getDentalCategoryUtilities();
    this.getDentalToothUtilities();
    this.getDentalSurfaceCodesUtilities();
    this.getPlacementStatusUtilities();
    this.getOralCavityDesignationUtilities();
    this.getPriorPlacementUtilities();
    this.setMissingToothSubscription();
    this.setToothsSubscription();

    if(this.IsViewOnly)
    {
      this.CPTControlsArr.disable();
    }
  }
  ngOnChanges(changes){
    if(changes && changes['encounter_date'] && this.componentName== 'eSuperBill'){
      if(changes['encounter_date'].currentValue){
        this.updateChargeProcedureDOS(changes['encounter_date'].currentValue,changes['encounter_date'].currentValue);
      }else{
        this.updateChargeProcedureDOS(this.getToday(),this.getToday());
      }
    }

  }

  ngAfterViewInit()
  {
    this.subscribeServiceDate();
  }
  ngOnDestroy(){
    if(this.chargeAmountSubscription){
      this.chargeAmountSubscription.unsubscribe();
    }
    if(this.missingToothSubscription){
      this.missingToothSubscription.unsubscribe();
    }

    this.destoryToothsSubscription();

    
  }

  destoryToothsSubscription(){
    if (this.toothsSubscription.length > 0) {
      this.toothsSubscription.forEach(element => {
        element.subscription.tooth_subscription.unsubscribe();
        element.subscription.additional_tooth_subscription.unsubscribe();
      });
    }
  }
  //#endregion " Constructor and Hookup Methods "

  //#region " Helping Methods "

  setChargeAmountSubscription(){

    this.chargeAmountSubscription = this.CPTControlsArr.valueChanges.subscribe(charges=>{

      var totalCharge = 0;
      var tooth_numbers=[];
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

        if(charge.tooth_number){
          tooth_numbers.push(charge.tooth_number);
        }

        if(charge.additional_tooth_array.length>0){
          charge.additional_tooth_array.forEach(tooth => {
            if(tooth.tooth_number && tooth_numbers.indexOf(tooth.tooth_number)<0
            && this.ToothList.filter(p=>p.option_id == tooth.tooth_number)[0])
               tooth_numbers.push(this.ToothList.filter(p=>p.option_id == tooth.tooth_number)[0]);
          });
          
        }

      });

      this.totalChargeAmount = Number(totalCharge).toFixed(2);
      if(tooth_numbers.length>0)
         this.procedureChanged.emit({ key:'selected_tooths', value:tooth_numbers });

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
        let d3 : NgbDate = element.get('dos').value; 
        const dos_s : NgbDate = new NgbDate(d1.year,d1.month,d1.day);
        const dos_e : NgbDate = new NgbDate(d2.year,d2.month,d2.day);
        const dos : NgbDate = new NgbDate(d3.year,d3.month,d3.day);
        if(dos_s.before(dos_start) || dos_s.after(dos_end)){
            element.get('dos_start').setValue(dos_start);
        }
        if(dos_e.after(dos_end) || dos_e.before(dos_start)){
            element.get('dos_end').setValue(dos_end);
        }
        if(dos.before(dos_start) || dos.after(dos_end)){
          element.get('dos').setValue(dos_start);
        }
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
    // console.log('Get Modifiers:',proCode);
    if(proCode.code != "" ){
      this.getProcedureDataByCode(proCode.code , proCode.index, proCode.isManualChange,proCode['short_desc']);
    }else{
      this.CPTControlsArr.controls[proCode.index].get('adjust_balance').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('family_planning').setValue(false);
      this.CPTControlsArr.controls[proCode.index].get('is_exclude_edi').setValue(false);
      if(this.responsibleParty=='PA' && this.componentName== 'charge'){
        this.CPTControlsArr.controls[proCode.index].get('is_self_pay').setValue(true);
      }else{
        this.CPTControlsArr.controls[proCode.index].get('is_self_pay').setValue(false);
      }
      this.CPTControlsArr.controls[proCode.index].get('modifiers').setValue('');
      this.CPTControlsArr.controls[proCode.index].get('ndc').setValue(null);
      //if( this.CPTControlsArr.controls[proCode.index].get('id').value==""){
        this.CPTControlsArr.controls[proCode.index].get('charge_amount').setValue('0');
        this.CPTControlsArr.controls[proCode.index].get('expected_fee').setValue('');
      //}
      this.cptNdcList[proCode.index] = [];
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

    this.CPTControlsArr.at(index).get('ndc').setValidators([Validators.maxLength(11)]);
    this.CPTControlsArr.at(index).get('ndc').setErrors({maxlength : true});
    this.CPTControlsArr.at(index).get('ndc').updateValueAndValidity({emitEvent:false});
    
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

  getProcedureDataByCode(cptCode,index,isManualChange = false,short_desc){
    var paramObj ={params : {dental_code : cptCode}}
    if(short_desc){
      paramObj.params['short_desc'] = short_desc;
    }
    this.settingService.getDentalProcedureListing(paramObj).subscribe(res=>{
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
          if(data[0]){
            var data = data[0];
            if(this.responsibleParty=='PA' && this.componentName== 'charge'){
              this.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
            }else{
              this.CPTControlsArr.controls[index].get('is_self_pay').setValue(data.is_bill_to_patient);
            }
            var modList : string = ""; 
            modList = data.default_modifier
            /* To Get NDC Code List By CPT ID */
            // this.getProcedureDataByID(data.id,index);
            var defaultModifiers : any = data.default_modifier;
            if(data.default_modifier){
              defaultModifiers =  defaultModifiers.split(',');
            }
            //console.log('Default Midifier:',defaultModifiers);
            this.CPTControlsArr.controls[index].get('adjust_balance').setValue(data.adjust_balance);
            this.CPTControlsArr.controls[index].get('family_planning').setValue(data.family_planning);
            this.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(data.is_exclude_edi);
            this.CPTControlsArr.controls[index].get('modifiers').setValue(defaultModifiers);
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
            var cptFSParams = {
              modifier : modList,
              cpt_code : cptCode,
              index : index
            }
            this.getCptFeeScheduleChargeListing(cptFSParams,false,false,isManualChange);
            this.CPTControlsArr.controls[index].get('pos_code').setValue(data['pos_code']);
            this.CPTCodeSelected.emit({index:index,cpt_code:data,is_set_pos : true,isManualChange:isManualChange});
          }else{
            var cptFSParams = {
              modifier : "",
              cpt_code : cptCode,
              index : index
            }
            this.getCptFeeScheduleChargeListing(cptFSParams,false,false,isManualChange);
            this.resetCptData(index,isManualChange);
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
    if(obsArr.length>0){
      var count = 0;
      forkJoin(obsArr).subscribe(res=>{
        for(let index in res){
            var response = res[index]['response'];
            if(response.code==0){
              if(response.data){
                let cpt_code = response.data['cpt_code'] && response.data['cpt_code'].length>0? response.data['cpt_code'][0] : null;
                //Create Charge from eSuperbill scenario 
                //We need to bind some checkboxes data from procedure details
                if(this.billID && !this.chargeID && cpt_code){
                  if(this.responsibleParty=='PA' && this.componentName== 'charge'){
                    this.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
                  }else{
                    this.CPTControlsArr.controls[index].get('is_self_pay').setValue(cpt_code['is_bill_to_patient']);
                  }
                  this.CPTControlsArr.controls[index].get('adjust_balance').setValue(cpt_code['adjust_balance']);
                  this.CPTControlsArr.controls[index].get('family_planning').setValue(cpt_code['family_planning']);
                  this.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(cpt_code['is_exclude_edi']);

                }             
                this.formatNDCCodesInDashes(response.data['ndc_codes']);
                if(this.cptNdcList[index]){
                  this.cptNdcList[index] = response.data['ndc_codes'];
                }else{
                  var arr : Array<any> = [];
                  this.cptNdcList[index] = arr;
                  this.cptNdcList[index] = response.data['ndc_codes'];
                }
                if(cpt_code && cpt_code['pos_code']){
                  this.CPTControlsArr.controls[index].get('pos_code').setValue(cpt_code['pos_code']);
                }else{
                  this.CPTControlsArr.controls[index].get('pos_code').setValue(null);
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
    // debugger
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
    this.CPTControlsArr.controls[index].get('adjust_balance').setValue(false);
    this.CPTControlsArr.controls[index].get('family_planning').setValue(false);
    this.CPTControlsArr.controls[index].get('is_exclude_edi').setValue(false);
    if(this.responsibleParty=='PA' && this.componentName== 'charge'){
      this.CPTControlsArr.controls[index].get('is_self_pay').setValue(true);
    }else{
      this.CPTControlsArr.controls[index].get('is_self_pay').setValue(false);
    }
    this.cptNdcList[index] = [];

    this.CPTControlsArr.controls[index].get('pos_code').setValue(null);
    this.CPTCodeSelected.emit({index:index,cpt_code:null,is_set_pos : true,isManualChange:isManualChange});
  }

  getCptFeeScheduleChargeListing(obj,showLoader : boolean=false,clearIgnoreModArr = false,isManualChange : boolean = false){
    this.selectedFS = [];
    console.log('Charge Procede:',obj,);
    var paramObj = {
      cpt_code : obj.cpt_code,
      modifier : obj.modifier, 
      plan_id : '',
      provider_id : this.form.rendering_provider_id.value,
      location_id : this.form.location_id.value?(this.form.location_id.value.id?this.form.location_id.value.id : this.form.location_id.value):'',
      dos_start : null,
      dos_end : null,
      is_dental: true
    }
    var chargeProcedure = this.CPTControlsArr.at(obj.index).value;

   // console.log('Plans:',this.form.insurance_name.value);
   var insurances = this.form.insurance_name.value
   var insuranceType = this.form.responsible_party.value;
   
   if(clearIgnoreModArr==false){
     if(chargeProcedure.modifiers){
       if(typeof chargeProcedure.modifiers =='object'){
         var mArr : Array<any> = [];
         this.ignoredArr[obj.index] = mArr;
         for(var i=0;i<chargeProcedure.modifiers.length;i++){
           this.ignoredArr[obj.index][i] = false;
     
         }

       }else if(typeof chargeProcedure.modifiers =='string'){
         if(chargeProcedure.modifiers!=""){
             var mArr : Array<any> = [];
             this.ignoredArr[obj.index] = mArr;
             var modArr = chargeProcedure.modifiers.split(',');
             for(var i=0;i<modArr.length;i++){
               this.ignoredArr[obj.index][i] = false;
         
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
   // debugger
   //If All required fields are selected then fetch the data
   if(paramObj.plan_id && paramObj.provider_id && paramObj.location_id && paramObj.cpt_code){
     if(showLoader){
       this.shareData.showHideLoader('show');
     }
     if(this.componentName == 'charge'){
      paramObj['billing_charge_id'] = this.chargeID;
     }
     if(this.CPTControlsArr.length > 1) {
      let cptCodeList = this.getCptCodeList();
      console.log('Cpt Code List: ' + cptCodeList);
      paramObj['cpt_code_list'] = cptCodeList;
    }
    let selfObj = this;
     this.billingService.getCptFeeScheduleChargeListing({params : paramObj}).subscribe(res=>{
       var response = res['response'];

       if(showLoader){
         this.shareData.showHideLoader('hide');
       }
       if(response.code==0){
        let isIdExistInClaim=false
        if(selfObj.CPTControlsArr.at(obj.index).get('id').value ){
          isIdExistInClaim=this.checkProcedureClaimExist(this.CPTControlsArr.at(obj.index).get('id').value);
        }
         // console.log('CPT FS:',response.data.fee_schedules_charges);
          var cpt_Obj = this.CPTControlsArr.at(obj.index) ? this.CPTControlsArr.at(obj.index).value : null;
          let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
          let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
          let validators = [Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))];
          // let ctrl = this.CPTControlsArr.controls[obj.index]['controls'].procedure_name;
          let ctrlErrors = {};
          // if(ctrl['is_scrubber_error_exist'] && !isManualChange &&  response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0){
          //   if(ctrl['validator']){
          //     validators.push(ctrl['validator']);
          //   }
          //   if(ctrl['errors'] && ctrl['errors']['pattern']){
          //     ctrlErrors = ctrl['errors'];
          //   }
          // }
        if((this.current_practice_id == '165' || this.current_practice_id == '102') && response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0 && this.CPTControlsArr.at(obj.index)){
          validators.push(invalidCptValidator(cpt_Obj,selfObj));     
        }else{
         var isCurrentCptLieOnTier;;
         if(response.data.tier_fee_schedules_charges.length!=0){
          isCurrentCptLieOnTier = response.data.tier_fee_schedules_charges.some(tierCharge =>
            tierCharge.procedure_codes.some(cptCode => cptCode.procedure_code == obj.cpt_code)
            );

          if(isCurrentCptLieOnTier) {
            if(this.cptChargeTierFeeScheduleList[obj.index]){
              this.cptChargeTierFeeScheduleList[obj.index] = response.data.tier_fee_schedules_charges
            }else{
              var newArr : Array<any> = [];
              this.cptChargeTierFeeScheduleList[obj.index] = newArr;
              this.cptChargeTierFeeScheduleList[obj.index] = response.data.tier_fee_schedules_charges
            }
          }
            for(let i=0;i<response.data.tier_fee_schedules_charges.length;i++){
              for(let u=0;u<response.data.tier_fee_schedules_charges[i].procedure_codes.length;u++){
                this.fillTierFeeSchedulesChargeData(response.data.tier_fee_schedules_charges[i].procedure_codes[u],isManualChange,response.data['is_override'],response.data.tier_fee_schedules_charges);
              }
            }
        }else if(response.data.tier_fee_schedules_charges.length==0){
          var newArr : Array<any> = [];
          this.cptChargeTierFeeScheduleList[obj.index] = newArr;
          if((this.CPTControlsArr.at(obj.index).get('id').value=="" || isManualChange) && response.data['is_override'] && !isIdExistInClaim){
            this.CPTControlsArr.at(obj.index).get('charge_amount').setValue('0');
          }
        }
         if(response.data.fee_schedules_charges.length!=0){
           if(this.cptChargeFeeScheduleList[obj.index]){
             this.cptChargeFeeScheduleList[obj.index] = response.data.fee_schedules_charges
             this.cptChargeFeeScheduleList[obj.index][0]['modifier'] = chargeProcedure.modifiers;

           }else{
             var newArr : Array<any> = [];
             this.cptChargeFeeScheduleList[obj.index] = newArr;
             this.cptChargeFeeScheduleList[obj.index] = response.data.fee_schedules_charges
             if(this.cptChargeFeeScheduleList[obj.index][0]){
               this.cptChargeFeeScheduleList[obj.index][0]['modifier'] = chargeProcedure.modifiers;
             }
             this.cptChargeFeeScheduleList[obj.index] = response.data.fee_schedules_charges

           }
           var defaultData = null;
            for(let u=0;u<response.data.fee_schedules_charges.length;u++){
              if(response.data.fee_schedules_charges[u]['is_default']){
                 defaultData = response.data.fee_schedules_charges[u];
                 break;
              }
            }
            if(defaultData && defaultData.is_default){
              if((this.CPTControlsArr.at(obj.index).get('id').value=="" || isManualChange) && response.data['is_override']){
                this.CPTControlsArr.at(obj.index).get('expected_fee').setValue(defaultData.expected_fee);
              }
            }
           //if(!isCurrentCptLieOnTier) {
            if(defaultData && defaultData.is_default){
              if((this.CPTControlsArr.at(obj.index).get('id').value=="" || isManualChange) && response.data['is_override'] && !isIdExistInClaim){
                this.CPTControlsArr.at(obj.index).get('charge_amount').setValue(defaultData.charge);
              }
              this.currentFeeScheduleList = this.cptChargeFeeScheduleList[obj.index];
              var modType = typeof this.currentFeeScheduleList[0].modifier;
 
              if(modType=="string"){
              this.currentFeeScheduleList[0].modifier =  this.currentFeeScheduleList[0].modifier.split(',');
 
              }
            }
           //}
         }else {
           var newArr : Array<any> = [];
           this.cptChargeFeeScheduleList[obj.index] = newArr;
           this.currentFeeScheduleList = this.cptChargeFeeScheduleList[obj.index];
           if((this.CPTControlsArr.at(obj.index).get('id').value=="" || isManualChange) && response.data['is_override'] && !isIdExistInClaim){
             this.CPTControlsArr.at(obj.index).get('charge_amount').setValue('0');
           }
           // console.log('parm:',paramObj);
           this.currentFeeScheduleList = [{procedure_code : '',modifier : ''}];
           this.currentFeeScheduleList[0]['procedure_code'] = chargeProcedure.cpt_code;
           this.currentFeeScheduleList[0]['modifier'] = chargeProcedure.modifiers;
           if(typeof this.currentFeeScheduleList[0]['modifier']=="string"){
             var modStr : string = this.currentFeeScheduleList[0]['modifier'];
             this.currentFeeScheduleList[0]['modifier'] = modStr.split(',');
           }
         }
        }
        this.zeroChargeAmountForLabCodes();
        this.CPTControlsArr.controls[obj.index]['controls'].procedure_name.setValidators(validators);
        this.CPTControlsArr.controls[obj.index]['controls'].procedure_name.setErrors(ctrlErrors);
        this.CPTControlsArr.controls[obj.index]['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
       }else if(response.code==-1){
         this.toasterService.error(response.msg);

       }else if(response.code==1){
         this.toasterService.info(response.msg);


       }
     },err=>{
       this.toasterService.error(err.message);

       if(showLoader){
         this.shareData.showHideLoader('hide');
       }

     });
   }

 }

 getCptFeeScheduleList(isManualChange : boolean = false){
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
          if(this.componentName == 'charge'){
            paramObj['billing_charge_id'] = this.chargeID;
           }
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
        let selfObj=this;
        forkJoin(observableList).subscribe(res=>{
          for(let key in cptIndexArr){
            var response = res[count]['response'];
            console.log('Ignored Modif:',this.ignoredArr);

            if(response.code==0){
              var cpt_Obj = this.CPTControlsArr.at(cptIndexArr[key]) ? this.CPTControlsArr.at(cptIndexArr[key]).value :null;
              let dos_date_start = this.shareData.convertDate(this.form.dos_date.value);
              let dos_date_end = this.shareData.convertDate(this.form.dos_date_end.value);
              let validators = [Validators.required,effectiveDatesValidator(formatDate(dos_date_start,'yyyy-MM-dd','en_US'),formatDate(dos_date_end,'yyyy-MM-dd','en_US'))];
              // let ctrl = this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name;
              let ctrlErrors = {};
              // if(ctrl['is_scrubber_error_exist'] && !isManualChange &&  response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0){
              //   if(ctrl['validator']){
              //     validators.push(ctrl['validator']);
              //   }
              //   if(ctrl['errors'] && ctrl['errors']['pattern']){
              //     ctrlErrors = ctrl['errors'];
              //   }
              // }
             if((this.current_practice_id == '165' || this.current_practice_id == '102' ) && response.data.tier_fee_schedules_charges.length==0 && response.data.fee_schedules_charges.length==0 && this.CPTControlsArr.at(cptIndexArr[key])){
                validators.push(invalidCptValidator(cpt_Obj,selfObj));
            }else{
              let modifier = this.CPTControlsArr.at(cptIndexArr[key]).get('modifiers').value;
              if(typeof modifier =='object'){
                if(!this.ignoredArr[key]){
                  let arr  : Array<any> = [];
                  this.ignoredArr[key] = arr;
                }
                for(var i=0;i<modifier.length;i++){
                  this.ignoredArr[key][i] = false;
                }
              }else if(typeof modifier =='string'){
                if(modifier!=''){
                  modifier = modifier.split(',');
                  var mArr : Array<any> = [];
                  this.ignoredArr[key] = mArr;
                  for(var i=0;i<modifier.length;i++){
                    this.ignoredArr[key][i] = false;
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
                  if(this.cptChargeTierFeeScheduleList[cptIndexArr[key]]){
                    this.cptChargeTierFeeScheduleList[cptIndexArr[key]] = response.data.tier_fee_schedules_charges
                  }else{
                    var newArr : Array<any> = [];
                    this.cptChargeTierFeeScheduleList[cptIndexArr[key]] = newArr;
                    this.cptChargeTierFeeScheduleList[cptIndexArr[key]] = response.data.tier_fee_schedules_charges
                  }
                }
                  for(let i=0;i<response.data.tier_fee_schedules_charges.length;i++){
                    for(let u=0;u<response.data.tier_fee_schedules_charges[i].procedure_codes.length;u++){
                      this.fillTierFeeSchedulesChargeData(response.data.tier_fee_schedules_charges[i].procedure_codes[u],isManualChange,response.data['is_override'],response.data.tier_fee_schedules_charges);
                    }
                  }
              }
              if(response.data.fee_schedules_charges.length!=0){
                

                if(this.cptChargeFeeScheduleList[cptIndexArr[key]]){
                  this.cptChargeFeeScheduleList[cptIndexArr[key]] = response.data.fee_schedules_charges
    
                }else{
                  var newArr : Array<any> = [];
                  this.cptChargeFeeScheduleList[cptIndexArr[key]] = newArr;
                  this.cptChargeFeeScheduleList[cptIndexArr[key]] = response.data.fee_schedules_charges
    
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
                    let isIdExistInClaim=false
                    if(this.CPTControlsArr.at(cptIndexArr[key]).get('id').value ){
                      isIdExistInClaim=this.checkProcedureClaimExist(this.CPTControlsArr.at(cptIndexArr[key]).get('id').value);
                    }
                    if((this.CPTControlsArr.at(cptIndexArr[key]).get('id').value=="" || isManualChange) && response.data['is_override'] && !isIdExistInClaim){
                      this.CPTControlsArr.at(cptIndexArr[key]).get('charge_amount').setValue(defaultData.charge);
                    }
                  }
                //}
              }
            }
            this.zeroChargeAmountForLabCodes();
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.setValidators(validators);
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.setErrors(ctrlErrors);
            this.CPTControlsArr.controls[cptIndexArr[key]]['controls'].procedure_name.updateValueAndValidity({ emitEvent: false });
            }else if(response.code==1){
              this.toasterService.info(response.msg);
  
            }else if(response.code==-1){
            this.toasterService.error(response.msg);
  
            }
            count++;
          }
          

        },err=>{
          this.toasterService.error(err.message);
        })
      }
      
    }else{
      this.clearCptFeeScheduleList()
    }

    

  }else{
    this.clearCptFeeScheduleList();
  }
  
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
  evt.preventDefault();
  if(evt.keyCode==13){
    this.addCPTControl();
  }
}

addCPTControl(cpt_code:string = '',procedure_name:any= '', is_selected:string='',is_toGetProcedureData=false,short_desc='') {
    
  
  var ctr = this.fb.group({
    id : ['',[]],
    charge_id: [this.chargeID,[]],
    billing_charge_id: [this.chargeID,[]],

    cpt_code : [null,[]],
    procedure_name : [{value : null,disabled : true},[]],//Validators.required
    dos_start : [this.setCPTDOSDateForNewRow('dos_start'),[]],
    dos_end : [this.setCPTDOSDateForNewRow('dos_end'),[]],
    modifiers : ['',[]],
    charge_amount : ['0',[]],//Validators.required
    //total_charge : [{value : '',disabled : true},[]],
    diagnosis_pointer:['',[]], //Validators.required
    unit : ['1',[]], //Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')
    unit_type : ['UN',[]], //Validators.required

    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    line_note : ['',[]],
    ctn : ['',[]],
    print_in_claim : [true,[]],
    is_emergency_procedure : ['',[]],
    non_specific_desc : ['',[]],
    ndc : [null,[]], //Validators.maxLength(11)
    rx_unit_type:['',[]],
    rx_units : ['',[]],
    rx_no : ['',[]],
    rx_date : [null,[]],
    is_selected : ['',[]],
    is_self_pay: [(this.responsibleParty=='PA' && this.componentName== 'charge')?true:'',[]],
    dental_category_id: [null,[Validators.required]],
    surface: [null,[Validators.required]],
    tooth_number: [null,[Validators.required]],
    oral_cavity: [null,[Validators.required]],
    placement_status:[null,[]],
    placement_date: [this.getToday(),[]],
    prior_placement_date: [null,[]],
    prior_placement: [null,[]],
    dos : [this.getToday(),[Validators.required]],
    additional_tooth_number_n_surface: ['',[]],
    additional_tooth_number: [null,[]],
    additional_surface_number: [null,[]],
    treatment_start_date: [this.getToday(),[]],
    treatment_completion_date: [null,[]],
    additional_tooth_array: [[],[]],
    tooth_array: [[],[]],
    surface_array: [[],[]],
    additional_tooths: [[],[]],
    additional_surfaces: [[],[]],
    is_exclude_edi : [false,[]],
    order_index: [this.CPTControlsArr.length+1,[]],
    adjust_balance : [false,[]],
    family_planning : [false,[]],
    expected_fee : ['',[]],
    pos_code:['',[]],
    cpt_code_obj:['',[]],
    hipaa_referral_code : [null,[]]
  });

  if(this.IsViewOnly)
    ctr.disable();

  this.CPTControlsArr.push(ctr);
  this.setChargeAmountPristine(this.CPTControlsArr.controls.length-1);
  var arr : Array<any> = [];
  this.cptNdcList[this.CPTControlsArr.controls.length-1] = arr;
  
  var index = this.CPTControlsArr.length - 1;
  setTimeout(() => {
    this.CPTControlsArr.controls[index].get('cpt_code').setValue(cpt_code?cpt_code:null);
    this.CPTControlsArr.controls[index].get('procedure_name').setValue(procedure_name?procedure_name:null);
    this.CPTControlsArr.controls[index].get('is_selected').setValue(is_selected);
    this.CPTControlsArr.controls[index].get('tooth_array').setValue(this.ToothList);
    this.CPTControlsArr.controls[index].get('surface_array').setValue(this.SurfaceList);
    this.CPTControlsArr.controls[index].get('additional_tooths').setValue(this.AdditionalToothList);
    this.CPTControlsArr.controls[index].get('additional_surfaces').setValue(this.AdditionalSurfaceList);
  }, 10);
  if(is_toGetProcedureData)
     this.getProcedureDataByCode(cpt_code,index,false,short_desc);


  this.destoryToothsSubscription();
  this.setToothsSubscription();

  return index;
}

setCPTDOSDateForNewRow(dos_name){
  if(this.appointmentID){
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
  }else if(this.chargeID){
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

openFeeSchedulePopup(popupRef,index){
  this.current_tab = 'stndrd_fee_schedule';
  this.currentFeeScheduleIndex = index;
  // this.igonoredModifier = -1;
  
  if(this.cptChargeFeeScheduleList[index] && this.cptChargeFeeScheduleList[index].length!=0){ 
    this.currentFeeScheduleList = this.cptChargeFeeScheduleList[index];
    var modType = typeof this.currentFeeScheduleList[0].modifier;
    if(modType=="string"){
      this.currentFeeScheduleList[0].modifier =  this.currentFeeScheduleList[0].modifier.split(',');

    }
    console.log('FEES List:',this.currentFeeScheduleList);

  }
  else{
    // console.log('CPTArr:',this.CPTControlsArr.at(index).value);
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
      this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('charge_amount').setValue(chargeAmount);
      this.CPTControlsArr.at(this.currentFeeScheduleIndex).get('expected_fee').setValue(resp.data.expected_fee);
    }

    if( this.selectedFS[index]){

    }else{
      var arr : Array<any> = [];
      this.selectedFS[index] = arr;
      this.selectedFS[index][resp.data.id] = true;
    }
    }
  });
}

selectFeeSchedule(fs,current_tab){
    
  this.fsActiveModal.close({data : fs,current_tab : current_tab});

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
onInput(event){
  var value_ = event.srcElement["value"];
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

  compareWithFn = (item, selected) => {
    if(item.option_id==selected.option_id){
      return true;
    }
    return false;
    };

  compareOralCavityWithFn = (item, selected) => {
    if(item.option_id==selected.option_id){
      return true;
    }
    return false;
  };

  changeAdditionalTooth(event,index){

    if(event)
    {
      this.CPTControlsArr.controls[index].get('additional_surface_number').setValidators([Validators.required]);
      this.CPTControlsArr.controls[index].get('additional_surface_number').setErrors({required : true});
    }
    else
    {
      this.CPTControlsArr.controls[index].get('additional_surface_number').clearValidators();
    }

    this.CPTControlsArr.controls[index].get('additional_surface_number').updateValueAndValidity();
   
    this.ChargeProcedure.controls[index].get('additional_surface_number').setValue(null);
    this.filterSurfaces(index,true);
  }

  changePriorPlacement(event,index){

    if(event)
    {
      this.CPTControlsArr.controls[index].get('prior_placement_date').setValidators([Validators.required]);
      this.CPTControlsArr.controls[index].get('prior_placement_date').setErrors({required : true});
    }
    else
    {
      this.CPTControlsArr.controls[index].get('prior_placement_date').clearValidators();
    }

    this.CPTControlsArr.controls[index].get('prior_placement_date').updateValueAndValidity();
   

  }

  changeProsthesis(event,index){

    if(event=='R')
    {
      this.CPTControlsArr.controls[index].get('prior_placement').setValidators([Validators.required]);
      this.CPTControlsArr.controls[index].get('prior_placement').setErrors({required : true});
    }
    else
    {
      this.CPTControlsArr.controls[index].get('prior_placement').clearValidators();
    }

    this.CPTControlsArr.controls[index].get('prior_placement').updateValueAndValidity();
   
    if(event)
    {
      this.CPTControlsArr.controls[index].get('placement_date').setValidators([Validators.required]);
      this.CPTControlsArr.controls[index].get('placement_date').setErrors({required : true});
    }
    else
    {
      this.CPTControlsArr.controls[index].get('placement_date').clearValidators();
    }

    this.CPTControlsArr.controls[index].get('placement_date').updateValueAndValidity();


  }

  private get CPTControlsArr(): FormArray {
    return this.chargeForm.get('ChargeProcedure') as FormArray;
  };
  
  get form(){
    return this.chargeForm.controls;
  }

  removeCPTControl(index: number = 0) {
    this.CPTControlsArr.removeAt(index);
    this.CPTCodeSelected.emit({index:index,cpt_code:null,is_set_pos : true,isManualChange:true});
    this.reArrangeCPT();
 }

 fillCPTRow(index:number, code)
  {
    this.CPTControlsArr.at(index).get('cpt_code').setValue(code.CPT_CODE);
    this.CPTControlsArr.at(index).get('is_selected').setValue("1");
    this.CPTControlsArr.at(index).get('procedure_name').setValue({  id : code.CPT_CODE, name  : code.CPT_CODE + " - " + code.CPT_DESC_SHORT  });
    this.CPTControlsArr.at(index).get('charge_amount').setValue("0");
    this.getProcedureDataByCode(code.CPT_CODE,index,false,code.CPT_DESC_SHORT);
  }

  deleteChargeProcedure(popupRef,index){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
  
        if(this.componentName == "eSuperBill")
        {
          this.removeCPTControl(index);
          return;
        }
  
        var cptRow = this.CPTControlsArr.at(index).value
        if(cptRow){
          if(cptRow.id){
            var paramObj = {id : cptRow.id};
            // var paramObj = {params : {id : cptRow.id}}
            this.shareData.showHideLoader('show');
            this.billingService.removeChargeProcedure(paramObj).subscribe(res=>{
              var response = res['response'];
              if(response.code==0){
                this.toasterService.success(response.msg);
                this.removeCPTControl(index);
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
            this.removeCPTControl(index);
            this.getCptFeeScheduleList();
          }
        }else{
          this.removeCPTControl(index);
          this.getCptFeeScheduleList();
        }
      }
    });
    
  }

  createCPTFields(length){

    for(let i = 1;i<length;i++){
      this.CPTControlsArr.push(

        this.fb.group({
          id : ['',[]],
          charge_id: [this.chargeID,[]],
          billing_charge_id: [this.chargeID,[]],
          cpt_code : [null,[]],
          procedure_name : [{value : null,disabled : false},[Validators.required]],
          dos_start : [this.getToday(),[]],
          dos_end : [this.getToday(),[]],
          modifiers : ['',[]],
          charge_amount : ['',[Validators.required]],
          //total_charge : [{value : '',disabled : true},[]],
          diagnosis_pointer:['',[Validators.required]],
          unit : ['1',[Validators.required,Validators.pattern('\[1-9\]\[0-9\]*')]],
          unit_type : ['UN',[Validators.required]],
  
          ordering_provider_id : ['',[]],
          ordering_provider_name : [null,[]],
          line_note : ['',[]],
          ctn : ['',[]],
          print_in_claim : [true,[]],
          is_emergency_procedure : ['',[]],
          non_specific_desc : ['',[]],
          ndc : [null,[Validators.maxLength(11)]],
          rx_unit_type:['',[]],
          rx_units : ['',[]],
          rx_no : ['',[]],
          rx_date : [null,[]],
          is_selected : ['',[]],
          is_self_pay: ['',[]],
          dental_category_id: [null,[Validators.required]],
          surface: [null,[Validators.required]],
          tooth_number: [null,[Validators.required]],
          oral_cavity: [null,[Validators.required]],
          placement_status:[null,[]],
          placement_date: [this.getToday(),[]],
          prior_placement_date: [null,[]],
          prior_placement: [null,[]],
          dos : [this.getToday(),[Validators.required]],
          additional_tooth_number_n_surface: ['',[]],
          additional_tooth_number: [null,[]],
          additional_surface_number: [null,[]],
          treatment_start_date: [this.getToday(),[]],
          treatment_completion_date: [null,[]],
          additional_tooth_array: [[],[]],
          tooth_array: [this.ToothList,[]],
          surface_array: [this.SurfaceList,[]],
          additional_tooths: [this.AdditionalToothList,[]],
          additional_surfaces: [this.AdditionalSurfaceList,[]],
          is_exclude_edi : [false,[]],
          order_index: [this.CPTControlsArr.length+1,[]],
          adjust_balance : [false,[]],
          family_planning : [false,[]],
          expected_fee : ['',[]],
          pos_code:['',[]],
          cpt_code_obj:['',[]],
          hipaa_referral_code : [null,[]]
      })
      
      );

      if(this.IsViewOnly)
         this.CPTControlsArr.disable();

    }

  }

  getDentalCategoryUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getDentalCategoryList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.dentalCategoryList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getDentalToothUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getDentalToothList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.SrcToothList = [];
        response.data.forEach(tooth => {
          if(tooth.title.split('-').length>0)
             tooth.title = tooth.title.split('-')[0].replace(' ','');

          tooth['is_selected'] = false;
          this.SrcToothList.push(tooth);
        });

        this.ToothList = this.SrcToothList;
        this.AdditionalToothList = this.SrcToothList;
        var $this = this;
        setTimeout(function(){

          if($this.form.ChargeProcedure.controls){
            $this.form.ChargeProcedure.controls.forEach((element,index) => {
              element.get('tooth_array').setValue($this.ToothList);
              element.get('additional_tooths').setValue($this.AdditionalToothList);
            });
          }
        },1000);
       
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getPlacementStatusUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getPlacementStatusList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.PlacementStatusList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getDentalSurfaceCodesUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getDentalSurfaceCodesList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.SrcSurfaceList = response.data;
        this.AdditionalSurfaceList = this.SrcSurfaceList;
        this.SurfaceList=this.SrcSurfaceList;
        var $this = this;
        setTimeout(function(){
          if($this.form.ChargeProcedure.controls[0]){
            $this.form.ChargeProcedure.controls[0].get('surface_array').setValue($this.SurfaceList);
            $this.form.ChargeProcedure.controls[0].get('additional_surfaces').setValue($this.AdditionalSurfaceList);
          }
        },1000);
        
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getOralCavityDesignationUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getOralCavityDesignationList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.OralCavityDesignationList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getPriorPlacementUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getPriorPlacementList(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.PriorPlacementList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  toothChange(event,index){
    if(event)
    {
      this.AdditionalToothList = [];
      if(this.form.ChargeProcedure.controls[index].get('additional_tooth_number').value &&
        this.form.ChargeProcedure.controls[index].get('additional_tooth_number').value.option_id == event)
      {
        this.form.ChargeProcedure.controls[index].get('additional_tooth_number').setValue(null);
        this.form.ChargeProcedure.controls[index].get('additional_surface_number').setValue(null);
      }
      this.changeAdditionalTooth(null,index);
      this.ToothList.forEach(element => {
        if(event!=element.option_id)
          this.AdditionalToothList.push(element);
      });
    }
    else
       this.AdditionalToothList = this.ToothList;

    this.form.ChargeProcedure.controls[index].get('additional_tooths').setValue(this.AdditionalToothList);
    this.filterSurfaces(index);
  }

  filterSurfaces(index,isAdditional=false){

    var tooth_number = null;
    if(isAdditional)
       tooth_number = this.form.ChargeProcedure.controls[index].get('additional_tooth_number').value ? this.form.ChargeProcedure.controls[index].get('additional_tooth_number').value.option_id : null;
    else
       tooth_number = this.form.ChargeProcedure.controls[index].get('tooth_number').value ? this.form.ChargeProcedure.controls[index].get('tooth_number').value.option_id : null;

    if(tooth_number){
      var list = [];
      var  Tootmodel : ToothModel = new ToothModel();
      var tooth : Tooth  = Tootmodel.getMappingObject(tooth_number);
      if(isAdditional){
        this.SrcSurfaceList.forEach(element => {
          if(this.isHaveSurface(element,tooth))
              list.push(element);
        });
        this.AdditionalSurfaceList = list;
      }
      else{
        this.SrcSurfaceList.forEach(element => {
          if(this.isHaveSurface(element,tooth))
              list.push(element);
        });
        this.SurfaceList = list;
      }
    }
    else {
      if(isAdditional)
         this.AdditionalSurfaceList = this.SrcSurfaceList;
      else
         this.SurfaceList = this.SrcSurfaceList;
    }

    if(isAdditional){
      this.form.ChargeProcedure.controls[index].get('additional_surfaces').setValue(this.AdditionalSurfaceList);
    }
    else{
      this.form.ChargeProcedure.controls[index].get('surface_array').setValue(this.SurfaceList);
      this.form.ChargeProcedure.controls[index].get('surface').setValue(null);
    }
      
  }

  isHaveSurface(element,tooth){
    return (element.title.toLowerCase() == tooth.bottom_side.name.toLowerCase() || 
      element.title.toLowerCase() == tooth.top_side.name.toLowerCase() ||
      element.title.toLowerCase() == tooth.left_side.name.toLowerCase() ||
      element.title.toLowerCase() == tooth.right_side.name.toLowerCase() ||
      element.title.toLowerCase() == tooth.center_side.name.toLowerCase())
  }

  // additionalSurfaceChange(event,index){
  //   if(event && event.length>0)
  //   {
  //     this.AdditionalSurfaceList = [];
  //     this.form.ChargeProcedure.controls[index].get('additional_surface_number').setValue(null);
  //     this.SurfaceList.forEach(element => {
  //       if(event.filter(p=>p.id==element.id).length<=0)
  //         this.AdditionalSurfaceList.push(element);
  //     });
  //   }
  //   else
  //      this.AdditionalSurfaceList = this.SurfaceList;
  // }

  changeCategory(event,index)
  {
    if(event)
    {
      this.form.ChargeProcedure.controls[index].get('procedure_name').enable();
      this.form.ChargeProcedure.controls[index].get('procedure_name').setValue('');
    }
    else
    {
      this.form.ChargeProcedure.controls[index].get('cpt_code').setValue(null);
      this.form.ChargeProcedure.controls[index].get('procedure_name').setValue(null);
      this.form.ChargeProcedure.controls[index].get('procedure_name').disable();
    }
    
  }

  AddTooths(i)
  {
     var tooth = this.ChargeProcedure.controls[i].get('additional_tooth_number').value.option_id;
     var surface = this.ChargeProcedure.controls[i].get('additional_surface_number').value;
     var array = this.ChargeProcedure.controls[i].get('additional_tooth_number_n_surface').value;
     var tooth_surface = [];

     if(tooth && surface && surface.length>0){

      if(array){
        if(typeof array == 'string')
           tooth_surface = JSON.parse(array);
        else if(typeof array == 'object')
           tooth_surface = array;
      }

      if(tooth_surface && tooth_surface.length>0)
      {
            if(tooth_surface.filter(p=>p.tooth_number == tooth).length>0){
                tooth_surface.filter(p=>p.tooth_number == tooth)[0].surfaces = surface;
            }
            else{
                tooth_surface.push({ 
                  tooth_number: tooth,
                  surfaces: surface
                });
            }
      }
      else{
        tooth_surface.push({ 
          tooth_number: tooth,
          surfaces: surface
        })
      }

      this.ChargeProcedure.controls[i].get('additional_tooth_number_n_surface').setValue(JSON.stringify(tooth_surface));
      this.ChargeProcedure.controls[i].get('additional_tooth_array').setValue(
        JSON.parse(this.ChargeProcedure.controls[i].get('additional_tooth_number_n_surface').value)
      )
      

      this.ChargeProcedure.controls[i].get('additional_tooth_number').setValue(null);
      this.ChargeProcedure.controls[i].get('additional_surface_number').setValue(null);
      this.changeAdditionalTooth(null,i);
      this.AdditionalToothList = this.AdditionalToothList.filter(p=>p.option_id!=tooth);

    }

  }

  removeAdditionalTooth(tooth,i){

    var array = this.ChargeProcedure.controls[i].get('additional_tooth_array').value;
    array = array.filter(p=>p.tooth_number != tooth.tooth_number);

    this.ChargeProcedure.controls[i].get('additional_tooth_number_n_surface').setValue(JSON.stringify(array));
    this.ChargeProcedure.controls[i].get('additional_tooth_array').setValue(array);
    var tth = this.ChargeProcedure.controls[i].get('tooth_number').value ? this.ChargeProcedure.controls[i].get('tooth_number').value.option_id : null;
    this.toothChange(tth,i);
  }

  setMissingToothSubscription(){

    var $this = this;
    $this.missingToothSubscription = $this.form.missing_tooths.valueChanges.subscribe(selected_tooths=>{

      if(selected_tooths && selected_tooths.length > 0){
        
        $this.CPTControlsArr.controls.forEach(element => {

          if(element.get('tooth_array').value && element.get('tooth_array').value.length>0){

            var temp_array=[];
            element.get('tooth_array').value.forEach(item => {
            
              if(selected_tooths.filter(p=>p.option_id == item.option_id).length>0)
                  item['is_selected'] = true;
              else
                  item['is_selected'] = false;

                  temp_array.push(item);
            });

            element.get('tooth_array').setValue(temp_array, { emitEvent: false })

          }

          if(element.get('additional_tooths').value && element.get('additional_tooths').value.length>0){

            var temp_array=[];
            element.get('additional_tooths').value.forEach(item => {
            
              if(selected_tooths.filter(p=>p.option_id == item.option_id).length>0)
                  item['is_selected'] = true;
              else
                  item['is_selected'] = false;

                  temp_array.push(item);
            });

            element.get('additional_tooths').setValue(temp_array, { emitEvent: false })

          }

        });

      }
      else{

        $this.CPTControlsArr.controls.forEach(element => {
        
          if(element.get('tooth_array').value && element.get('tooth_array').value.length>0){

            var temp_array=[];
            element.get('tooth_array').value.forEach(item => {
                item['is_selected'] = false;
                temp_array.push(item);
            });

            element.get('tooth_array').setValue(temp_array, { emitEvent: false })

          }

          if(element.get('additional_tooths').value && element.get('additional_tooths').value.length>0){

            var temp_array=[];
            element.get('additional_tooths').value.forEach(item => {
                item['is_selected'] = false;
                temp_array.push(item);
            });

            element.get('additional_tooths').setValue(temp_array, { emitEvent: false })

          }

        });

      }

    });
  }


  setToothsSubscription() {

    this.CPTControlsArr.controls.forEach((element, index) => {
      if(this.toothsSubscription.filter(p=>p.i == index).length==0){

        this.toothsSubscription.push({ i:index, subscription: { 
          tooth_subscription: element.get("tooth_number").valueChanges.subscribe(tooth => {
              if(tooth && tooth.length>0){
                var value = null;
                this.ToothList.filter(p=>p.option_id == tooth).forEach(element => {
                  if(!element['is_selected'])
                    value = element;
                });

                // If a tooth is selected as aditional then show a message.
                var aditional_tooths = this.form.ChargeProcedure.controls[index].get('additional_tooth_array').value;
                if(aditional_tooths.filter(p=>p.tooth_number == tooth).length>0){
                  value = null;
                  this.toasterService.info('Tooth is already selected as Additional Tooth.');
                }

                this.form.ChargeProcedure.controls[index].get('tooth_number').setValue(value, { emitEvent: false });
              }
              if(value) // if there is some value selected then change.
                this.toothChange(tooth,index);

              }),
          additional_tooth_subscription:
              element.get("additional_tooth_number").valueChanges.subscribe(tooth => {

                if(tooth && tooth.length>0){
                  var value = null;
                  this.AdditionalToothList.filter(p=>p.option_id == tooth).forEach(element => {
                    if(!element['is_selected'])
                      value = element;
                  });
                  
                  this.form.ChargeProcedure.controls[index].get('additional_tooth_number').setValue(value, { emitEvent: false });
                }
                if(value) // if there is some value selected then change.
                  this.changeAdditionalTooth(tooth,index);

              })
        }
        });

      }
    });

  }

  //#endregion " Helping Methods "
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
        let isIdExistInClaim=false
        if(this.CPTControlsArr.at(i).get('id').value){
          isIdExistInClaim=this.checkProcedureClaimExist(this.CPTControlsArr.at(i).get('id').value);
        }
        if((this.CPTControlsArr.at(i).get('id').value=="" || isManualChange) && is_override && isFromFSPopup && !isIdExistInClaim){
          this.CPTControlsArr.at(i).get('charge_amount').setValue(tierChargeObj.charge);
        }
        if(tier_fee_schedules_charges.length > 0) {
          this.cptChargeTierFeeScheduleList[i] = tier_fee_schedules_charges
        }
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
        const cpt_code = control.get('cpt_code').value?control.get('cpt_code').value:(cptCode?cptCode:'');
        if (this.shareData.checkCodeInLabCodes(cpt_code)) {
            control.get('is_exclude_edi').setValue(true);
            if (this.responsibleParty != 'PA') {
                control.get('charge_amount').setValue('0');
            }
            control.get('print_in_claim').setValue(false);
        }
      });
    }
  }
  checkProcedureClaimExist(id){
    let isIdExistInClaims=false;
    for (const claim of this.billing_claims) {
        if (claim['billing_charge_procedure_ids'].indexOf(id) > -1) {
          isIdExistInClaims=true;
            break;
        }
    }
    return isIdExistInClaims;
  }
  onDxPointerChange(selectedItems: any[], cpt: FormGroup) {
    if (selectedItems.length > 4) {
      const trimmedSelection = selectedItems.slice(0, 4);
      cpt.get('diagnosis_pointer').setValue(trimmedSelection);
      this.toasterService.error('You can only select up to 4 diagnosis pointers.');
    }
  }
}
