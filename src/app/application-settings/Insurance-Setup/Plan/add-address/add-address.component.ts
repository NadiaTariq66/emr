import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService, CommonService, ShareDataService, NoWhitespaceValidator, groupValidator, SettingService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PlanAddress } from 'src/app/shared/models/Plan/PlanAddress';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
import { convertDate } from 'src/app/shared/common/common-lib';

@Component({
  selector: 'app-add-address',
  templateUrl: './add-address.component.html',
  styleUrls: ['./add-address.component.css']
})
export class AddAddressComponent implements OnInit {

  formSubmitted=false;
  stateList = [];
  addressPatterns = alphaNumericSpaceMask();
  @Input('InputFields') InputFields = [];
  @Input('popupSettings') popupSettings:any;
  @Input('isFromDemographics') isFromDemographics:boolean=false;
  @Output() addressAdded = new EventEmitter<any>();
  @Output() previousAddress = new EventEmitter<any>();
  
  constructor(
    private formBuilder : FormBuilder,
    private patientService : PatientService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private commonService : CommonService,
    private shareData : ShareDataService,
    private claimScrubberService : ClaimScrubberService,
    private settingService : SettingService,
    private dateParser : NgbDateParserFormatter
  ) { }
    
  ngOnInit() {
    if(!this.isFromDemographics)
    {
      this.planAddressForm.get('phone').setValidators([groupValidator])
    }
    this.getAddress();
    this.getCountryUtility();
  }
  
