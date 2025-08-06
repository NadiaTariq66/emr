import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ShareDataService, SettingService } from 'src/app/shared';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-clearing-house',
  templateUrl: './add-clearing-house.component.html',
  styleUrls: ['./add-clearing-house.component.css']
})
export class AddClearingHouseComponent implements OnInit {
 
  formSubmitted : boolean = false;
  modeParamSubscription;
  clearingHouseID;
  listSettingFlag = false;
  webURLPatterns = '^((((H|h)(T|t)|(F|f))(T|t)(P|p)((S|s)?))\://)?(www.|[a-zA-Z0-9].)[a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,6}(\:[0-9]{1,5})*(/($|[a-zA-Z0-9\.\,\;\?\'\\\+&amp;%\$#\=~_\-]+))*$'
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,

  ) { }

  ngOnInit() {
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.clearingHouseID = p.get('id');
       
      if(this.clearingHouseID){
        this.getClearingHouseData(this.clearingHouseID);
      }
      else {
        this.getClearingHouseList();
      }     
    })  
  }
  ngOnDestroy(){
   
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }

    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
 
  }
  clearingHouseForm = this.fb.group({
    id : ['' , []],
    short_name : ['' , [Validators.required]],
    ftp : ['' , [Validators.required]],
    ftp_port_no : [{value : '',disabled : true,},[Validators.maxLength(4)]],
    url : ['' , [Validators.required]],
    user_name : [{value : '',disabled : true},[]],
    user_password : [{value : '',disabled : true},[]],
    in_uploaded : ['' , []],
    in_statements : ['' , []],
    out_reports : ['' , []],
    out_277 : ['' , []],
    out_271 : ['' , []],
    out_999 : ['' , []],
    out_835 : ['' , []],
    claim_submit_allowed : ['' , []],
    absolute_path : ['' , []],
    eligibility_allowed : ['' , []],
    claim_status_allowed : ['' , []],
    electronic_eob_allowed : ['' , []],
    secondary_allowed : ['' , []],
    billing_site_id : ['' , [Validators.required, Validators.maxLength(5)]],
    is_default : [false , []],
    is_active : [true , []],
    
  });
  get form(){
    return this.clearingHouseForm.controls;
  }


  saveclearingHouse(){
    this.formSubmitted = true;
    if(this.clearingHouseForm.valid){
      var clearingHouseObj = Object.assign({},this.clearingHouseForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveClearingHouse(clearingHouseObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.closeClearingHouse();
          this.toasterService.success(response.msg);
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }

  }
  hasFTP(event){
    if(event && event.target.value!= '') {
      this.clearingHouseForm.get('user_name').setValidators([Validators.required]);
      this.clearingHouseForm.get('user_password').setValidators([Validators.required]);
      this.clearingHouseForm.get('ftp_port_no').setValidators([Validators.required]);
      
      this.clearingHouseForm.get('user_name').enable();
      this.clearingHouseForm.get('user_password').enable();
      this.clearingHouseForm.get('ftp_port_no').enable();
     
      this.clearingHouseForm.get('url').clearValidators();
    }
    else {
      this.clearingHouseForm.get('user_name').clearValidators();
      this.clearingHouseForm.get('user_password').clearValidators();
      this.clearingHouseForm.get('ftp_port_no').clearValidators();
      this.clearingHouseForm.get('url').setValidators([Validators.required]);

      this.clearingHouseForm.get('user_name').disable();
      this.clearingHouseForm.get('user_password').disable();
      this.clearingHouseForm.get('ftp_port_no').disable();

      this.clearingHouseForm.get('user_name').setValue(null);
      this.clearingHouseForm.get('user_password').setValue(null);
      this.clearingHouseForm.get('ftp_port_no').setValue(null);


    }

    this.clearingHouseForm.get('user_name').updateValueAndValidity();
    this.clearingHouseForm.get('user_password').updateValueAndValidity();
    this.clearingHouseForm.get('ftp_port_no').updateValueAndValidity();
    this.clearingHouseForm.get('url').updateValueAndValidity();

  }
  hasEligibilityURL(event){
    if(event && event.target.value!= ''){
      this.clearingHouseForm.get('ftp').clearValidators();
    }
    else {
      this.clearingHouseForm.get('ftp').setValidators([Validators.required]);
    }
    this.clearingHouseForm.get('ftp').updateValueAndValidity();

  }

  closeClearingHouse(){
    this.router.navigate(['setting/application-setup/clearing-houses']);
  }
  getClearingHouseData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getClearingHouseListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.clearingHouseForm.patchValue(data);
          if(data.is_default == true) 
          this.clearingHouseForm.get('is_default').disable();
        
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

  getClearingHouseList(){
    this.settingService.getClearingHouseLookup({}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data) {
      
          var is_default = response.data.filter(p=>p.is_default == true);
          if(is_default.length <=  0){
            this.clearingHouseForm.get('is_default').setValue(true);
          }
        }
      }
    },err=>{
      this.toasterService.error(err.message);
    });
   
  }


}
