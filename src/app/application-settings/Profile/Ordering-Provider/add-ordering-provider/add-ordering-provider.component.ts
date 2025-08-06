import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { 
  CommonService, 
  SettingService, 
  CommonSearchService, 
  groupValidator, 
  npiValidator,
  ShareDataService 
} from '../../../../shared';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';

@Component({
  selector: 'app-add-ordering-provider',
  templateUrl: './add-ordering-provider.component.html',
  styleUrls: ['./add-ordering-provider.component.css']
})
export class AddOrderingProviderComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = null;
  @Input('InputFields') InputFields = [];
  @Input('type') type:string = 'ordering';
  @Output('userAdded') userAdded = new EventEmitter<any>();

  addOrderingProviderForm:FormGroup;
  formSettings:any = {};
  private user_id;
  formSubmitted:boolean = false;
  providerData:any = {};
  paramSubscription:any;
  selectedUser:string = "";
  view:string = 'template';
  selectedSpeciality: any = {
    user_id:'',
    title:''
  };
  spTitle:string;
  zipStateFields:any = {};
  showZipLoader:boolean = false;
  listSettingFlag = false;
  constructor(
    public fb:FormBuilder,
    public CommonService: CommonService,
    public SettingService: SettingService,
    public router: Router,
    public route: ActivatedRoute,
    public searchService:CommonSearchService,
    public toast: ToastrService,
    public ShareData: ShareDataService,
    private claimScrubberService : ClaimScrubberService
  ) { }

  ngOnInit() {
    if(this.popupSettings){
      this.type = this.popupSettings.type;
      this.selectedUser = this.popupSettings.user;
      this.view = 'popup';
    }else{
      this.paramSubscription = this.route.queryParams.subscribe(param=>{
        this.selectedUser = param.id;
      });
    }
    // console.log("selected user",this.selectedUser,"popup settings",this.popupSettings);
    this.user_id = localStorage.getItem('user_id');
    this.selectedSpeciality.user_id = this.user_id;
    this.prepareOrderingProviderForm();
    if(this.selectedUser && this.selectedUser != ""){
      this.fetchUser();
    }
  }
  ngOnDestroy(){
    if(this.paramSubscription){
      this.paramSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  loadUserSpecialities(){
    let data = {
      params:{user_id:this.user_id}
    }
    this.ShareData.showHideLoader('show');
    this.CommonService.getUserSpecialities(data).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.formSettings.specialities = response.data || [];
      }
    },err=>{});
  }
  fetchUser(){
    if(this.addOrderingProviderForm){
      // this.addOrderingProviderForm.reset();
    }
    let queryParams = {
      params : {id : this.selectedUser, type : this.type}
    }
    this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders('ordering',queryParams).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      
    if(res['response']['code']==0){
      // debugger
      this.providerData = res['response']['data'][0];
      // console.log("res: fetch user ---- ", this.providerData);
      this.spTitle = this.providerData.specialty_title;
      Object.keys(this.providerData).forEach(key => {
        if(this.addOrderingProviderForm.contains(key)){
          this.addOrderingProviderForm.get(key).setValue(this.providerData[key]);
        }else if(key == 'phone' || key == 'phonew1' || key == 'fax'){
          this.addOrderingProviderForm.get('phoneNumbers').get(key).setValue(this.providerData[key]);
        }
      });
      this.switchTaxType();
      // console.log("on load form --- ",this.addOrderingProviderForm);

      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
    }
    },err=>{});
  }
  prepareOrderingProviderForm(){
    this.addOrderingProviderForm = this.fb.group({
      fname: ['',[Validators.required,NoWhitespaceValidator()]],
      lname: ['',[Validators.required,NoWhitespaceValidator()]],
      tax_type: ['SSN'],
      npi: ['',[Validators.required , Validators.minLength(10),npiValidator,NoWhitespaceValidator()]],
      specialty_id: ['',[]],
      email: ['',[ Validators.email]],
      street: ['',[]],
      // Validators.required,NoWhitespaceValidator()
      city: ['',[]],
      // Validators.required,NoWhitespaceValidator()
      // Validators.required
      zip: ['', {updateOn: 'blur'}],
      state: ['',[]],
      federaltaxid: [''],
      active: [true],
      ssn: [''],
      title: ['',[]],
      suffix: [''],
      streetb: [''],
      type : [''],
      phoneNumbers:this.fb.group({
        phone: [''],
        phonew1: [''],
        fax: [''],
      },{})
      // validator: groupValidator
      }
    );
    this.zipStateFields = [
      {name:'zip',label:'Zip'},
      {name:'state',label:'State'},
      {name:'city',label:'City'},
    ]
  }

  get form(){
    return this.addOrderingProviderForm.controls;
  }

  switchTaxType(){
    let selectedTaxType = this.addOrderingProviderForm.get('tax_type').value.toLowerCase();
    let otherType;
    if(selectedTaxType == 'ssn'){
      otherType = 'federaltaxid';
    }else{
      otherType = 'ssn';
      selectedTaxType = 'federaltaxid';
    }
    // console.log("tax type selected",selectedTaxType);
    // this.addOrderingProviderForm.get(selectedTaxType).setValidators([Validators.required]);
    // this.addOrderingProviderForm.controls[selectedTaxType].updateValueAndValidity();
    // this.addOrderingProviderForm.get(otherType).clearValidators();
    // this.addOrderingProviderForm.controls[otherType].updateValueAndValidity();
  }
  getSpecialitiesList(event){
    this.loadUserSpecialities();
  }
  saveOrderingProvider(){
    console.log("before save",this.addOrderingProviderForm.value);
    this.formSubmitted = true;
    if(this.addOrderingProviderForm.status == 'INVALID'){
      return false;
    }
    let data = this.addOrderingProviderForm.getRawValue();
    data.phone = data.phoneNumbers.phone;
    data.phonew1 = data.phoneNumbers.phonew1;
    data.fax = data.phoneNumbers.fax;
    data.tax_number = data.tax_type.toLowerCase() == 'ssn'?data.ssn:data.federaltaxid;
    delete data.phoneNumbers;
    data['type'] = this.type;
    Object.keys(data).forEach(key => {
      this.providerData[key] = data[key];
    });
    this.ShareData.showHideLoader('show');
    this.providerData['object_response'] = 'true';
    this.SettingService.saveOrderingProvider(this.providerData).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      // console.log('res --- added ',response);
      if(response.code==0){
        let msg = this.type=='ordering'?'Ordering':this.type=='operating'?'Operating':'Other Operating'; 
        if(this.selectedUser) {
          this.toast.success(msg + ' Provider updated Successfully.');
        }else {
          this.toast.success(msg + ' Provider added Successfully.');
        }
        
        this.formSubmitted = false;
        if(this.view == 'popup'){
          if(this.popupSettings.user){
            var data = {};
            if(response.data['OrderingProvider']){
              data = response.data['OrderingProvider'];
            }else{
              data = response.data;
            }
            if(!data['name']){
              data['name'] = data['fname']+' '+data['lname'];
            }
            this.popupSettings.userObj = data;
          }
          this.userAdded.emit({
            data:this.popupSettings,
            InputFields:this.InputFields
          });
          if(this.popupSettings.modalAdd){
            this.popupSettings.modalAdd.close();
          }
        }else{
          this.router.navigate(['setting/profile/ordering-provider']);
        }
      }
    },err=>{});
  }
  
  closeForm(){
    this.listSettingFlag = true;
    var data = this.ShareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.selectedUser;
    this.ShareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['/setting/profile/ordering-provider'])
  }

}
