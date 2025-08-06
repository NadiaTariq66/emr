import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SettingService } from '../../../../shared/services/setting/setting.service';
import { Observable, of, Subject, merge } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { CommonService, ShareDataService } from '../../../../shared';
import { ToastrService } from 'ngx-toastr';
import { npiValidator, NoWhitespaceValidator } from '../../../../shared/components/validators/custom-validator';
import { Provider } from '../../../../shared/models/Provider';

@Component({
  selector: 'app-add-provider',
  templateUrl: './add-provider.component.html',
  styleUrls: ['./add-provider.component.css']
})
export class AddProviderComponent implements OnInit {
  @Input('view') view:string = 'template';
  @Input('isUser') isUser:boolean = false;
  @Output('userAdded') userAdded = new EventEmitter<any>();
  providerId:any = null;
  constructor(private formBuilder: FormBuilder, private router : Router, private settingService : SettingService, private commonService : CommonService, private toastr: ToastrService , private shareData : ShareDataService) { }

  error_arr = [];
  formSubmitted : boolean = false;
  providerAttached : boolean = false;
  providerList = [];
  providerRoles = [];
  userTypesList = [];
  specialityList = [];
  locationList = [];
  currentProvider;
  providerSelected : boolean = false;
  showInputLoader : boolean = false;
  userRoleLoader : boolean = false;
  ngOnInit() {
    //this.getProviderRolesList();'
    // if(this.popupSettings){
    //   this.selectedUser = this.popupSettings.user;
    //   this.view = 'popup';
    // }else{
    //   this.paramSubscription = this.route.queryParams.subscribe(param=>{
    //     this.selectedUser = param.id;
    //   });
    this.checkUser();
    this.getLocationList();
    this.getUserTypesList();
  }
  checkUser(){
    if(this.view != 'popup'){
      if(this.router.url.indexOf('user') > -1){
        this.isUser = true;
      }else{
        this.isUser = false;
      }
    }
  }
  addProviderForm = this.formBuilder.group({
    srchProviderName: ['',[]],
    srchProvider: ['',[]],
    fname: ['',[Validators.required,NoWhitespaceValidator()]],
    mname: ['',[]],
    lname: ['',[Validators.required,NoWhitespaceValidator()]],
    email:['',[Validators.required , Validators.email,NoWhitespaceValidator()]],
    phone:['',[Validators.required,NoWhitespaceValidator()]],
    user_type: ['',[Validators.required,NoWhitespaceValidator()]],
    provider_role: ['',[Validators.required,NoWhitespaceValidator()]], //id
    upin: ['',[Validators.pattern("^[0-9]*$")]],
    state_license_number: ['',[Validators.pattern("^[0-9]*$")]],
    tax_type: ['EIN',[Validators.required]],
    ein: ['',[Validators.required]],
    ssn: ['',[]],
    npi: ['',[Validators.required , Validators.minLength(10),npiValidator]],
    specialty_id: ['',[Validators.required,NoWhitespaceValidator()]], //id
    cmbBillingLocation: ['',[]],
    billingLocationDetail: ['',[]],
    billing_location: ['',[]],
    billing_location_type: ['',[]],
    cmbPayAddress: ['',[]],
    payAddressDetail: ['',[]],
    pay_to_address: ['',[]],
    pay_to_address_type: ['',[]],
    'provider_types[rendering]': [true,[]],
    'provider_types[billing]': [false,[]],
    'provider_types[payto]': [{value:false , disabled : true},[]],
    'provider_types[supervising]': [false,[]],
     idology : ['',[]]
  });
  get form(){
    return this.addProviderForm.controls;
  }
  beforeSavingProvider(obj){
    if( obj.provider_role.id){
       obj.provider_role = obj.provider_role.id;

    }
    if(obj.specialty_id.id){
     obj.specialty_id = obj.specialty_id.id;

    }
    return obj;

  }
  saveProvider(){
    // console.log('Test:',this.addProviderForm.get('provider_types[rendering]').value);
    console.log(this.addProviderForm.value);
    this.formSubmitted = true;
    if(this.addProviderForm.invalid){

      // if(this.form.fname.hasError('required')){
      //   this.error_arr['fname'] = "First name is required";
      // }else{
      //   this.error_arr['fname'] = "";
        
      // }
      // if(this.form.lname.hasError('required')){
      //   this.error_arr['lname'] = "Last name is required";
      // }else{
      //   this.error_arr['lname'] = "";
        
      // }
      // if(this.form.email.hasError('required')){
      //   this.error_arr['email'] = "Email is required";
      // }else if(this.form.email.hasError('email')){
      //   this.error_arr['email'] = "Invalid Email Address";

      // }else{  
      //   this.error_arr['email'] = "";
        
      // }
      // if(this.form.phone.hasError('required')){
      //   this.error_arr['phone'] = "Phone number is required";
      // }else{
      //   this.error_arr['phone'] = "";
        
      // }
      // if(this.form.user_type.hasError('required')){
      //   this.error_arr['user_type'] = "Invite As is required";
      // }else{
      //   this.error_arr['user_type'] = "";
        
      // }
      // if(this.form.provider_role.hasError('required')){
      //   this.error_arr['provider_role'] = "Provider role is required";
      // }else{
      //   this.error_arr['provider_role'] = "";
        
      // }

      // if(this.form.user_type.value!=''){
      //   if(this.form.upin.hasError('pattern')){
      //     this.error_arr['upin'] = "Upin must be digits only";
      //   }else{
      //     this.error_arr['upin'] = "";
          
      //   }
      //   if(this.form.state_license_number.hasError('pattern')){
      //     this.error_arr['state_license_number'] = "State license number must be digits only";
      //   }else{
      //     this.error_arr['state_license_number'] = "";
          
      //   }
      //   if(this.form.tax_type.hasError('required')){
      //     this.error_arr['tax_type'] = "Tax type is required";
      //   }else{
      //     this.error_arr['tax_type'] = "";
          
      //   }
      //   if(this.form.ein.hasError('required')){
      //     this.error_arr['ein'] = "Ein is required";
      //   }else{
      //     this.error_arr['ein'] = "";
          
      //   }
      //   if(this.form.ssn.hasError('required')){
      //     this.error_arr['ssn'] = "SSN is required";
      //   }else{
      //     this.error_arr['ssn'] = "";
          
      //   }
      //   if(this.form.npi.hasError('required')){
      //     this.error_arr['npi'] = "Npi is required";
      //   }else if(this.form.npi.hasError('minlength')){
      //     this.error_arr['npi'] = "Npi must be exactly 10 digits";
      //   }else if(this.form.npi.hasError('pattern')){
      //     this.error_arr['npi'] = "Invalid NPI";
      //   }else{
      //     this.error_arr['npi'] = "";
          
      //   }
      // }
     console.log('Add Provider:',this.addProviderForm);
    }else{
      this.formSubmitted = false;
      var obj = Object.assign(this.addProviderForm.value);
      obj = this.beforeSavingProvider(obj);
      console.log('ProviderForm:',obj);
      //Show Loader
      this.shareData.showHideLoader('show');
      this.settingService.saveProviderByInvitation(obj).subscribe(res=>{
        var response = res['response'];
        //Show Loader
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          //console.log('Save Provider By Invitation:',response);
          this.toastr.success('Invitation sent successfully to the provider');
          if(this.view == 'popup'){
            this.userAdded.emit({userAdded:true});
          }else{
            this.router.navigate(['/setting/profile/providers']);
          }
          
        }else{
          this.toastr.error(response.msg);

        }
      },err=>{
       this.shareData.showHideLoader('hide');
        this.toastr.error(err.message);
        console.log('Err Occured while saving provider:',err);
      });
    }
  }
  changeTaxType(taxVal){
    if(taxVal=="EIN"){
      this.addProviderForm.get('ein').setValidators([Validators.required]);
      this.addProviderForm.get('ein').setErrors({required : true});
      this.addProviderForm.get('ssn').clearValidators();

      this.addProviderForm.get('ein').updateValueAndValidity();
      this.addProviderForm.get('ssn').updateValueAndValidity();


    }
    else if(taxVal=="SSN"){
      this.addProviderForm.get('ssn').setValidators([Validators.required]);
      this.addProviderForm.get('ssn').setErrors({required : true});
      this.addProviderForm.get('ein').clearValidators();

      this.addProviderForm.get('ein').updateValueAndValidity();
      this.addProviderForm.get('ssn').updateValueAndValidity();

    }
    else if(taxVal==""){
      this.addProviderForm.get('ein').clearValidators();
      this.addProviderForm.get('ssn').clearValidators();
      this.addProviderForm.get('ein').updateValueAndValidity();
      this.addProviderForm.get('ssn').updateValueAndValidity();
    }

  }
  changeBillingAddress(id){
    if(id!=""){
      this.locationList.forEach(loc=>{
        if(loc.id==id){
          this.form.billingLocationDetail.setValue(loc.address1+' '+loc.address2+' '+loc.city+' '+loc.state+' '+loc.zip);
          this.form.billing_location.setValue('');
          this.form.billing_location_type.setValue('');
         // this.form.billingLocationDetail.disable();

        }
      })

    }else{
   
        this.form.billingLocationDetail.setValue('');
        this.form.billing_location.setValue('');
        this.form.billing_location_type.setValue('');

    }
  }
  changePayToAddress(id){
    if(id!=""){
      this.locationList.forEach(loc=>{
        if(loc.id==id){
          this.form.payAddressDetail.setValue(loc.address1+' '+loc.address2+' '+loc.city+' '+loc.state+' '+loc.zip);
          this.form.pay_to_address.setValue('');
          this.form.pay_to_address_type.setValue('');
         // this.form.payAddressDetail.disable();

        }
      })
    }else{
     
      this.form.payAddressDetail.setValue('');
      this.form.pay_to_address.setValue('');
      this.form.pay_to_address_type.setValue('');

    }

  }
  getProviderListByName(providerKeyword){
    this.showInputLoader = true;
    var result= this.settingService.getProvidersByUsername({
      params:{
      username : providerKeyword,
      referrer: 'pms',
      page: '1',
      start: 0,
      limit: 25,
      provider : 1
    }});
    return result.pipe(map(res=>{
    this.showInputLoader = false;

      this.providerList = res['response']['data'];
      return res['response']['data']
    }))

  }
  searchProvider = (text$: Observable<string>) =>
  
  text$.pipe(
    debounceTime(200),
    distinctUntilChanged(),
    switchMap(term =>term.length<3?[]:this.getProviderListByName(term)
  //     this.providerList.length!=0 && this.providerList.filter(p=>p.fname.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?
  //     of(this.providerList.filter(p=>p.fname.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
  // term==""?of(this.providerList):this.getProviderListByName(term)
  )
  )
  formatter = (x) =>{
    if(x){
      //Provider Search Formatter
      if(x.user_type_title){
        console.log('Inside Formatter:',this.addProviderForm.value);
        return "";
      }else if(x.title){
        return  x.title;
      }else{
        return  x;
      }
    }
    return "";
  } 

  getProviderRolesList(uid){
    var paramsObj = {
      params : {
      referrer: 'pms',
      user_type_id: uid,
      page: 1,
      start: 0,
      limit: 100
      }
    }
    this.userRoleLoader = true;
    this.settingService.getProviderRoles(paramsObj).subscribe(res=>{
      var response = res['response'];
      this.userRoleLoader = false;

      if(response.code==0){
        if(response.data){
          this.providerRoles = response.data;
        }
      } 
    },err=>{
      this.userRoleLoader = false;

    });
  }
  changeUserType(userId){
    this.getProviderRolesList(userId);
  }
  getUserTypesList(){
    var paramsObj = {
      params : {
      referrer: 'pms',
      include_admin: 1,
      page: 1,
      start: 0,
      limit: 20
      }
    }
    this.settingService.getUserTypesList(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var arr = response.data;
          for(let i=0;i<arr.length;i++){
            if(arr[i].title=='Provider'){
              this.userTypesList.push(arr[i]);
              break;
            }

          }
          
        } 
      }else{
      this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
    });
  }
  getSpecialityListLookup(keyword){
    var paramsObj = {params : {
      referrer: 'pms',
      page: 1,
      start: 0,
      limit: 2000,
    }};
    
    paramsObj.params['keyword'] = keyword;
    var result = this.commonService.getAllSpecialities(paramsObj);
    
    return result.pipe(map(res=>{
      //this.specialityList = res['response']['data'];
      return res['response']['data']
    }))
  }
  getUserSpecialityList(uid){
    var paramsObj = {params : {
      referrer: 'pms',
      page: 1,
      start: 0,
      limit: 2000,
    }};
    
    paramsObj.params['user_id'] = uid;
    this.commonService.getUserSpecialities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.specialityList = [];
        res['response']['data'].forEach(element => {
          this.specialityList.push(element.specialty_id_dictionary);
        });
        // console.log('Sp List:',this.specialityList);
      }
    });
    
  }
  getLocationList(){
    var paramObj = {params : {
      referrer: 'pms',
      response: 'detailed',
      page: 1,
      start: 0,
      limit: 1000
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.locationList = response.data;
        }
      }
    });
  }

  provider_role_focus$ = new Subject<string>();
    providerRoleSearch = (text$: Observable<string>) =>{
    const debouncedText$ = text$.pipe(debounceTime(200),distinctUntilChanged());
    const inputFocus$ = this.provider_role_focus$;
    return merge(debouncedText$, inputFocus$).pipe(
      map(term => (term === '' ? this.providerRoles
        : this.providerRoles.filter(v => v.title.toLowerCase().indexOf(term.toLowerCase()) > -1)).slice(0, 10))
    );
  }
  changeBillingCheck(){
    if(this.addProviderForm.get('provider_types[billing]').value==true){
      this.addProviderForm.get('provider_types[payto]').setValue(true);
      this.addProviderForm.get('provider_types[payto]').enable();
    }else{
      this.addProviderForm.get('provider_types[payto]').setValue(false);
      this.addProviderForm.get('provider_types[payto]').disable();


    }

  }

   //Type Ahead function for Provider Search
  //  searchSpeciality = (text$: Observable<string>) =>
  //  text$.pipe(
  //    debounceTime(200),
  //    distinctUntilChanged(),
  //    switchMap(
  //      term => term.length < 3 ? [] : this.specialityList.length!=0 && this.specialityList.filter(p=>p.title.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.specialityList.filter(p=>p.title.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,2000)):
  //  term==""?of(this.specialityList):this.getSpecialityListLookup(term))
  //  )

  search_speciality_focus$ = new Subject<string>();
  searchSpeciality = (text$: Observable<string>) =>{
  const debouncedText$ = text$.pipe(debounceTime(200),distinctUntilChanged());
  const inputFocus$ = this.search_speciality_focus$;
  return merge(debouncedText$, inputFocus$).pipe(
    switchMap(term => ( term === '' && this.specialityList.length!=0 ? 
    of(this.specialityList)
      : (term!='' && this.specialityList.length!=0)?
        of(this.specialityList.filter(v => v.title.toLowerCase().indexOf(term.toLowerCase()) > -1))
      : this.specialityList.length==0 && (term=='' || term.length>2) ?
        this.getSpecialityListLookup(term):[]))
  );
}






   selectProvider(provider){
    //this.addProviderForm.reset();
    //var renderObj = new Provider('','','','','','','','','','','','','','','','','','','','','','');
    this.formSubmitted = false;
    var renderObj = new Provider();
    this.addProviderForm.patchValue(renderObj);
    this.addProviderForm.patchValue(provider);
    this.providerId = provider.id;
    this.addProviderForm.get('provider_types[rendering]').setValue(true);
    this.addProviderForm.get('provider_types[billing]').setValue(false);
    this.addProviderForm.get('cmbBillingLocation').setValue('');
    this.addProviderForm.get('billingLocationDetail').setValue('');
    this.addProviderForm.get('cmbPayAddress').setValue('');
    this.addProviderForm.get('payAddressDetail').setValue('');
    // console.log('SelectProvider:',provider);

    // console.log('Populating Provider:',provider);
    // console.log('Populating Provider Form:',this.addProviderForm.value);
    this.providerAttached = true;
    this.getProviderRolesList(provider.user_type);
    // this.getUserSpecialityList(localStorage.getItem('user_id'));

    this.providerSelected = true;
    this.currentProvider = provider;
    //console.log('Selecting Pro:',provider)

    this.addProviderForm.get('srchProvider').setValue(provider.id);
    // this.addProviderForm.get('srchProviderName').reset();
   // console.log('Selecting:',this.addProviderForm.value)
   }
  cancelAddProvider(){
    if(this.view != 'popup'){
      let endpoint = this.isUser?'users':'providers';
      console.log('endpoint',this.isUser,endpoint);
      this.router.navigate(['setting/profile/'+endpoint]);
    }
  }
  clearLookup(val,instanceRef,controlName,ctrlIDName=''){
      
    setTimeout(() => {
      var value = this.addProviderForm.controls[controlName].value;
      
      if(typeof(value)=='object'){
        //this.addProviderForm.controls[controlName].setValue('');
        
      }else if((typeof value=='string'||typeof value=='undefined') && this.addProviderForm.controls[controlName].dirty){
        
        instanceRef.dismissPopup();
        this.addProviderForm.controls[controlName].setValue('');
        if(ctrlIDName!=''){
          this.addProviderForm.controls[ctrlIDName].setValue('');

        }
       // this.companiesList = [];
        //this.clearAddressList.emit();
      }
    }, 200); 
  }
  clearAddProviderLookup(val,instanceRef,controlName,ctrlIDName=''){
      
    setTimeout(() => {
      var value = this.addProviderForm.controls[controlName].value;
      
      if(typeof(value)=='object'){
        this.addProviderForm.controls[controlName].setValue('');
        
      }else if((typeof value=='string'||typeof value=='undefined') && this.addProviderForm.controls[controlName].dirty){
        
        instanceRef.dismissPopup();
        this.addProviderForm.controls[controlName].setValue('');
      }
    }, 200); 
  }

  clearProvider(){
    console.log('Clear Pro:',this.addProviderForm.value);
    this.providerSelected = false;
    this.addProviderForm.reset();
    var renderObj = new Provider();
    this.addProviderForm.patchValue(renderObj);
    this.providerId = null;
    this.addProviderForm.get('provider_types[rendering]').setValue(true);
    this.addProviderForm.get('provider_types[billing]').setValue(false);
    this.addProviderForm.get('cmbBillingLocation').setValue('');
    this.addProviderForm.get('billingLocationDetail').setValue('');
    this.addProviderForm.get('cmbPayAddress').setValue('');
    this.addProviderForm.get('payAddressDetail').setValue('');
    this.addProviderForm.get('payAddressDetail').setValue('');
    this.formSubmitted = false;
  }
  clearKeywordSearch(form , ctrlName){
    form.get(ctrlName).setValue('');
    // this.addProviderForm.get('srchProviderName').setValue('');
  }
}

