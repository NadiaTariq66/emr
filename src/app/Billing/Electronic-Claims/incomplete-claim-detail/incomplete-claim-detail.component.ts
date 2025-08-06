import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShareDataService, api_params } from 'src/app/shared/services';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-incomplete-claim-detail',
  templateUrl: './incomplete-claim-detail.component.html',
  styleUrls: ['./incomplete-claim-detail.component.css']
})

export class IncompleteClaimDetailComponent implements OnInit,OnDestroy {




  @Input('component') component = "";
  @Input('id') id = "";
  @Input('modelRef') modelRef:any;
  @Input('isDentalCharge') isDentalCharge = false;
  @Input('appointment_type_id') appointment_type_id = '';
  @Output() reload = new EventEmitter<any>();
  @Output() displayErrorBtnOnPopupEvt = new EventEmitter<any>();

  isInstitutionalCharge:boolean = false;
  size:string ='lg';
  ClaimList = [];
  InputFields :any = [];
  Charge: any;
  error_id="";
  batch_999_id = "";
  moduleName="";
  component_fields="";
  entity_name="";
  Title="";
  patient = {
    pid : '',
    name : '',
    rendering_id :'',
    rendering_name :'',
    MRN : ''
  }
  popupSettings:any = {
    view:'popup'
  };
  

  MappingEntities = {
    Patient:'Patient',
    Provider:'Provider',
    Subscriber:'Subscriber',
    Payer:'Payer',
    Location:'Location',
    PayToProvider:'PayToProvider',
    Claim:'Claim',
    ProfessionalService:'ProfessionalService',
    Demographic:'Demographic',
    BillingProvider:'BillingProvider',
    ReferringProvider:'ReferringProvider',
    CLIA:'CLIA',
    ExcludedProcedures:'ExcludedProcedures',
    SelfPayProcedures:'SelfPayProcedures',
    RenderingProvider:'RenderingProvider',
    Insurance:'Insurance',
    DentalService:'DentalService',
    ToothInformation:'ToothInformation',
    PriorPlacement:'PriorPlacement',
    EdiSubmitInsurance : 'EdiSubmitInsurance',
    DiagnosisCode : 'DiagnosisCode',
    ConditionCode : 'ConditionCode',
    AdmissionDate: 'AdmissionDate',
    ProviderGroup : 'ProviderGroup'
  }

