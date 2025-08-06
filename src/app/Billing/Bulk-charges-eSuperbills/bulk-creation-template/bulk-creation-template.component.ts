import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService, SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Charge } from 'src/app/shared/models/Charges/Charge';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-bulk-creation-template',
  templateUrl: './bulk-creation-template.component.html',
  styleUrls: ['./bulk-creation-template.component.css']
})
export class BulkCreationTemplateComponent implements OnInit {

  
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    private settingService : SettingService,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private commonService : CommonService,
  ) { }

  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('onClose') onClose = new EventEmitter<any>();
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
  templateForm = this.fb.group({
    id : ['' , []],
    billing_provider_id : ['' , []],
    is_billing_provider_individual : ['1' , []],
    billing_provider_name : ['' , [Validators.required]],
    rendering_provider_id : ['' , []],
    rendering_provider_name : ['' , [Validators.required]],
    rendering_provider_specialty_id : [null,[]],
    rendering_provider_specialty_name: ['',[]],
    referring_provider_name : ['',[]],
    // referring_provider_id: ['',[]],
    location_id : [null,[Validators.required]],
    dos_date_from : ['',[]],
    dos_date_to : ['',[]],
    admission_date : ['',[]],
    place_of_service_id : [null,[Validators.required]],
    ordering_provider_id : ['',[]],
    ordering_provider_name : [null,[]],
    supervising_provider_id: ['',[]],
    supervising_provider_name: [null,[]],
   });

  
  get form(){
    return this.templateForm.controls;
  }

  ngOnInit() {
    this.getPlaceOfServiceUtilities();
    this.getLocationUtility();
    this.detectProviderChanges();
    let chargeObj = {
      dos_date_from:this.getToday(),
      dos_date_to:this.getToday()
    };
    this.templateForm.patchValue(chargeObj,{emitEvent: false});
    this.getBulkTemplateDefaults();
    this.subscribePOSValue();
  }

  
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }

  getBulkTemplateDefaults()
  {
    var paramObj = {
      params : {
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getBulkTemplateDefaults(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0)
          this.fillTemplateObject(response);
        else
          this.toasterService.error(response.msg);

    },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
    });
  }

  fillTemplateObject(data_obj){
  
    if(data_obj && data_obj.data && data_obj.data.length>0)
    {
      var data = data_obj.data.filter(p=>p.is_default)? data_obj.data.filter(p=>p.is_default)[0] : null;
      if(data)
      {
        if(data['is_billing_provider_individual'] != undefined)
        data['is_billing_provider_individual']  = data['is_billing_provider_individual'] == true  ? "1" : "0";
      else
        data['is_billing_provider_individual'] = "1";

        //data.admission_date = this.shareData.convertDate(data.admission_date,true);
        data.dos_date_from = this.shareData.convertDate(data.dos_date_from,true);
        data.dos_date_to = this.shareData.convertDate(data.dos_date_to,true);

        this.renderingProviderID = data.rendering_provider_id;
        this.billingProviderID = data.billing_provider_id;
        this.renderingProviderSpTitle = data.rendering_provider_specialty_name;

        if(data.location_id){
          data.location_id = {id : data.location_id, name : data.location_name};
        }

        this.templateForm.patchValue(data,{emitEvent: false});
      }
      
    }
    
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

  }

  getReferringProviderResult(refProviderObj){
    console.log('Ref Provider Search:',refProviderObj);
  }

  onLocationChange(obj,use_pos_id = false,is_set_pos=true,rendering_provider_id=null){
    var id = obj.id?obj.id : obj;
    
    if(is_set_pos)
       this.form.place_of_service_id.setValue(null);

    if(id!='' && id!='0'){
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

  saveBulkTemplate(){
    this.formSubmitted = true;

    if(this.templateForm.valid){
      var chargeObj = Object.assign({},this.templateForm.getRawValue());
      this.beforeSave(chargeObj);
      this.shareData.showHideLoader('show');
      this.billingService.saveBulkTemplateDefaults(chargeObj).subscribe(res=>{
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
  // this.renderingProviderSubscription = this.templateForm.get('referring_provider_name').valueChanges.subscribe(change=>{
  //   this.checkProviderModel(change,'referring_provider_id');
  // });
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
  if(location_id && location_id!='0' && rendering_provider_id){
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
    if(obj.dos_date_from){
      obj.dos_date_from = this.dateParser.format(obj.dos_date_from);
      obj.dos_date_from = convertDate(obj.dos_date_from);
    }else{
      obj.dos_date_from = "";
    }
    if(obj.dos_date_to){
      obj.dos_date_to = this.dateParser.format(obj.dos_date_to);
      obj.dos_date_to = convertDate(obj.dos_date_to);
    }else{
      obj.dos_date_to = "";
    }
    // if(obj.admission_date){
    //   obj.admission_date = this.dateParser.format(obj.admission_date);
    //   obj.admission_date = convertDate(obj.admission_date);
    // }else{
    //   obj.admission_date = "";
    // }

    if(obj.location_id){
      obj.location_obj = obj.location_id;
      obj.location_id = obj.location_id.id? obj.location_id.id : obj.location_id;
    }else{
      obj.location_id = '';
      obj.location_obj = {};
    }
    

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
