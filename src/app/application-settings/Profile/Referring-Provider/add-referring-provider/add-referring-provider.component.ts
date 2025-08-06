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
  selector: 'app-add-referring-provider',
  templateUrl: './add-referring-provider.component.html',
  styleUrls: ['./add-referring-provider.component.css']
})
export class AddReferringProviderComponent implements OnInit,OnDestroy {
  @Input('popupSettings') popupSettings:any = null;
  @Input('InputFields') InputFields = [];
  @Output('userAdded') userAdded = new EventEmitter<any>();

  addReferringProviderForm:FormGroup;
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
    this.prepareReferringProviderForm();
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
    if(this.addReferringProviderForm){
      // this.addReferringProviderForm.reset();
    }
    let queryParams = {
      params : {id : this.selectedUser}
    }
    this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders('referring',queryParams).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
    if(res['response']['code']==0){
      // debugger
      this.providerData = res['response']['data'][0];
      if(this.providerData['ExternalProvider']){
        this.providerData = this.providerData['ExternalProvider'];
      }
      // console.log("res: fetch user ---- ", this.providerData);
      this.spTitle = this.providerData.specialty_title;
      Object.keys(this.providerData).forEach(key => {
        if(this.addReferringProviderForm.contains(key)){
          this.addReferringProviderForm.get(key).setValue(this.providerData[key]);
        }else if(key == 'phone' || key == 'phonew1' || key == 'fax'){
          this.addReferringProviderForm.get('phoneNumbers').get(key).setValue(this.providerData[key]);
        }
      });
      this.switchTaxType();
      // console.log("on load form --- ",this.addReferringProviderForm);

      this.formSubmitted = this.claimScrubberService.setForInputFields(this.InputFields,this.form,Validators);
    }
    },err=>{});
  }
  prepareReferringProviderForm(){
    this.addReferringProviderForm = this.fb.group({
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
      zip: ['', {validators:[Validators.minLength(5),Validators.maxLength(5)],updateOn: 'blur'}],
      state: ['',[]],
      federaltaxid: [''],
      active: [true],
      ssn: [''],
      title: ['',[]],
      suffix: [''],
      streetb: [''],
      type : 'referring',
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
    return this.addReferringProviderForm.controls;
  }

  switchTaxType(){
    let selectedTaxType = this.addReferringProviderForm.get('tax_type').value.toLowerCase();
    let otherType;
    if(selectedTaxType == 'ssn'){
      otherType = 'federaltaxid';
    }else{
      otherType = 'ssn';
      selectedTaxType = 'federaltaxid';
    }
    // console.log("tax type selected",selectedTaxType);
    // this.addReferringProviderForm.get(selectedTaxType).setValidators([Validators.required]);
    // this.addReferringProviderForm.controls[selectedTaxType].updateValueAndValidity();
    // this.addReferringProviderForm.get(otherType).clearValidators();
    // this.addReferringProviderForm.controls[otherType].updateValueAndValidity();
  }
  getSpecialitiesList(event){
    this.loadUserSpecialities();
  }
  saveReferringProvider(){
    console.log("before save",this.addReferringProviderForm.value);
    this.formSubmitted = true;
    if(this.addReferringProviderForm.status == 'INVALID'){
      return false;
    }
    let data = this.addReferringProviderForm.getRawValue();
    data.phone = data.phoneNumbers.phone;
    data.phonew1 = data.phoneNumbers.phonew1;
    data.fax = data.phoneNumbers.fax;
    data.tax_number = data.tax_type.toLowerCase() == 'ssn'?data.ssn:data.federaltaxid;
    delete data.phoneNumbers;
    Object.keys(data).forEach(key => {
      this.providerData[key] = data[key];
    });
    this.ShareData.showHideLoader('show');
    this.providerData['object_response'] = 'true';
    this.SettingService.saveReferringProvider(this.providerData).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      // console.log('res --- added ',response);
      if(response.code==0){
        this.toast.success(response.msg);
        this.formSubmitted = false;
        if(this.view == 'popup'){
          if(this.popupSettings.user){
            var data = {};
            if(response.data['ExternalProvider']){
              data = response.data['ExternalProvider'];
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
          this.router.navigate(['setting/profile/referring-provider']);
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
    this.router.navigate(['/setting/profile/referring-provider'])
  }
}
