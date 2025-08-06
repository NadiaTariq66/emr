


import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { Organization } from 'src/app/shared/models/Hospice/Organization';

@Component({
  selector: 'app-add-organization',
  templateUrl: './add-organization.component.html',
  styleUrls: ['./add-organization.component.css']
})
export class AddOrganizationComponent implements OnInit {
  
  formSubmitted : boolean = false;
  @Input('view') view = 'template';
  @Input('hospice_or_home_health_page_title') hospice_or_home_health_page_title = '';
  @Input('organization_types') organization_types = [];
  @Output() organizationAdded = new EventEmitter<any>();

 constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {
    this.form.type.disable();
    this.form.type.setValue(this.hospice_or_home_health_page_title);

  }
  
  organizationForm = this.fb.group({
    name : ['' , [Validators.required,NoWhitespaceValidator()]],
    address1 : ['' , []],
    address2 : ['' , []],
    fax : ['' , []],
    phone : ['' , []],
    city : ['' , []],
    state  : [null   , []],
    zip  : ['' ,{
      updateOn: 'blur'
    }],
    type : ['' , [Validators.required]],
    active : [true , []],
    remarks : ['' , []],
    
  });

  get form(){
    return this.organizationForm.controls;
  }
  beforeSaveOrganization(obj){
    if(obj.active==true){
      obj.active = 1;
    }else{
      obj.is_active = 0;
    }
    if(!obj.state){
      obj.state = '';
    }
  }
  saveOrganization(){
    this.formSubmitted = true;
    if(this.organizationForm.valid){
      var organizationsObj = Object.assign({},this.organizationForm.getRawValue());
      this.beforeSaveOrganization(organizationsObj);
      //this.shareData.showHideLoader('show');
      this.settingService.saveOrganization(organizationsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          //this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          if(this.view=='template'){
          }else if(this.view=='popup'){
            this.organizationAdded.emit(true);
          }

        }else{
         // this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        //this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }else{
      console.log(this.organizationForm);
      console.log(this.organizationForm.value);
    }
  
  }
  

}