  FieldsAndControlsMapping = {
    ReferringProvider:'referring_provider_name',
    RenderingProvider:'rendering_provider_name',
    BillingProvider:'billing_provider_name',
    SupervisingProvider:'supervising_provider_name',
    Insurance:'insurance_name',
    Location:'location_id',
    Patient:'patient_name',
    PayToProvider:'payto_provider',
    CLIA:'clia_no',
    DOB:{
      Subscriber:'subscriber_DOB',
    },
    GENDER:{
      Subscriber:'subscriber_gender',
    },
    subscriber_relationship:{
      Subscriber:'subscriber_relationship',
    },
    NM103:{
      Patient : 'lname',
      Provider : 'lname',
      Subscriber : 'subscriber_lname',
      Payer : 'payer_name',
      Location : 'name',
      PayToProvider:'lname',
      BillingProvider:'billing_provider_name',
      ReferringProvider:'referring_provider_name',
      RenderingProvider:'rendering_provider_name',
      Insurance:'insurance_name',
      EdiSubmitInsurance : 'submit_insurance_name',
      ProviderGroup:'lname',
    },
    NM104:{
      Patient : 'fname',
      Provider : 'fname',
      Subscriber : 'subscriber_fname',
      Payer : 'payer_name',
      Location : 'name',
      PayToProvider:'fname',
      ProviderGroup:'fname',
    },
    NM105:{
      Patient : 'mname',
      Provider : '',
      Subscriber : 'subscriber_mname',
      PayToProvider:'mname',
      ProviderGroup:'mname',
    },
    NM106:{
      Patient : 'title',
      Provider : 'title',
      Subscriber : 'subscriber_title',
      PayToProvider:'title',
      ProviderGroup:'title',
    },
    NM109:{
      Provider : 'npi',
      Subscriber : 'subscriber_policy_number',
      Payer : 'payer_id',
      Location : 'npi',
      PayToProvider:'npi',
      EdiSubmitInsurance : 'payer_id',
      ProviderGroup:'npi',
    },
    CPID:{
      EdiSubmitInsurance : 'CPID'
    },
    InstitutionalCPID:{
      EdiSubmitInsurance : 'institutional_cpid'
    },
    N301:{
      Patient : 'street',
      Provider : 'street',
      Subscriber : 'subscriber_street',
      Payer : 'line1',
      Location : 'address1',
      PayToProvider:'street',
      ProviderGroup : 'address1'
    },
    N302:{
      Patient : 'street2',
      Provider : 'streetb',
      Subscriber : 'subscriber_street2',
      Payer : 'line2',
      Location : 'address2',
      PayToProvider:'streetb',
      ProviderGroup : 'address2'
    },
    N401:{
      Patient : 'city',
      Provider : 'city',
      Subscriber : 'subscriber_city',
      Payer : 'city',
      Location : 'city',
      PayToProvider:'city',
      ProviderGroup:'city',
    },
    N402:{
      Patient : 'state',
      Provider : 'state',
      Subscriber : 'subscriber_state',
      Payer : 'state',
      Location : 'state',
      PayToProvider:'state',
      ProviderGroup:'state',
    },
    N403:{
      Patient : 'postal_code',
      Provider : 'zip',
      Subscriber : 'subscriber_postal_code',
      Payer : 'zip',
      Location : 'zip',
      PayToProvider:'zip',
      ProviderGroup:'zip',
    },
    submit_insurance_id:{
      Payer : 'submit_insurance_name',
    },
    cob_claims:{
      Payer : 'cob_claims',
    },
    is_electronic_claim:{
      Payer : 'is_electronic_claim',
    },
    DMG02:{
      Demographic : 'DOB',
    },
    DMG03:{
      Demographic : 'sex',
    },
    PRV:{
      Provider : 'specialty_id',
    },
    PRV03 : {
      RenderingProvider : 'rendering_provider_specialty_id',
      PayToProvider : 'specialty_id',
      BillingProvider : 'billing_provider_specialty_id',
      ProviderGroup : 'specialty_id',
    },
    BillingProviderIndividual:{
      BillingProvider:'is_billing_provider_individual',
    },
    PayToProviderIndividual:{
      PayToProvider:'is_pay_to_provider_individual',
    },
    CLM02:{
      Claim : 'totalChargeAmount',
    },
    CLM05_1:{
      Claim : 'place_of_service_id',
    },
    CLM05_3:{
      Claim : 'claim_type',
    },
    prior_approval_no : {
      Claim : "prior_approval_no"
    },
    REF02:{
      Claim : 'original_reference_no',
      Provider : 'ssn',
      PayToProvider:'tax_id',
      CLIA:'clia_no',
      ProviderGroup:'tax_id',
    },
    SV101_2:{
      ProfessionalService:'procedure_name'
    },
    SV101_3:{
      ProfessionalService:'modifiers'
    },
    SV101_4:{
      ProfessionalService:'modifiers'
    },
    SV101_5:{
      ProfessionalService:'modifiers'
    },
    SV101_6:{
      ProfessionalService:'modifiers'
    },
    SV102:{
      ProfessionalService:'charge_amount'
    },
    SV103:{
      ProfessionalService:'unit_type'
    },
    SV104:{
      ProfessionalService:'unit'
    },
    SV107_1:{
      ProfessionalService:'diagnosis_pointer'
    },
    SV107_2:{
      ProfessionalService:'diagnosis_pointer'
    },
    SV107_3:{
      ProfessionalService:'diagnosis_pointer'
    },
    SV107_4:{
      ProfessionalService:'diagnosis_pointer'
    },
    LIN03:{
      ProfessionalService:'ndc'
    },
    DN101:{
      Claim : 'orthodontics_treatment_total_months',
    },
    DN102:{
      Claim : 'orthodontics_treatment_remaining_months',
    },
    SV301_02:{
      DentalService : 'procedure_name',
    },
    SV301_03:{
      DentalService:'modifiers'
    },
    SV301_04:{
      DentalService:'modifiers'
    },
    SV301_05:{
      DentalService:'modifiers'
    },
    SV301_06:{
      DentalService:'modifiers'
    },
    SV302:{
      DentalService:'charge_amount'
    },
    SV304_01:{
      DentalService:'oral_cavity'
    },
    SV304_02:{
      DentalService:'oral_cavity'
    },
    SV304_03:{
      DentalService:'oral_cavity'
    },
    SV304_04:{
      DentalService:'oral_cavity'
    },
    SV304_05:{
      DentalService:'oral_cavity'
    },
    SV311_01:{
      DentalService:'diagnosis_pointer'
    },
    SV311_02:{
      DentalService:'diagnosis_pointer'
    },
    SV311_03:{
      DentalService:'diagnosis_pointer'
    },
    SV311_04:{
      DentalService:'diagnosis_pointer'
    },
    SV305:{
      DentalService:'placement_status'
    },
    SV306:{
      DentalService:'unit'
    },
    TOO02:{
      ToothInformation:'tooth_number'
    },
    TOO03_01:{
      ToothInformation:'surface'
    },
    TOO03_02:{
      ToothInformation:'surface'
    },
    TOO03_03:{
      ToothInformation:'surface'
    },
    TOO03_04:{
      ToothInformation:'surface'
    },
    TOO03_05:{
      ToothInformation:'surface'
    },
    DTP01:{
      PriorPlacement:'prior_placement'
    },
    DTP03:{
      PriorPlacement:'prior_placement_date',
      AdmissionDate:'admission_date'
    },
    NTE02:{
      Claim:'notes'
    },
    
    custom_field_01 : {
      Payer : {control_name : 'participating_provider_names',control_id : 'participating_provider_ids',apply_validation_on : 'control_name',use_value_for_validation : 'control_id'},
      DiagnosisCode : 'diagnosis',
      Subscriber:'insurance_name',
      ConditionCode : 'condition_code',
      ProfessionalService:'hipaa_referral_code'
    }
    
    
  }
  templeteInputs = {
     IsCharge:false,
     IsInsurance:false,
     IsPlan:false,
     IsAddress:false,
     IsProvider:false,
     IsPayToProvider:false,
     IsReferringProvider:false,
     IsPatient:false,
     IsLocation:false,
     IsEdiSubmitInsurance:false,
     IsPatientPayment:false,
  };
  billing_charge_id : string = '';
  constructor(
    public router : Router,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
  ) { }

