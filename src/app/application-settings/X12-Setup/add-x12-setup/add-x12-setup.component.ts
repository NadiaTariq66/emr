import { Component, OnInit, Input } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService, CommonService, NoWhitespaceValidator } from 'src/app/shared';
import { Router, ActivatedRoute } from '@angular/router';
import { ThrowStmt } from '@angular/compiler';

@Component({
  selector: 'app-add-x12-setup',
  templateUrl: './add-x12-setup.component.html',
  styleUrls: ['./add-x12-setup.component.css']
})
export class AddX12SetupComponent implements OnInit {

  X12Id='';
  formSubmitted : boolean = false;
  activeTab = 'Sender';
  clearingHouseList = [];
  interchange_sender_id = '';
  ISA01List = [];
  ISA03List = [];
  ISA05List = [];
  ISA07List = [];
  ISA14List = [];
  ISA15List = [];
  senderTabControls = [
    'SS1000ANM103',
    'clearing_house_id',
    'interchange_sender_id',
    'SS1000APer02',
    'SS1000APer04',
    'SS1000ANM109'
  ];
  receiverTabControls = [
    'receiver_name',
    'ISA01',
    'ISA02',
    'ISA03',
    'security_info',
    'ISA05',
    'ISA07', 
    'ISA08',
    'ISA11', 
    'ISA12',
    'ISA14',
    'ISA15',
    'GS08',
    // 'file_counter'
  ];
  modeParamSubscription;

  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private commonService : CommonService
  ) { }

  ngOnInit() {
    

    this.activeShowTab(this.activeTab);
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.X12Id = p.get('id');
      if(this.X12Id){
        this.getX12Data(this.X12Id);
      }
      this.getClearingHouseList();
      this.getISA01List();
      this.getISA03List();
      this.getISA05List();
      this.getISA07List();
      this.getISA14List();
      this.getISA15List();    

    });
  }

  x12Form = this.fb.group({
    id : ['' , []],
    SS1000ANM103 : ['' , [Validators.required,NoWhitespaceValidator()]],
    clearing_house_id : ['' , [Validators.required,NoWhitespaceValidator()]],
    interchange_sender_id : ['' , [Validators.required,NoWhitespaceValidator()]],
    SS1000APer02 : ['' , [Validators.required,NoWhitespaceValidator()]],
    SS1000APer04 : ['' , [Validators.required,NoWhitespaceValidator()]],
    SS1000ANM109 : ['' , [Validators.required,NoWhitespaceValidator()]],
    receiver_name : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA01 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA02 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA03 : ['' , [Validators.required,NoWhitespaceValidator()]],
    security_info : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA05 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA07 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA08 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA11 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA12 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA14 : ['' , [Validators.required,NoWhitespaceValidator()]],
    ISA15 : ['' , [Validators.required,NoWhitespaceValidator()]],
    GS08 : ['' , [Validators.required,NoWhitespaceValidator()]],
    // file_counter : ['' , []],
    ONEISA :  [true , [Validators.required]],
    ANSI5010 :  [true , [Validators.required]],
    is_active :  [true , []],
    
  })
  get form(){
    return this.x12Form.controls;
  }
    
  activeShowTab(tab){
    this.activeTab = tab; 
  }
  checkTabValidation(){

    if(this.isSenderTabInValid()) {
      this.activeTab = 'Sender';
    }
    else if (this.isReceiverTabInValid()){
      this.activeTab = 'Receiver';

    }
  }

  isSenderTabInValid(){
    let status = false;
    var $this = this;
    this.senderTabControls.forEach((element, index) => {
      if($this.x12Form.controls[element].status == "INVALID")
      {
        status=true;
        return false;
      }
    });
    return status;
  }

  isReceiverTabInValid(){
    let status = false;
    var $this = this;
    this.receiverTabControls.forEach((element, index) => {
      if($this.x12Form.controls[element].status == "INVALID")
      {
        status=true;
        return false;
      }
    });
    return status;
  }


  saveX12Setup(){
  this.formSubmitted = true;
  this.checkTabValidation();
  if(this.x12Form.valid){
      var x12PartnerObj = Object.assign({},this.x12Form.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveX12Partner(x12PartnerObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.closeX12();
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
  getX12Data(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getX12PartnerListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.x12Form.patchValue(data);
        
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
        if(response.data){
          this.clearingHouseList = response.data;
          
          if(!this.X12Id)
             this.setDefault_Clearing_House();
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }

  getISA01List(){
    this.settingService.getISA01Lookup({params: {cache: true}}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA01List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }

  getISA03List(){
    this.settingService.getISA03Lookup({params: {cache: true}}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA03List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }
  getISA05List(){
    this.settingService.getISA05Lookup({}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA05List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }

  getISA07List(){
    this.settingService.getISA07Lookup({params: {cache: true}}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA07List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }
  getISA14List(){
    this.settingService.getISA14Lookup({params: {cache: true}}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA14List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }
  getISA15List(){
    this.settingService.getISA15Lookup({params: {cache: true}}).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.ISA15List = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
  }
  setDefault_Clearing_House(){
    var is_default = this.clearingHouseList.filter(p=>p.is_default == true);
      is_default.forEach(element => {
        this.x12Form.controls['receiver_name'].setValue(element.name);
      });
    if(is_default.length > 0){
      this.form.clearing_house_id.setValue(is_default[0].id);
    }
    else{
      this.form.clearing_house_id.setValue(this.clearingHouseList[0].id);
    }
  }
  onChangeClearingHouse(event){
    this.clearingHouseList.forEach(element => {
        if(element.id == event){
          this.x12Form.controls['receiver_name'].setValue(element.name);
        }
      
     
    });

  }

  closeX12(){
    var data = this.shareData.getLocalData('list-x12-setup');
    let listSetting = data?data : {};
    listSetting['id'] = this.X12Id
    this.shareData.setLocalData('list-x12-setup',listSetting);
    this.router.navigate(['setting/application-setup/x12-setup-listing']);
  }

}
