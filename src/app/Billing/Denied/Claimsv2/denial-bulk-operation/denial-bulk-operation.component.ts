import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService, PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { Subscription } from 'rxjs';
import { BillingService } from 'src/app/Billing/billing.service';

@Component({
  selector: 'app-denial-bulk-operation',
  templateUrl: './denial-bulk-operation.component.html',
  styleUrls: ['./denial-bulk-operation.component.css']
})
export class DenialBulkOperationComponent implements OnInit {

  
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    private settingService : SettingService,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private commonService : CommonService,
    private patientService: PatientService,
  ) { }

  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Input('BillingCharges') BillingCharges:any=[];
  @Output('onClose') onClose = new EventEmitter<any>();
  patient_id="";
  formSubmitted = false;
  isPOS21 = false;
  posCodeOriginalList = [];
  posCodeFilteredList = [];
  posValSubscription;
  locationList = [];
  renderingProviderID : any = '';
  billingProviderID : any = '';
  billingProviderSubscription;
  renderingProviderSubscription;
  orderingProviderSubscription : Subscription;
  renderingProviderSpTitle="";
  selectedInsuranceID = '';
  insuranceRelationList = [];
  claimInsuranceList = [];
  insuranceTypeKeyList = [];
  insuranceCtrlSettings = {
    multiple : true,
    hideSelected : false,
    closeOnSelect : false,
    compareWith : true,
    allowDisable : true,
    class : 'col-md-12',
    pid : '',
    isRequired : false, //Optional
    formSubmitted : this.formSubmitted, //Optional
    uniqueCategory : true,
    current_patient :{pid:'',name:'',MRN:'',rendering_id:'',rendering_name:'',default_location:''},
    isDental:false,
  }
  templateForm = this.fb.group({
    id : ['' , []],
    billing_provider_id : ['' , []],
    is_billing_provider_individual : ['1' , []],
    billing_provider_name : ['' , []],
    rendering_provider_id : ['' , []],
    rendering_provider_name : ['' , []],
    rendering_provider_specialty_id : [null,[]],
    rendering_provider_specialty_name: ['',[]],
    location_id : [null,[]],
    place_of_service_id : [null,[]],
    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    supervising_provider_id: ['',[]],
    supervising_provider_name: [null,[]],
    referring_provider_name : ['',[]],
    referring_provider_id: ['',[]],
    notes : ['',[]],
    clia_no : ['',[]],
    followup_notes:['',[Validators.required]],
    mark_as_resolved: [false,[]],
    insurance_name : ['',[]],
    responsible_party : ['',[]],
   });

  
  get form(){
    return this.templateForm.controls;
  }

  ngOnInit() {
    this.getPlaceOfServiceUtilities();
    this.getLocationUtility();
    this.detectProviderChanges();
    this.getInsuranceTypeUtilities();
    this.setPatient();
    this.insuranceCtrlSettings['inputControl'] = this.form.insurance_name;
    this.insuranceCtrlSettings['formState'] = "add";
    if(this.patient_id){
      this.getPatientInfo();
    }
    this.subscribePOSValue();
  }

  setPatient(){

    // IF there is more then one different patient then patient id will be empty
    if(this.BillingCharges.length>0){
      this.patient_id = this.BillingCharges[0].patient_id;
      if(this.BillingCharges.filter(p=>p.patient_id!=this.patient_id).length>0){
        this.patient_id="";
      }
    }
    
  }

  getPatientInfo(){
    this.shareData.showHideLoader('show');
    this.patientService.getPatientSummary({params:{'pid' : this.patient_id,}}).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var patObj = response['data']['Patient'];
          this.selectedPatient(patObj);
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      });
  }
  
  selectedPatient(obj){
    // console.log('Selected Patient:-',obj);
    var patient  =  {pid : '',name : ''};
    if(obj!=""){
      Object.keys(obj).forEach(key=>{
        if(key == 'mrn'){
          this.insuranceCtrlSettings.current_patient.MRN = obj.mrn;
        }
        if(key == 'provider_id'){
          this.insuranceCtrlSettings.current_patient.rendering_id = obj.provider_id;
        }
        if(key == 'provider_name'){
          this.insuranceCtrlSettings.current_patient.rendering_name = obj.provider_name;
        }
        if(key=='default_location' || key=='patient_location_id' || key=='location_id'){
          this.insuranceCtrlSettings.current_patient.default_location = obj.default_location ? obj.default_location :(obj.patient_location_id?obj.patient_location_id : obj.location_id);
        }
      });
      this.insuranceCtrlSettings.pid = obj.pid;

      this.insuranceCtrlSettings.current_patient.pid = obj.pid;
      this.insuranceCtrlSettings.current_patient.name = obj.name;

      this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
      patient.pid = obj.pid;
      patient.name = obj.name;

    if(obj.provider_id)
    {
      this.templateForm.controls['rendering_provider_id'].setValue(obj.provider_id);
      this.templateForm.controls['rendering_provider_name'].setValue(obj.provider_name);
      this.renderingProviderID = obj.provider_id;

    }
    
    if(obj.provider_specialty_id)
    {
      this.templateForm.get('rendering_provider_specialty_id').setValue(obj.provider_specialty_id);
      this.renderingProviderSpTitle = obj.provider_specialty_name;
    }else{
      if((!this.form.id.value && obj.provider_id)){
        this.getProviderData(obj.provider_id);
      }else if(!this.form.id.value && this.renderingProviderID && this.renderingProviderID!=''){
        let proID = this.renderingProviderID.id ?this.renderingProviderID.id : this.renderingProviderID;
        this.getProviderData(proID);
      }
    }
    var location_id = obj.default_location ? obj.default_location :(obj.patient_location_id?obj.patient_location_id : obj.location_id) ; 
    var location_name = obj.location_name?obj.location_name : (obj.patient_location?obj.patient_location : ''); 
    var locObj = {id : location_id, name : location_name};
    if(!this.form.id.value){
      if(locObj && locObj.id){
        this.templateForm.controls['location_id'].setValue(locObj);
        this.onLocationChange(locObj.id,true);

      }else if(this.form.location_id.value){

      }else{
        this.templateForm.controls['location_id'].setValue(null);

      }

    }

    if(obj.referring_id && obj.referring_id!="0" && obj.referring_name){
      let referring_provider_obj = {id:obj.referring_id,name:obj.referring_name};
      this.templateForm.get('referring_provider_name').setValue(referring_provider_obj);
    }else if(!obj.referring_id || !obj.referring_name){
      this.getPatientDemographics(obj.pid);
    }
      
    }else{
      this.insuranceCtrlSettings.pid = '';

      this.insuranceCtrlSettings.current_patient.pid = '';
      this.insuranceCtrlSettings.current_patient.name = '';
      this.insuranceCtrlSettings.current_patient.MRN = '';
      this.insuranceCtrlSettings.current_patient.rendering_id = '';
      this.insuranceCtrlSettings.current_patient.rendering_name = '';
      this.insuranceCtrlSettings.current_patient.default_location = '';
      this.insuranceCtrlSettings = Object.assign({},this.insuranceCtrlSettings);
      this.insuranceRelationList = [];
      this.form.responsible_party.setValue('');
      this.templateForm.get('referring_provider_name').setValue('');
    }
  }

  getProviderData(providerId){
    if(providerId>0){
        //Show Loader
        this.shareData.showHideLoader('show');
        var paramsObj = {params:{
          referrer : 'pms',
          user_id : providerId
        }};
        // console.log('Params:',paramsObj);
        this.settingService.getProviderProfile(paramsObj).subscribe(res=>{
          // console.log('Profile:',res);
          var response = res['response'];
          //Show Loader
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            if(response.data){
              let providerObj = response.data;
              if(providerObj.specialty_id)
              {
                this.templateForm.get('rendering_provider_specialty_id').setValue(providerObj.specialty_id);
                this.renderingProviderSpTitle = providerObj.specialty_title;
              }
              
              
            }
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
    }
   
  }

  getPatientDemographics(pid){
    if(pid){
      let paramObj={params:{pid:pid}};
      this.shareData.showHideLoader('show');
      this.patientService.getDemographicsData(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code==0){
          if(response.data){
            let patientData = response.data['demographics'];
           
            if(patientData && patientData['CareProvider'] && patientData['CareProvider']["referring_care"] && patientData['CareProvider']["referring_care"]!="0"){
              let referring_provider_obj = {id:patientData['CareProvider']["referring_care"],name:patientData['CareProvider']["referring_care_name"]};
              this.templateForm.get('referring_provider_name').setValue(referring_provider_obj);
            }
          }
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }

  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }

  openEditRefProvider(content,name){
    let id = this.templateForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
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

  popupReferringAdded(evt){
    // console.log('event:',evt);
    if(evt.data.userObj){
      if(evt.data.userObj.ExternalProvider){
        var obj = evt.data.userObj.ExternalProvider;

      }else{
        var obj = evt.data.userObj;
      }
      this.form.referring_provider_id.setValue(obj.id);          
      this.form.referring_provider_name.setValue(obj.name);          
    }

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
      this.renderingProviderID = Object.assign({}, {id : evt.provider_id});
    }else if(evt && evt.type=='billing'){
      this.billingProviderID = Object.assign({}, {id : evt.provider_id});
    }
  }
  
  selectedProvider(event){
    
    if(event.field == "supervising_provider_name"){
      this.form.supervising_provider_id.setValue(event.id);
    }
    else if( event.field == "ordering_provider_name"){
      this.form.ordering_provider_id.setValue(event.id);
    }
    else if( event.field == "billing_provider_name"){
      this.getProviderGroup();
    }

  }

  getReferringProviderResult(refProviderObj){
    console.log('Ref Provider Search:',refProviderObj);
  }

  onLocationChange(obj,use_pos_id = false,is_set_pos=true,rendering_provider_id=null){
    var id = obj.id?obj.id : obj;

    this.getProviderGroup();
    if(is_set_pos)
       this.form.place_of_service_id.setValue(null);

    if(id!=''){
      var paramObj = {params : {id : id}}
      this.settingService.getLocationByID(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          var data = response.data['Location'];
          //Get POS CODE and CLIA# and patch it to the fields
          if(is_set_pos){
            
            let pos_code_option_id = null
            if(use_pos_id){
              pos_code_option_id = this.posCodeFilteredList.filter(p=>p.id == data.pos_code).map(p=>p.option_id)[0];
            }else{
              pos_code_option_id = data.pos_code;
            }
            pos_code_option_id = pos_code_option_id ? pos_code_option_id : '';

            this.form.place_of_service_id.setValue(pos_code_option_id);
          }
          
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

  getPlaceOfServiceUtilities(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getPosCodeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.posCodeOriginalList = response.data;
        this.posCodeFilteredList = [...this.posCodeOriginalList];
        //do this to filter Place Of Service Lookup data on first load
        this.form.place_of_service_id.setValue(this.form.place_of_service_id.value);
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getLocationUtility(){
    var paramObj = {params : {
      response: 'list',
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  saveBulk(){
    this.formSubmitted = true;
    this.insuranceCtrlSettings.formSubmitted = this.formSubmitted;
    if(this.templateForm.valid){
      var chargeObj = Object.assign({},this.templateForm.getRawValue());
      this.beforeSave(chargeObj);
      this.shareData.showHideLoader('show');
      this.billingService.saveDenialBulkCharges(chargeObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){

            this.toasterService.success(response.msg);
            this.onClose.emit({status:true,data:chargeObj});
            this.close();
            
          }else if(response.code==-1){
            this.toasterService.error(response.msg);
          }else if(response.code==1){
            this.toasterService.info(response.msg);
          }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
    }
}

close(){

  this.popupSettings.modal.close();

}

detectProviderChanges(){
        
  this.billingProviderSubscription = this.templateForm.get('billing_provider_name').valueChanges.subscribe(change=>{
    this.checkProviderModel(change,'billing_provider_id');
  });
  
  this.renderingProviderSubscription = this.templateForm.get('rendering_provider_name').valueChanges.subscribe(change=>{
    this.checkProviderModel(change,'rendering_provider_id');
    if(change && change.User){
      this.templateForm.get('rendering_provider_specialty_id').setValue(change.User.specialty_id);
      this.templateForm.get('rendering_provider_specialty_name').setValue(change.User.specialty);
      this.renderingProviderSpTitle = change.User.specialty;
    }else if(change){

    }else{
      this.templateForm.get('rendering_provider_specialty_id').setValue(null);
       this.renderingProviderSpTitle ="";
    }
  });
  this.renderingProviderSubscription = this.templateForm.get('referring_provider_name').valueChanges.subscribe(change=>{
    this.checkProviderModel(change,'referring_provider_id');
  });
  this.orderingProviderSubscription = this.templateForm.get('ordering_provider_name').valueChanges.subscribe(change=>{
    this.checkProviderModel(change,'ordering_provider_id');
  });
}

checkProviderModel(change,type){
  if(!change || change == ''){
    if(this.templateForm.controls[type].value)
       this.templateForm.controls[type].reset('');
    if(type=='billing_provider_id'){
      this.billingProviderID = '';
    }else if(type=='rendering_provider_id'){
      this.renderingProviderID = '';
    }
  }else {
    let id,name;
    if(change.id){
      id = change.id;
    }else if(change.User){
      
      id = change.User.id;
    }
    if(id){
      this.templateForm.controls[type].setValue(id);
      if(type=='billing_provider_id'){
        this.billingProviderID = id;
      }else if(type=='rendering_provider_id'){
        this.renderingProviderID = id;
      }
    }
  }
  if(type=='rendering_provider_id'){
    this.getDefaultBillingProvider();
  }
}

getDefaultBillingProvider(loc_id=null,rendering_id=null){

  let location_id = loc_id ? loc_id : ( this.form.location_id.value?(this.form.location_id.value['id']?
  (this.form.location_id.value['id']) : this.form.location_id.value) : '' );
  let rendering_provider_id = rendering_id ? rendering_id : this.form.rendering_provider_id.value;
  if(location_id && rendering_provider_id){
    let paramObj = {params : {
      location_id : location_id,
      rendering_provider_id : rendering_provider_id
    }}
    this.billingService.getDefaultBillingProvider(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        if(response.data && response.data.default_billing_provider_id){
          this.form.billing_provider_id.setValue(response.data.default_billing_provider_id,{emitEvent : false});
          this.form.billing_provider_name.setValue(response.data.default_billing_provider_name,{emitEvent : false});
          this.selectedProvider({id:response.data.default_billing_provider_id,field:'billing_provider_name'});
        }else{
          this.form.billing_provider_id.setValue('',{emitEvent : false});
          this.form.billing_provider_name.setValue(null,{emitEvent : false});
        }

        if(response.data && response.data.default_ordering_provider_id){
          this.form.ordering_provider_id.setValue(response.data.default_ordering_provider_id,{emitEvent : false});
          this.form.ordering_provider_name.setValue(response.data.default_ordering_provider_name,{emitEvent : false});
          this.selectedProvider({id:response.data.default_ordering_provider_id,field:'ordering_provider_name'});
        }else{
          this.form.ordering_provider_id.setValue('',{emitEvent : false});
          this.form.ordering_provider_name.setValue(null,{emitEvent : false});
        }

      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }else{
    this.form.billing_provider_id.setValue('',{emitEvent : false});
    this.form.billing_provider_name.setValue(null,{emitEvent : false});

  }
}

beforeSave(obj){

    obj['is_billing_provider_individual'] = obj['is_billing_provider_individual'] == "1" ? true : false;
    obj['billing_charges'] = this.BillingCharges;

    if(obj.location_id){
      obj.location_obj = obj.location_id;
      obj.location_id = obj.location_id.id? obj.location_id.id : obj.location_id;
    }else{
      obj.location_id = '';
      obj.location_obj = {};
    }

    var insIDArr : Array<any> = [];
    for(let key in obj.insurance_name){
      insIDArr.push(obj.insurance_name[key].id);
    }
    obj['insurances'] = insIDArr.toString();
    

}

ngOnDestroy(){
  if(this.billingProviderSubscription){
    this.billingProviderSubscription.unsubscribe();
  }
  if(this.renderingProviderSubscription){
    this.renderingProviderSubscription.unsubscribe();
  }
  if(this.orderingProviderSubscription){
    this.orderingProviderSubscription.unsubscribe();
  }
  if(this.posValSubscription){
    this.posValSubscription.unsubscribe();
  }
}
  getOrderingProviderResult(orderingProviderObj){
    console.log('Ordering Provider Search:',orderingProviderObj);
  }  
  openEditOrderingProvider(content,name){
    let id = this.templateForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }    
  popupOrderingAdded(evt){
    // console.log('event:',evt);
    if(evt.data.userObj){
      if(evt.data.userObj.OrderingProvider){
        var obj = evt.data.userObj.OrderingProvider;
      }else{
        var obj = evt.data.userObj;
      }
      this.form.ordering_provider_id.setValue(obj.id);          
      this.form.ordering_provider_name.setValue(obj.name);          
    }

  }
  onChange()
  {
    if(this.form.followup_notes.value.indexOf(' ') == 0)
    {
      this.form.followup_notes.setValue('');
    }
      
  } 
  selectedInsurance(result){
    let insuranceList : any = '';
    if(result && result.data){
      insuranceList = result.data;
    }
    console.log('Selected Insurance:',insuranceList);
    this.form.responsible_party.clearValidators();
    if(insuranceList){
      if(insuranceList.length==0){
        this.form.responsible_party.setValue('');
      }else{

        this.form.responsible_party.setValidators([Validators.required]);
        this.form.responsible_party.setErrors({required : true});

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
          this.onChangeInsuranceRelationship(this.insuranceRelationList[0].option_id);
        }else{
          this.onChangeInsuranceRelationship(this.form.responsible_party.value);
        }
        

      }

    }else{
      this.form.responsible_party.setValue('');
    }

    this.form.responsible_party.updateValueAndValidity();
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
  onChangeInsuranceRelationship(responsible){
    this.selectedInsuranceID = '';
    
    this.getProviderGroup();
    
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

  getProviderGroup(type="billing"){
    var insurance = this.form.insurance_name.value 
                    && this.form.insurance_name.value.length > 0 
                    && this.form.responsible_party.value 
                    ? this.form.insurance_name.value.filter(p=>p.type == this.form.responsible_party.value)
                    : [];

    if(this.form.location_id.value && this.form.location_id.value.id 
      && insurance.length > 0
      && this.form.billing_provider_id.value)
    {
      var paramObj = {
        params : {
          location_id : this.form.location_id.value.id,
          plan_id:insurance[0].plan_id,
          provider_id: this.form.billing_provider_id.value,
          provider_group_type:type
        }
      }
      this.settingService.getProviderGroup(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
              this.form.is_billing_provider_individual.setValue(response.data ? "0" : "1");
            this.setValidationForIndividualOrGroup(type,response.data ? "0" : "1");
        
        }else if(response.code==1){
          this.setValidationForIndividualOrGroup(type,"1");
          this.toasterService.info(response.msg);

        }else if(response.code==-1){
          this.setValidationForIndividualOrGroup(type,"1");
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.setValidationForIndividualOrGroup(type,"1");
        this.toasterService.error(err.message);
      });
    }
  
  }

  setValidationForIndividualOrGroup(type="billing",value = null){

    if(value){
      var pattern = value == '0' ? '(0|1)' : '(1)' ;
      this.form.is_billing_provider_individual['custom_message'] = "Provider is not associated to any group.";
      this.form.is_billing_provider_individual.setValidators(Validators.pattern(pattern));
      this.form.is_billing_provider_individual.setErrors({pattern : true});
      this.form.is_billing_provider_individual.updateValueAndValidity({emitEvent:false});
    }
    else{
      this.form.is_billing_provider_individual.clearValidators();
    }
  }
  subscribePOSValue(){
    this.posValSubscription = this.form.place_of_service_id.valueChanges.subscribe(
      value => {
        this.posCodeFilteredList = this.posCodeOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.option_id == value)
        );
      }
    );
  }
}