  ngOnInit() {
  
    if(this.component=='incomplete-claims'){
      this.isInstitutionalCharge = this.appointment_type_id == '4' ? true : false;
      let parmaObj = {params : {id : this.id}};
      this.searchBillingCharge(parmaObj);
    }else if(this.component=='rejected-claims'){
      this.isInstitutionalCharge = this.appointment_type_id == '4' ? true : false;
      let parmaObj = {params :{
          id : this.id,
          send_status : '1,3,4',
          billing_claim_status : '7,8,9,26',
          rejected_claims : true
        }};
      this.getBillingClaim(parmaObj);
      this.getInvalidElementError(this.id);

    }

  }

  getBillingClaim(paramObj){
    this.shareData.showHideLoader('show');
      this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
        
        this.billing_charge_id = '';
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.Charge = response.data;
            this.billing_charge_id = response.data['billing_charge_id'];
            let scrub_errors = response.data.invalid_element_errors ? JSON.parse(response.data.invalid_element_errors): null;
            if(scrub_errors){
              this.error_id = response.data['id'];
              if(response.data && response.data['Billing999Acknowledgement'].length>0){
                this.batch_999_id = response.data['Billing999Acknowledgement'][0]['id'];
              }else{
                this.batch_999_id = "-1"; //In case No Ack recieved then -1 id  will  be used
              }
              this.buildClaimList(scrub_errors);
            }else{
              this.error_id = "";
              this.batch_999_id = "";
            }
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
  searchBillingCharge(paramObj)
  {
    this.shareData.showHideLoader('show');
      this.billingService.getChargeListing(paramObj).subscribe(res=>{
        var response = res['response'];
        this.billing_charge_id = '';
        if(response.code==0){
          if(response.data){
            this.Charge = response.data;
            this.billing_charge_id = response.data['id'];
            this.error_id = response.data.scrub_errors ? response.data.scrub_errors.id : "";
            let scrub_errors = this.error_id && response.data.scrub_errors.errors ? JSON.parse(response.data.scrub_errors.errors): null;
            if(scrub_errors)
            {
              this.buildClaimList(scrub_errors);
            }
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

  buildClaimList(scrub_errors)
  {
    this.ClaimList = [];
    Object.keys(scrub_errors).forEach((val,key) => {
      if(val!='errors')
      {
        var res = this.getResponse(scrub_errors[val]);
        if(res)
         this.ClaimList.push({module: this.replaceAll(val,'_',' '),response: res});
      }
    });
  }

  ngOnDestroy(){
    this.refreshClaimList();
  }


  getResponse(obj,array=[]){
      if(typeof  obj === 'string')
         array.push({field:'', message:obj, validation:'',id:'',component:'',component_fields:''});
      else if(Array.isArray(obj))
      {
        let searchObject = obj.find(item => item.hasOwnProperty('components'));
        obj.forEach(item => {
          item = {...item,...searchObject};
          this.getResponse(item,array);
        });
      }
      else {
        Object.keys(obj).forEach((val,key) => {
          
          if(val!="components" && val!="is_invalid")
          {
            array.push({ 
                field: (obj.components && obj.components.fields[val] && obj.components.fields[val].field )?  obj.components.fields[val].field : val, 
                message:obj[val] ? this.getvalue(obj[val],'message') : '',
                validation:obj[val] ? this.getValidationObject(obj[val],'validation') : '',
                id:obj[val] ? this.getvalue(obj[val],'id') : '',
                component: this.getComponent(val,obj),
                component_fields: Object.keys(obj).filter(function(x){ if(x!="components" && x!="is_invalid") return x }).join(',')
            });
          }
          
        });
    }

    return array;
  }

  getComponent(field,obj)
  {
    
      var component = {
        component_name:'',
        id:'',
        data:null,
      };
      Object.keys(obj).forEach((val,key) => {
        if(val == "components")
        {
          component.component_name =  obj[val]['fields'] ?  
            (obj[val]['fields'][field] && obj[val]['fields'][field]['name'] ? obj[val]['fields'][field]['name']: obj[val]['fields']['Parent']['name'] )
            : (obj[val]['Parent'] ? obj[val]['Parent']['name'] : '' ) ;
          component.id =  obj[val]['fields'] ? 
            (obj[val]['fields'][field] && obj[val]['fields'][field]['id'] ? obj[val]['fields'][field]['id']: obj[val]['fields']['Parent']['id'] ) 
            : (obj[val]['Parent'] ? obj[val]['Parent']['id'] : '' ) ;
          component.data =  obj[val]['fields'] ? 
            (obj[val]['fields'][field] && obj[val]['fields'][field]['data'] ? obj[val]['fields'][field]['data']: obj[val]['fields']['Parent']?obj[val]['fields']['Parent']['data']?obj[val]['fields']['Parent']['data'] : '' : '' ) 
            : (obj[val]['Parent'] ? obj[val]['Parent']['data'] : '' ) ;
        }
      });

      return component;
  }

  getValidationObject(obj,key)
  {
    
    var res = {
        isRequired:false,
        minlength:0,
        maxlength:0,
        checkValidity:false,
        checkRadio:null,
        min:null,
        max:null,
        is_hospice:false,
    };
    if(obj['isRequired'])
       res = { isRequired: obj['isRequired'][key], minlength:0, maxlength:0,checkValidity:false, checkRadio:null,min:null,max:null,is_hospice:false };
    else if(obj['minlength'])
       res = { minlength: obj['minlength'][key], isRequired:false, maxlength:0,checkValidity:false, checkRadio:null,min:null,max:null,is_hospice:false  };
    else if(obj['maxlength'])
       res = { maxlength: obj['maxlength'][key], minlength:0, isRequired:false,checkValidity:false, checkRadio:null,min:null,max:null,is_hospice:false  };
    else if(obj['checkValidity']){
      var is_hospice = obj['checkValidity']['is_hospice']==true? true :false;
      res = { checkValidity: obj['checkValidity'][key], minlength:0, isRequired:false, maxlength:0, checkRadio:null,min:null,max:null,is_hospice:is_hospice  };
      Object.keys(obj['checkValidity']).forEach(val=>{
        res[val] = obj['checkValidity'][val]
      });
      
    }
    else if(obj['checkRadio'])
       res = { checkRadio: obj['checkRadio'][key],checkValidity:false, minlength:0, isRequired:false, maxlength:0,min:null,max:null,is_hospice:false  };
    else if(obj['min'])
       res = { min: obj['min'][key], max:null, maxlength:0, minlength:0, isRequired:false,checkValidity:false, checkRadio:null,is_hospice:false  };
    else if(obj['max'])
       res = { max: obj['max'][key], min:null, maxlength:0, minlength:0,isRequired:false,checkValidity:false, checkRadio:null,is_hospice:false  };

    return res;
  }
  getvalue(obj,key)
  {
    
    var res="";
    if(obj['isRequired'])
      res = obj['isRequired'][key];
    else if(obj['minlength'])
      res = obj['minlength'][key];
    else if(obj['maxlength'])
      res = obj['maxlength'][key];
    else if(obj['checkValidity'])
      res = obj['checkValidity'][key];
    else if(obj['checkRadio'])
      res = obj['checkRadio'][key];
    else if(obj['min'])
      res = obj['min'][key];
    else if(obj['max'])
      res = obj['max'][key];
    else if(obj['is_hospice'])
      res = obj['is_hospice'][key];
    else if(obj['billing_provider_specialty_taxonomy_code'])
      res = obj['billing_provider_specialty_taxonomy_code'][key];
    else if(obj['place_of_service_id'])
      res = obj['place_of_service_id'][key];
    else
      res = obj  //Those errors whose popup will not be opened.
    return res;
  }

  replaceAll(str, find, replace) {
    return str.replace(new RegExp(find, 'g'), replace);
  }

  openModule(name, res, popupRef)
  {
    this.moduleName = name.toLowerCase();
    this.entity_name = name;
    this.component_fields = res.component_fields;

    if(this.PrepareObjects(res))
    {
      if(this.size == 'sm')
        this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false  });
      else 
        this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });

      this.popupSettings.modal = this.popupSettings.modalAdd;
    }
    
  }

  getField(res,EntityName,is_procedure=false,is_diagnosis=false)
  {
    var field = this.replaceAll(res.field,'-','_');
     return {
       control_name: this.FieldsAndControlsMapping[field]? (this.FieldsAndControlsMapping[field][EntityName]['control_name']?this.FieldsAndControlsMapping[field][EntityName]['control_name'] : this.FieldsAndControlsMapping[field][EntityName]):'',
       validation: res.validation,
       id: res.id,
       is_procedure:is_procedure,
       field_name:field,
       message:res.message,
       control_id: this.FieldsAndControlsMapping[field]? (this.FieldsAndControlsMapping[field][EntityName]['control_id']?this.FieldsAndControlsMapping[field][EntityName]['control_id'] : this.FieldsAndControlsMapping[field][EntityName]):'',
       apply_validation_on: this.FieldsAndControlsMapping[field]? (this.FieldsAndControlsMapping[field][EntityName]['apply_validation_on']?this.FieldsAndControlsMapping[field][EntityName]['apply_validation_on'] : ''):'',
       use_value_for_validation: this.FieldsAndControlsMapping[field]? (this.FieldsAndControlsMapping[field][EntityName]['use_value_for_validation']?this.FieldsAndControlsMapping[field][EntityName]['use_value_for_validation'] : ''):'',
       is_diagnosis : is_diagnosis
     }
  }

  getPatient(res)
  {
    this.popupSettings.patient = res.component.id;
    if(this.popupSettings.patient)
    {
      this.InputFields.push(this.getField(res,this.MappingEntities.Patient));
      this.templeteInputs.IsPatient=true;
      this.Title="Patient";
    }
    else 
    {
      this.InputFields.push(this.FieldsAndControlsMapping.Patient);
      this.templeteInputs.IsCharge=true;
      this.Title="Edit Charge";
    }
       
    return true;
  }

  getInsurance(res)
  {
    this.templeteInputs.IsInsurance=true;
    this.popupSettings['id'] = res.component['id'] ? res.component['id'] :null;
    this.Title="Insurance";
    var field = this.getField(res,this.MappingEntities.Subscriber);
    if(res.component['data'] && res.component['data']['self_relationship']  && field.control_name == 'subscriber_policy_number')
       field.control_name = 'policy_number';

    this.InputFields.push(field);

    return true; 
  }
  getPlan(res)
  {
    this.popupSettings.plan = res.component.id;
    if(this.popupSettings.plan)
    {
      this.InputFields.push(this.getField(res,this.MappingEntities.Payer));
      this.templeteInputs.IsPlan=true;
      this.Title="Plan";
    }
    else
    {
      this.InputFields.push(this.FieldsAndControlsMapping.Insurance);
      this.templeteInputs.IsCharge=true;
      this.Title="Edit Charge";
    }

    return true; 
  }
  
  PrepareObjects(res)
  {
    var IsAny=false;
    this.size  ='lg'
    this.resetTemplateInputs();

    this.patient = {
      pid : this.Charge.Patient.id,
      name : this.Charge.Patient.name,
      rendering_id : this.Charge.rendering_provider_id,
      rendering_name : this.Charge.rendering_provider,
      MRN : this.Charge.Patient.mrn,
    };
    
    switch (this.moduleName) {
      case 'subscriber':
        {
          this.popupSettings.user = res.component.id;
          if(res.component.component_name == 'Plan')
          {
            this.getPlan(res);
          }
          else if(res.component.component_name == 'Patient')
          {
            this.getPatient(res);
          }
          else if(res.component.component_name == 'Insurance')
          {
            this.getInsurance(res);
          }else if(res.component.component_name == 'Charge'){ 
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
            this.InputFields.push(this.getField(res,this.MappingEntities.Subscriber,false,true));
            IsAny=true;
          }

          IsAny=true;
        }  
        break;
      case 'insurance':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.Insurance));
          //this.InputFields.push(this.FieldsAndControlsMapping.Insurance);
          IsAny=true;
        }
       break;
       case 'claim':
        {
          
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.Claim));
          // In case of Institutional Claim need to change field names
          if(this.Charge.appointment_type_id==4){
            this.chargeFieldsForInstitutional();
          }
          this.isMicInfo();
          //this.InputFields.push(this.FieldsAndControlsMapping.Insurance);
          IsAny=true;
        }
       break;
       case 'professional service': case 'billing charge procedure':
          {
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
            this.InputFields.push(this.getField(res,this.MappingEntities.ProfessionalService,true));
            IsAny=true;
          }
         break;
      case 'dental service':
          {
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
            this.InputFields.push(this.getField(res,this.MappingEntities.DentalService,true));
            IsAny=true;
          }
         break;
      case 'orthodontic treatment': case 'claim note':
          {
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
            this.InputFields.push(this.getField(res,this.MappingEntities.Claim,false));
            IsAny=true;
          }
      break;
      case 'prior placement':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.PriorPlacement,true));
          IsAny=true;
        }
      break;
      case 'tooth information':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.ToothInformation,true));
          IsAny=true;
        }
      break;
      case 'assitant surgeon':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.RenderingProvider,false));
          IsAny=true;
        }
      break;
      case 'payer': case 'plan accept electronic' :case 'cob  claims' :case 'plan edi submit':
          { 
            if(res.component.component_name == 'Plan')
            {
              this.getPlan(res);
            }
            else if(res.component.component_name == 'PlanAddress')
            {
              this.size = 'sm';
              this.popupSettings.address = res.component.id;
              if(this.popupSettings.address)
              {
                this.InputFields.push(this.getField(res,this.MappingEntities.Payer));
                this.templeteInputs.IsAddress=true;
                this.Title="Edit Plan Address";
              }
            }else if(res.component.component_name=='EdiSubmitInsurance'){
              this.popupSettings['id'] = res.component.id?res.component.id : '';
              this.templeteInputs.IsEdiSubmitInsurance=true;
              this.Title="Edit Edi Submit Insurance";
              this.InputFields.push(this.getField(res,this.MappingEntities.EdiSubmitInsurance));
            }

            IsAny=true;

          }
       break;
      case 'patient':
        { 
          IsAny = this.getPatient(res);
        }
       break;
       case 'demographic':
        { 
          this.popupSettings.patient = res.component.id;
          if(this.popupSettings.patient)
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Demographic));
            this.templeteInputs.IsPatient=true;
            this.Title="Demographics";
          }
          IsAny = true;
        }
       break;
      case 'service facility':
        { 
          this.popupSettings.location = res.component.id;
          if(this.popupSettings.location)
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Location));
            this.templeteInputs.IsLocation=true;
            this.Title="Location";
          }
          else 
          {
            this.InputFields.push(this.FieldsAndControlsMapping.Location);
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
          }

          IsAny=true;
        }
       break;
      case 'payto provider':
        {
          this.popupSettings.user = res.component.id;
          if(res.component.component_name == 'ProviderGroup')
          {
            this.popupSettings['type'] = 'payto'; 
            if(this.popupSettings.user)
            {
              this.InputFields.push(this.getField(res,this.MappingEntities.ProviderGroup));
              this.templeteInputs.IsPayToProvider=true;
              this.Title="Pay to Providers Group";
            }
            else 
            {
              this.InputFields.push(this.FieldsAndControlsMapping.PayToProvider);
              this.templeteInputs.IsCharge=true;
              this.isMicInfo();
              this.Title="Edit Charge";
            }
          }
          else if(res.component.component_name == 'Provider' && this.popupSettings.user)
          {
              this.InputFields.push(this.getField(res,this.MappingEntities.Provider));
              this.templeteInputs.IsProvider=true;
              this.Title="Provider";
          }
          else if(res.component.component_name == 'Charge' && this.popupSettings.user)
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.PayToProvider));
            this.templeteInputs.IsCharge=true;
            this.isMicInfo();
            this.Title="Edit Charge";
          }
          IsAny=true;
        }
        break;
      case 'billing provider':
        { 
          this.popupSettings['type'] = 'billing'; 
          this.popupSettings.user = res.component ?  res.component.id : null;
          if(this.popupSettings.user && res.component.component_name == 'ProviderGroup')
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.ProviderGroup));
            this.templeteInputs.IsPayToProvider=true;
            this.Title="Billing Provider Group";
          }
          else if(this.popupSettings.user && res.component.component_name != "Charge")
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Provider));
            this.templeteInputs.IsProvider=true;
            this.Title="Provider";
          }
          else 
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.BillingProvider));
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
          }

          IsAny=true;
        }
       break;
      case 'rendering provider':
        { 
          this.popupSettings['type'] = 'rendering'; 
          this.popupSettings.user = res.component ?  res.component.id : null;
          if(this.popupSettings.user && res.component.component_name != "Charge")
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Provider));
            this.templeteInputs.IsProvider=true;
            this.Title="Provider";
          }
          else 
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.RenderingProvider));
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
          }

          IsAny=true;
        }
       break;
      case 'supervising provider':
        { 
          this.popupSettings['type'] = 'supervising'; 
          this.popupSettings.user = res.component.id;
          if(this.popupSettings.user)
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Provider));
            this.templeteInputs.IsProvider=true;
            this.Title="Provider";
          }
          else 
          {
            this.InputFields.push(this.FieldsAndControlsMapping.SupervisingProvider);
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
          }

          IsAny=true;
        }
       break;
      case 'referring provider':
        {
          this.popupSettings['type'] = 'referring'; 
          this.popupSettings.user = res.component ?  res.component.id : null;
          if(this.popupSettings.user && res.component.component_name != "Charge")
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.Provider));
            this.templeteInputs.IsReferringProvider=true;
            this.Title="Provider";
          }
          else 
          {
            this.InputFields.push(this.getField(res,this.MappingEntities.ReferringProvider));
            this.templeteInputs.IsCharge=true;
            this.Title="Edit Charge";
          }

          IsAny=true;
        }
       break;
      case 'clia':
        { 
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.CLIA));
          IsAny=true;
        }
       break;
      case 'excluded procedures':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          var field = this.getField(res,this.MappingEntities.ExcludedProcedures,true);
          field['control_name']= 'is_exclude_edi';
          this.InputFields.push(field);
          IsAny=true;
        }
        break;
      case 'self pay procedures':
        {
          this.templeteInputs.IsCharge=true;
          this.Title="Edit Charge";
          var field = this.getField(res,this.MappingEntities.SelfPayProcedures,true);
          field['control_name']= 'is_self_pay';
          this.InputFields.push(field);
          IsAny=true;
        }
        break;
      case 'payments':
          {
            this.templeteInputs.IsPatientPayment=true;
            this.Title="Add Patient Payment";
            this.InputFields = {
              chargeId: this.billing_charge_id,
              parentComponent: 'self',
              is_full_screen_popup: true
            };
            IsAny=true;
          }
         break;
      case 'diagnosis code':
      { 
        this.templeteInputs.IsCharge=true;
        this.Title="Edit Charge";
        this.InputFields.push(this.getField(res,this.MappingEntities.DiagnosisCode,false,true));
        IsAny=true;
      }
      break;
      case 'plan balance procedures':
      {
        this.templeteInputs.IsCharge=true;
        this.Title="Edit Charge";
        IsAny=true;
      }
      break;
      case 'condition code':
      { 
        this.templeteInputs.IsCharge=true;
        this.Title="Edit Charge";
        this.InputFields.push(this.getField(res,this.MappingEntities.ConditionCode,false,true));
        IsAny=true;
      }
      break;
      case 'admission date':
        { 
          this.templeteInputs.IsCharge = true;
          this.Title = "Edit Charge";
          this.InputFields.push(this.getField(res,this.MappingEntities.AdmissionDate));
          IsAny = true;
        }
       break;
    }

    return IsAny;
  }

  isMicInfo()
  {
    var isinfo = false;
    this.InputFields.forEach(element => {
      if(element.control_name == 'payto_provider' || element.control_name == 'is_pay_to_provider_individual' || element.control_name == 'claim_type'  )
         element['isMicInfo'] = true;
    });
    return isinfo;
  }

  chargeFieldsForInstitutional(){
      this.InputFields.forEach(element => {
        if(element.field_name == 'place_of_service_id'){
          element.field_name = 'bill_type';
        }
        if(element.field_name == 'claim_type'){
          element.field_name = 'claim_frequency';
        }
      });
  }
  updateErrorStatus(event)
  {
    
    if(event && this.error_id)
    {
      var obj = {}; obj[this.entity_name] = this.component_fields;
      let api_url = "";
      let paramObj = {};
      if(this.component=='incomplete-claims'){
        paramObj = {
          id : this.error_id,
          entity_fields : obj
          //event.inputFields.map(x=> x.field_name).join(", ")
        }
        api_url = api_params.MARK_CLAIM_ERROR_STATUS_URL;
      }else if(this.component=='rejected-claims'){
        paramObj = {
          claim_id : this.error_id,
          batch_999_id : this.batch_999_id,
          entity_fields : obj
          //event.inputFields.map(x=> x.field_name).join(", ")
        }
        api_url = api_params.MARK_REJECTED_CLAIM_ERROR_STATUS_URL;
      }
      this.shareData.showHideLoader('show');
        this.billingService.markClaimErrorStatus(paramObj,api_url).subscribe(res=>{
          
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            if(response.data){
              if(this.component=='rejected-claims'){
                this.billingService.getInvalidElementsStatus({params : {claim_id:  this.id}}).subscribe(res=>{
                  var newResponse = res['response'];
                  if(newResponse.code == 0) {
                    this.displayErrorBtnOnPopupEvt.emit(newResponse.data);
                    if(newResponse.data){
                      if(response.data.no_of_invalid_elements <= 0){
                        this.refreshClaimList();
                        this.modelRef.close();
                      }
                      else{
                        this.buildClaimList(response.data.scrub_errors);
                      }
                    }else{
                      if(response.data.no_of_invalid_elements <= 0)
                      {
                        this.refreshClaimList();
                        this.modelRef.close();
                      }
                      else
                      {
                        this.buildClaimList(response.data.scrub_errors);
                      }
                    }
                  }else if (newResponse.code == -1) {
                    this.toasterService.error(newResponse.msg);
                  }
                },err=>{
                  this.toasterService.error(err.message);
                });




              }else{
                if(response.data.no_of_invalid_elements <= 0)
                {
                  this.refreshClaimList();
                  this.modelRef.close();
                }
                else
                {
                  this.buildClaimList(response.data.scrub_errors);
                }
              }
              
            }
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
    }
  }

  resetTemplateInputs()
  {
    this.templeteInputs.IsCharge=false;
    this.templeteInputs.IsInsurance=false;
    this.templeteInputs.IsPlan=false;
    this.templeteInputs.IsProvider=false;
    this.templeteInputs.IsPayToProvider=false;
    this.templeteInputs.IsReferringProvider=false;
    this.templeteInputs.IsPatient=false;
    this.templeteInputs.IsLocation=false;
    this.templeteInputs.IsAddress=false;
    this.templeteInputs.IsEdiSubmitInsurance=false;
    this.InputFields = [];
  }

  refreshClaimList(){
    this.shareData.discardRoutes('incomplete');
    this.shareData.discardRoutes('clean');
    this.reload.emit(true);
  }
  getInvalidElementError(claim_id){ 
    var paramObj = { 
      params : {
        claim_id:  claim_id
      }
     }
    this.billingService.getInvalidElementsStatus(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code == 0) {
        this.displayErrorBtnOnPopupEvt.emit(response.data);
      }else if (response.code == -1) {
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  
}
