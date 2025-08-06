import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';

@Component({
  selector: 'app-add-ledger-account',
  templateUrl: './add-ledger-account.component.html',
  styleUrls: ['./add-ledger-account.component.css']
})
export class AddLedgerAccountComponent implements OnInit,OnDestroy {
 
 
  formSubmitted : boolean = false;
  modeParamSubscription;
  ledgerAccountID;
  ledgerAccountTypeList = [];
  applyToList = [];
  systemCategoryList = [];
  listSettingFlag = false;
  constructor( 
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
) { }

  ngOnInit() {
    this.getTypeUtilities();
    this.getApplyToUtilities();
    this. getSystemCategoryUtilities();
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.ledgerAccountID = p.get('id') 
      if(this.ledgerAccountID && this.ledgerAccountID!=null && this.ledgerAccountID!=''){
        this.getLedgerAccountData(this.ledgerAccountID);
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
  ledgerAccountForm = this.fb.group({
    id : ['' , []],
    is_system: [false,[]],
    short_name : ['' , [Validators.required]],
    description : ['' , []],
    type : ['' , [Validators.required]],
    apply_to : ['' , [Validators.required]],
    system_category : ['' , []],
    is_active : [true , []],
    
  });
  
  get form(){
    return this.ledgerAccountForm.controls;
  }
  beforeSaveLedgerAccount(obj){
    if(obj.is_active==true){
      obj.is_active = "true"
    }else{
      obj.is_active = "false"
    }
  
    if (obj.is_system== true) {
        obj.is_system = "true"
    }
    else{
      obj.is_system = "false"
    }

  }
  saveLedgerAccount(){
    
    
    this.formSubmitted = true;
    if(this.ledgerAccountForm.valid){
    
      var ledgerAccountObj = Object.assign({},this.ledgerAccountForm.getRawValue());
      this.beforeSaveLedgerAccount(ledgerAccountObj);


      this.shareData.showHideLoader('show');
      this.settingService.saveLedgerAccount(ledgerAccountObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.closeLedgerAccount();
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
  closeLedgerAccount(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.ledgerAccountID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/payment-setup/ledger-accounts']);
  }

  getLedgerAccountData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getLedgerAccountListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
       //   var Modifiers = new Modifiers();
          this.ledgerAccountForm.patchValue(data);
       
          if(data.is_system == true){
            this.ledgerAccountForm.get('short_name').disable();
            this.ledgerAccountForm.get('description').disable();
            this.ledgerAccountForm.get('type').disable();
            this.ledgerAccountForm.get('apply_to').disable();
            this.ledgerAccountForm.get('system_category').disable();
            this.ledgerAccountForm.get('is_active').disable();
           }
           else {
            this.ledgerAccountForm.get('short_name').disable();
            this.ledgerAccountForm.get('type').disable();
            this.ledgerAccountForm.get('apply_to').disable();
            this.ledgerAccountForm.get('system_category').disable();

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



  getTypeUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.ledgerAccountTypeList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getApplyToUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getApplyToUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.applyToList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getSystemCategoryUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getSystemCategoryUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.systemCategoryList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }



}