  planAddressForm = this.formBuilder.group({
    id : ['',[]],
    company_id : ['',[]],
    pid : ['',[]],
    line1 : ['',[Validators.required,NoWhitespaceValidator()]],
    line2 : ['',[]],
    city : ['' , [Validators.required,NoWhitespaceValidator()]],
    state  : [null   , [Validators.required,,NoWhitespaceValidator()]],
    county:[null , []],
    county_id:['0' , []],
    county_fips:['' , []],
    country : ['USA',[]],
    zip  : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
   }],
    contact_person : ['',[]],
    email : ['',[Validators.email]],
    phone:this.formBuilder.group({
      home: ['',[]],
      mobile: ['',[]],
      work: ['',[]],
    }),
    fax : ['',[]],
    active : ['',[]],
    to_date : [null , []],
    from_date : [null , []],
  });

  getAddress(){
    if(this.popupSettings.address){
      this.shareData.showHideLoader('show');
      if(!this.isFromDemographics){
         this.fetchPlanAddress();
      }else{
         this.fetchPreviousAddress();
      }
    }
    else
    {
      var newobj = new PlanAddress();
      this.planAddressForm.patchValue(newobj);
    }
  }

  fetchPlanAddress(){
    this.patientService.getPlanAddress({params : {id : this.popupSettings.address }}).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            var currAddress = response.data;
            this.formSubmitted = false;
            this.planAddressForm.reset();
            let phone = {home:'',mobile:'',work:'',fax:''};
            let p = (currAddress['phone'] && currAddress['phone']!='')?JSON.parse(currAddress['phone']) : phone;
            phone.home = p['home']?p['home'] : '';
            phone.mobile = p['mobile']?p['mobile'] : '';
            phone.work = p['work']?p['work'] : '';
            phone.fax = p['fax']?p['fax'] : '';

            var planAddressObj = new PlanAddress(
              currAddress['id'],
              currAddress['foreign_id'],
              currAddress['contact_person'],
              currAddress['country'],
              currAddress['email'],
              currAddress['city'],
              currAddress['line1'],
              currAddress['line2'],
              phone,
              currAddress['state'],
              currAddress['zip'],
              currAddress['active'],
            );
            planAddressObj['fax'] = planAddressObj.phone.fax?planAddressObj.phone.fax : '';
            this.planAddressForm.patchValue(planAddressObj);

            //In case of Provider Phone object will be returned 
            //In case of Insurance work field will be returned

            if(currAddress['phone']!=null){
            
              planAddressObj.phone = planAddressObj.phone
              this.planAddressForm.get('phone').patchValue(planAddressObj.phone);

            }
            else if(currAddress['work']){
              planAddressObj.phone.work = currAddress['work'];
              this.planAddressForm.get('phone').patchValue(planAddressObj.phone);

            } 
            this.getStateList();

            this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
    });
  }
  
  fetchPreviousAddress(){
      this.shareData.showHideLoader('hide');
      var currAddress = this.popupSettings.previousAddress;
      this.formSubmitted = false;
      this.planAddressForm.patchValue(currAddress);
      if(currAddress.street){
        this.planAddressForm.get('line1').setValue(currAddress.street);
      }
      if(currAddress.street2){
        this.planAddressForm.get('line2').setValue(currAddress.street2);
      }
      if(currAddress.city){
        this.planAddressForm.get('city').setValue(currAddress.city);
      }
      if(currAddress.state){
        this.planAddressForm.get('state').setValue(currAddress.state);
      }
      if(currAddress.zip_code){
        this.planAddressForm.get('zip').setValue(currAddress.zip_code);
      }
      if(currAddress.county_code){
        this.planAddressForm.get('county').setValue(currAddress.county_code);
      }
      if(currAddress.to_date == "0000-00-00"){
      currAddress.to_date = null;
      }
      if(currAddress.from_date == "0000-00-00"){
        currAddress.from_date = null;
      }
      this.form.to_date.patchValue(this.dateParser.parse(currAddress.to_date));
      this.form.from_date.patchValue(this.dateParser.parse(currAddress.from_date));
      this.getStateList();
  }
  get form(){
    return this.planAddressForm.controls;
  }

  getStateList(){
    this.commonService.getStateList().subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.stateList = response.data;
        }
      }
    });

  }

  beforeSavePlanAddress(obj){
    if(this.popupSettings.planID)
      obj['company_id'] = this.popupSettings.planID;

    if(obj['fax'] && obj['fax']!=''){
      obj['phone']['fax'] = obj['fax'];
    }
    if(obj['active']==true){
      obj['active']="true";
    }else{
      obj['active']="false";
    }
    delete obj['fax'];
    delete obj.county;
    delete obj.county_fips;
    delete obj.county_id;
    delete obj.to_date;
    delete obj.from_date;
  }
  beforeSavePreviousAddress(obj){
   if(this.popupSettings.pid)
      obj['pid'] = this.popupSettings.pid;
    if(obj.line1){
      obj['street'] = obj.line1;
    }
    if(obj.line2){
      obj['street2'] = obj.line2;
    }
    if(obj.zip){
      obj['zip_code'] = obj.zip;
    }
    if(obj.county){
      obj['county_code'] = obj.county.county_name?obj.county.county_name:obj.county;
    }else{
      obj['county_code']='';
    }
    if(obj.from_date && obj.from_date!=''){
      obj.from_date = this.dateParser.format(obj.from_date);
      obj.from_date = convertDate(obj.from_date);
    }else{
      obj.from_date = null;
    }
    if(obj.to_date && obj.to_date!=''){
      obj.to_date = this.dateParser.format(obj.to_date);
      obj.to_date = convertDate(obj.to_date);
    }else{
      obj.to_date = null;
    }
    delete obj.county;
    delete obj.county_fips;
    delete obj.county_id;
    delete obj.line1;
    delete obj.line2;
    delete obj.phone;
    delete obj.company_id;
    delete obj.contact_person;
    delete obj.fax;
    delete obj.zip;
    delete obj.active;
    delete obj.email;
 }
 saveAddress(){
   this.formSubmitted = true;
   if(this.planAddressForm.valid){
     var savePlanAddressObj = Object.assign({},this.planAddressForm.value);
     if(!this.isFromDemographics){
       this.savePlanAddress(savePlanAddressObj);
     }else{
       this.savePreviousAddress(savePlanAddressObj);
     }
   }else{ 
   }
 } 
 savePlanAddress(savePlanAddressObj){
     this.beforeSavePlanAddress(savePlanAddressObj);
     this.shareData.showHideLoader('show');
     this.patientService.savePlanAddress(savePlanAddressObj).subscribe(res=>{
       var response = res['response'];
       this.shareData.showHideLoader('hide');
       if(response.code==0){
         this.toasterService.success('Plan Address saved successfully');
         this.formSubmitted = false;
         this.addressAdded.emit({
             plan_id : savePlanAddressObj['company_id'],
             saved_address : response.data,
             InputFields : this.InputFields
         }); 
         this.closeAddress();
       }else if(response.code==-1){
          this.toasterService.error(response.msg);

       }
     },err=>{
     this.shareData.showHideLoader('hide');
     this.toasterService.error(err.message); 
     });
 }
 savePreviousAddress(savePlanAddressObj){
    this.beforeSavePreviousAddress(savePlanAddressObj);
    this.shareData.showHideLoader('show');
    this.patientService.savePreviousAddress(savePlanAddressObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.toasterService.success('Patient Address saved successfully');
        this.formSubmitted = false;
        this.previousAddress.emit(true);
        this.closeAddress();
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message); 
    });
 }
 closeAddress()
 {
   this.popupSettings.modal.close();
 }
  getCountryUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.settingService.getCountryUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.planAddressForm['country'] = response.data;
        this.planAddressForm.controls['country'].setValue(response.data[0].title);
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
}
