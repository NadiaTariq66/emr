import { Component, OnInit, Input, EventEmitter, Output, OnDestroy } from '@angular/core';
import { Validators, FormBuilder } from '@angular/forms';
import { ShareDataService, CommonService, SettingService, groupValidator, UserService } from '../../../../shared';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-contact',
  templateUrl: './add-contact.component.html',
  styleUrls: ['./add-contact.component.css']
})
export class AddContactComponent implements OnInit,OnDestroy {
  addressPatterns = alphaNumericSpaceMask();
  formSubmitted = false;
  addressTypeList = [];
  relationshipList = [];
  @Input('pid') pid = '';
  @Output('contactAdded') contactAdded = new EventEmitter<any>();
  constructor(
    private formBuilder : FormBuilder,
    public shareData: ShareDataService,
    public userService: UserService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private dateParser : NgbDateParserFormatter, 
  ) { }

  ngOnInit() {
    this.getAddressTypeUtility();
    this.getRelationshipUtility();
    let data : any = this.shareData.getLocalData('contact');
    if(data){
      data['work_ext'] = data['phone']['work_ext'];
      if(data['support_contact']=='0'){
        data['support_contact'] = false;
      }
      this.contactForm.patchValue(data);
      if(data.supported_from == "0000-00-00"){
        data.supported_from = null;
       }
       if(data.supported_to == "0000-00-00"){
        data.supported_to = null;
      }
      this.form.supported_from.patchValue(this.dateParser.parse(data.supported_from));
      this.form.supported_to.patchValue(this.dateParser.parse(data.supported_to));

    }else{
      this.form.pid.setValue(this.pid);
    }
  }
  ngOnDestroy(){
    this.shareData.clearLocalData('contact');
  }
  contactForm = this.formBuilder.group({
    id : ['',[]],
    address_type : ['',[Validators.required]],
    support_contact  : [false,[]],
    title : ['',[]],
    fname : ['',[Validators.required]],
    mname : ['',[]],
    lname : ['',[Validators.required]],
    suffix : ['',[]],
    email :['',[Validators.email]],
    relationship : ['',[]],
    supported_from : ['',[]],
    supported_to : ['',[]],
    address_line1:['' , [Validators.required]],
    address_line2:['' , []],
    city:['' , [Validators.required]],
    state:[null , [Validators.required]],
    zip : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
   }],
   phone:this.formBuilder.group({
      phone: [''],
      work: [''],
      mobile: [''],
    },{validator: groupValidator}),
    work_ext : ['',[]],
    fax : ['',[]],
    pid : ['',[]]
  });
  get form(){
    return this.contactForm.controls;
  }
  getAddressTypeUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.settingService.getAddressTypeUtilities(paramsObj).subscribe(res=>{
      let response = res['response'];
      if(response.code == 0){
        this.addressTypeList = response.data;
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getRelationshipUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.settingService.getContactRelationshipUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.relationshipList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  beforeSavingContact(obj){
    if(obj.supported_from){
      obj.supported_from = this.dateParser.format(obj.supported_from);
      obj.supported_from = convertDate(obj.supported_from);
    }else{
      obj.supported_from = "";
    }
    if(obj.supported_to){
      obj.supported_to = this.dateParser.format(obj.supported_to);
      obj.supported_to = convertDate(obj.supported_to);
    }else{
      obj.supported_to = "";
    }
    obj['phone']['work_ext'] = obj['work_ext'];

  }
  saveContact(){
    this.formSubmitted = true;
    if(this.contactForm.valid){
      var obj = Object.assign({},this.contactForm.value);
      this.beforeSavingContact(obj);
      this.shareData.showHideLoader('show');
      this.userService.savePatientContact(obj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code==0){
          this.toasterService.success('Contact added successfully.');
          this.contactAdded.emit(true);
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }

  }
  changeSupportContact(evt){
    if(evt){
      if(evt.target.checked==false){
        this.form.supported_from.reset();
        this.form.supported_to.reset();
      }
    }

  }
}
