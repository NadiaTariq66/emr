import { Component, OnInit , ViewEncapsulation, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
// import { UserService } from '../shared/services/user/user.service';
import { User } from '../shared/models/User';
import { CommonService, ShareDataService } from '../shared';
import { NgbModal, NgbDateParserFormatter, NgbDate, NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { RequestCache } from '../shared/services/request-cache.service';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {

  modeParamSubscription;
  token=null;
  currentPracticeId=null;
  toggle: boolean = false;
  @ViewChild('billingEnabledPracticePopup') billingEnabledPracticePopupRef : ElementRef<any>;
  constructor(
    private authService : AuthService , 
    private formBuilder: FormBuilder , 
    private toastr: ToastrService ,
    private router : Router ,
    private commonService : CommonService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private calenderService : NgbCalendar,
    private route : ActivatedRoute,
    private cache : RequestCache
    ) {
  }

  ngOnInit() {
    let paramObj = {
      params : {
        practice_id : null,
        isformatedResponse : 'false'
      }
    }
    this.shareData.showHideLoader('show');
    this.authService.getOrganizationSettings(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        localStorage.setItem("organization_configs",JSON.stringify(response.data))
        this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
          this.token = p.get('token');
          this.currentPracticeId = p.get('practice_id');
          if(p.get("organization")){
            localStorage.setItem('practice_code',p.get("organization"));
          }
          if(this.token)
             this.getUserProfile();
        });
      }else{
        this.toastr.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);
    })
    

  }
  response : any;
  user : User;
  errorMessage : String;
  practiceName : string = "";
  roleName : string = "";
  popupReference;
  warningPopupRef;
  providerObj;
  ngbDate : NgbDate;
  is2FAEnabled : boolean = false;
  @ViewChild('joinPracticePopup') joinPracticePopupRef : ElementRef;
  @ViewChild('successPopup') successPopupRef : ElementRef;
  @ViewChild('rejectPopup') rejectPopupRef : ElementRef;
  @ViewChild('pwdExpiryPopup') pwdExpiryPopup : ElementRef;
  @ViewChild('expiryWarningPopup') expiryWarningPopup : ElementRef;
  form = this.formBuilder.group({
    username : ['' , [Validators.required]],
    password : ['' , [Validators.required]],
    practice_code : ['',[]]
  });
  two_factor_form = this.formBuilder.group({
    two_factor_auth_code : ['',Validators.required],
    two_factor_auth_id : ['',Validators.required],
    two_factor_auth_type : ['',[]]
  });
  expiryForm = this.formBuilder.group({
    old_password : ['' , [Validators.required]],
    new_password : ['' , [Validators.required]],
    repeat_password : ['' , [Validators.required]],
  });
  expiryError  :boolean = false;
  expiryFormSubmitted :boolean = false;
  get loginForm(){
    return this.form.controls;
  }
  get exForm(){
    return this.expiryForm.controls;
  }
  openReset(popRef){
  this.popupReference = this.modalService.open(popRef);
  }
  changePassword(){
    this.expiryFormSubmitted = true;
    if(this.expiryForm.valid){
      this.expiryError = false;
      if(this.expiryForm.get('new_password').value!=this.expiryForm.get('repeat_password').value){
        this.expiryError = true;
        return;
      }
      this.shareData.showHideLoader('show');
      let postData = Object.assign({},this.expiryForm.value);
      delete postData['repeat_password'];
      let global_params : any = {tz:true}
     
      postData['token'] = this.user.token;
      postData['qb_id'] = this.user['qb_id'];
      postData['global_params'] = global_params;
      
      this.authService.changePassword(postData).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toastr.success(response.msg);
          this.popupReference.close();
        }else if(response.code==-1){
          this.toastr.error(response.msg);

        }
      })
    }
  }
  loginSubmitted = false;
  onSubmit(){
    if(this.form.valid){
      let practice_code = this.form.get('practice_code').value;
      if(practice_code){
        practice_code = practice_code.toLowerCase();
      }
      localStorage.setItem('practice_code',practice_code);
      this.errorMessage='';
      
      let tz = String(new Date().getTimezoneOffset());
      var obj = {from_mobile:1,timezone : tz,  device_login:'WEB', practice_id : null};
      obj['username']=this.form.value.username;
      obj['password']=this.form.value.password;
      let paramObj = {
        params : {
          practice_id : null
        }
      }
      if (this.loginSubmitted) return; 
      this.loginSubmitted = true;
      this.shareData.showHideLoader('show');
      this.authService.loginUser(obj,paramObj).subscribe(res=>{
        let response = res['response'];
        if(response['data'] && response['data']['two_factor_auth_enabled']){
          this.shareData.showHideLoader("hide");
          this.two_factor_form.get('two_factor_auth_id').setValue(response['data']['two_factor_auth_id']);
          this.two_factor_form.get('two_factor_auth_type').setValue(response['data']['two_factor_auth_type']);
          this.is2FAEnabled = true;
          this.form.reset();
          this.loginSubmitted = false;
        }else{
          this.response = res['response'];
          this.fill_object();
        }
      },err=>{
        this.loginSubmitted = false;
        console.log('Inside Ere:',err);
        this.shareData.showHideLoader('hide');
        if(err.message){
         this.toastr.error(err.message);

        }else if(err){
         this.toastr.error(err);

        }
      });

    }else{
      if(this.loginForm.username.errors||this.loginForm.password.errors){
        this.errorMessage = "Please provide both Username and Password";
      }
    }
    
    
  }
  onSubmit2FA(){
    if(this.two_factor_form.valid){
      this.errorMessage='';
      let tz = String(new Date().getTimezoneOffset());
      var obj = {from_mobile:1,timezone : tz,  device_login:'WEB',practice_id : null};
      obj['two_factor_auth_code']=this.two_factor_form.value.two_factor_auth_code;
      obj['two_factor_auth_id']=this.two_factor_form.value.two_factor_auth_id;
      this.shareData.showHideLoader('show');

      let paramObj = {
        params : {
          practice_id : null
        }
      }
      this.authService.loginUser(obj,paramObj).subscribe(res=>{
        this.response = res['response'];
        this.fill_object();
      },err=>{
        console.log('Inside Ere:',err);
        this.shareData.showHideLoader('hide');
        if(err.message){
         this.toastr.error(err.message);

        }else if(err){
         this.toastr.error(err);

        }
      });

    }else{
      if(this.two_factor_form.get('two_factor_auth_code').errors){
        this.errorMessage = "Please provide OTP";
      }
    }
  }

  fill_object(token=null){

    if(this.response.code==-1){
      this.shareData.showHideLoader('hide');

      this.errorMessage = this.response.msg;
      this.loginForm.password.reset();
      this.loginSubmitted = false;

    }else if(this.response.code==-2){
      this.shareData.showHideLoader('hide');
      this.errorMessage = this.response.msg;
      this.loginSubmitted = false;
    }else{
      this.user = this.response.data['User'];
      if(this.response.data['UserType'] && this.response.data['UserType'].length > 0)
      {
        this.user.user_type_title = this.response.data['UserType'].map(p=>p.user_type_title).join(',');
      }

      this.user.token = token ? token : this.user.token; 

      let date : any = new Date();
      const currentDate: NgbDate = new NgbDate(date.getFullYear(), date.getMonth()+1, date.getDate());
      let expiryDate = null;
      let alarmDate = null;
      if(this.user['pwd_expiration_date']!='0000-00-00'){
        let exDate = new Date(this.user['pwd_expiration_date']);
        expiryDate = {year :exDate.getFullYear(),month:exDate.getMonth()+1,day : exDate.getDate()};

        let aDate = new Date(this.user['pwd_expiration_date']);
        aDate.setDate(aDate.getDate()-8);
        alarmDate = {year :aDate.getFullYear(),month:aDate.getMonth()+1,day : aDate.getDate()};

      }
      
      //Check For Password Expiry Date
      if(expiryDate == "0000-00-00"){
        this.shareData.showHideLoader('hide');
        this.popupReference = this.modalService.open(this.pwdExpiryPopup);
        this.toastr.error('Your password is expired. Please reset your password to continue');
        this.popupReference.result.then(res=>{
          this.expiryFormSubmitted = false;
          this.expiryForm.reset();
        });
        this.loginSubmitted = false;
        return;
      }else if(currentDate.after(expiryDate)){
        this.shareData.showHideLoader('hide');
        this.toastr.error('Your password is expired. Please reset your password to continue');

        this.popupReference = this.modalService.open(this.pwdExpiryPopup);
        this.popupReference.result.then(res=>{
          this.expiryFormSubmitted = false;
          this.expiryForm.reset();
        });
        this.loginSubmitted = false;
        return;
      }
      let raisePasswordAlarm = false;

      if(( currentDate.after(alarmDate) || currentDate.equals(alarmDate)) && (currentDate.before(expiryDate) || currentDate.equals(expiryDate))){
        raisePasswordAlarm = true;
      }
      localStorage.setItem('access_token' , token ? token : this.user.token);

      if(this.currentPracticeId)
         localStorage.setItem('current_practice_id' , this.currentPracticeId);
      else if(this.user.practice){
        localStorage.setItem('default_practice_id' , this.user.practice.id);
        localStorage.setItem('current_practice_id' , this.user.practice.id);
      }
      
      

      //Check for newly invited user to join practice
      if(this.user && this.user['invite_status'] && this.user['invite_status']['join_practice']>0 && this.user['invite_status']['practices_count']==0){

        var paramObj = {params:{
          id : this.user['invite_status']['join_practice'],
        }}
        this.shareData.showHideLoader('hide');
        this.commonService.getUserInvitationDetails(paramObj).subscribe(res=>{
          var response= res['response'];
          this.loginSubmitted = false;
          if(response.code==0){
            if(response.data){
              if(response.data.extra_data){
                this.providerObj = response.data;

                this.practiceName = response.data.extra_data['practice_name'];
                this.roleName =  response.data.extra_data['role_name'];
                this.modalService.open(this.joinPracticePopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(resp=>{
                  if(resp=='join_practice'){
                    this.commonService.updateInvitationData(
                      {id: response.data.id,
                      status: 'accept'}).subscribe(inviteRes=>{
                      var response = inviteRes['response'];
                      if(response.code==0){
                       

                        localStorage.setItem('access_token' , this.user.token);
                        localStorage.setItem('fname' , this.providerObj.extra_data.fname);
                        localStorage.setItem('lname' , this.providerObj.extra_data.lname);
                        localStorage.setItem('is_admin' , 'false');
                        localStorage.setItem('is_practice_admin' , 'false');
                        localStorage.setItem('user_id' ,this.providerObj.sender_id);
                        localStorage.setItem('default_practice_id' , this.providerObj.practice_id);
                        localStorage.setItem('current_practice_id' , this.providerObj.practice_id);
                        localStorage.setItem('current_location_id','');
                        localStorage.setItem('login_user_type_title','');
                        localStorage.setItem('user_type','');
                        localStorage.setItem('ethizo_biller',this.user['ethizo_biller']);
                        
                       
                        this.modalService.open(this.successPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
                          if(res=='dashboard'){
                            this.router.navigate(['/user']);
                            if(raisePasswordAlarm){
                              this.warningPopupRef = this.modalService.open(this.expiryWarningPopup);
                            }
                          }
                        });


                      }
                    });
                  }else if(resp=='no_thanks'){
                    this.commonService.updateInvitationData(
                      {id: response.data.id,
                      status: 'reject'}).subscribe(inviteRes=>{
                      var response = inviteRes['response'];
                      if(response.code==0){
                        localStorage.clear();
                        this.modalService.open(this.rejectPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
                        


                      }
                    });


                  }else{
                    localStorage.clear();
                  }
                })
              }
            }
          }
        },err=>{
          this.loginSubmitted = false;
        });
      }else{
        this.shareData.showHideLoader('hide');
        localStorage.setItem('fname' , this.user.fname);
        localStorage.setItem('lname' , this.user.lname);
        localStorage.setItem('is_admin' , this.user.is_admin);
        localStorage.setItem('is_practice_admin' , this.user.is_practice_admin);
        localStorage.setItem('user_id' , this.user.id);
        localStorage.setItem('user_type' , this.user.user_type);
        localStorage.setItem('login_user_type_title' , this.user.user_type_title);

        if(this.currentPracticeId)
           localStorage.setItem('current_practice_id' , this.currentPracticeId);
        else if(this.user.practice){
          localStorage.setItem('default_practice_id' , this.user.practice.id);
          localStorage.setItem('current_practice_id' , this.user.practice.id);
        }
        localStorage.setItem('current_location_id','');
        localStorage.setItem('logged_user_data',JSON.stringify(this.user));
        localStorage.setItem('ethizo_biller',this.user['ethizo_biller']);
        let paramObj = {params : {}};
        if(!this.user.is_admin){
          paramObj.params = {
            'page' :'1',
            'start' : '0',
            'limit' : '1000',
            'user_id' : this.user.id,
            'response' : 'list',
            'is_billing' : true
         }
        }else{
          paramObj.params = {
            'is_billing' : true
          }
        }
        this.shareData.showHideLoader('show');
        this.commonService.getPracticeListing(paramObj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            let practiceArr = response['data']['practices'];
            let isBilledPractices = [];
            if(practiceArr && practiceArr.length>0){
              isBilledPractices = practiceArr.filter(function(practice){
                return (practice.is_billing == true && practice['is_billing_disable'] == false);
              });
              let practice_id = localStorage.getItem('current_practice_id');
              if(practice_id && isBilledPractices && isBilledPractices.length>0){
                let billedPracticeExist : boolean = false;
                for(let i=0;i<isBilledPractices.length;i++){
                  if(practice_id == isBilledPractices[i]['id']){
                    localStorage.setItem('current_practice_id',isBilledPractices[i].id);
                    localStorage.setItem('default_practice_id',isBilledPractices[i].id);
                    localStorage.setItem('access_token' , this.user.token);
                    billedPracticeExist = true;
                    this.router.navigate(['/user']);
                    if(raisePasswordAlarm){
                      this.warningPopupRef = this.modalService.open(this.expiryWarningPopup);
                    }
                    this.loginSubmitted = false;
                    break;
                  }
                }
                if(!billedPracticeExist){
                  localStorage.setItem('current_practice_id',isBilledPractices[0].id);
                  localStorage.setItem('default_practice_id',isBilledPractices[0].id);
                  localStorage.setItem('access_token' , this.user.token);
                  this.router.navigate(['/user']);
                  if(raisePasswordAlarm){
                    this.warningPopupRef = this.modalService.open(this.expiryWarningPopup);
                  }
                  this.loginSubmitted = false;
                }
              }else if(isBilledPractices && isBilledPractices.length>0){
                localStorage.setItem('current_practice_id',isBilledPractices[0].id);
                localStorage.setItem('default_practice_id',isBilledPractices[0].id);
                localStorage.setItem('access_token' , this.user.token);
                this.router.navigate(['/user']);
                if(raisePasswordAlarm){
                  this.warningPopupRef = this.modalService.open(this.expiryWarningPopup);
                }
                this.loginSubmitted = false;
              }else{
                this.loginSubmitted = false;
                this.openBillingDisableWarningPopup();
              }
            }else{
              this.loginSubmitted = false;
              this.openBillingDisableWarningPopup();
            }
          }else{
            this.toastr.error(response.msg);
            this.loginSubmitted = false;
          }
        },err=>{
          this.loginSubmitted = false;
          this.toastr.error(err.message);
          this.shareData.showHideLoader('hide');
        })
      }
    }
  }

getUserProfile(){

      var paramObj = {
        params : {
          token : this.token,
        }
      }

      this.shareData.showHideLoader('show');
      this.authService.getUserProfile(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        this.response = res['response'];
        this.fill_object(this.token);

      },err=>{
        console.log('Inside Ere:',err);
        this.shareData.showHideLoader('hide');
        if(err.message){
         this.toastr.error(err.message);

        }else if(err){
         this.toastr.error(err);

        }
      });
  }

  openChangePasswordPopup(popupRef){
    if(this.warningPopupRef){
      this.warningPopupRef.close();
      this.popupReference = this.modalService.open(popupRef);
    }
  }
  changeType(input_field_password){
    this.toggle = !this.toggle;
    if(input_field_password.type=="password")
      input_field_password.type = "text";
    else
      input_field_password.type = "password";

  }
  openBillingDisableWarningPopup(){
    this.modalService.open(this.billingEnabledPracticePopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='ok'){
        this.logout();
        return;
      }
    });
  }
  logout(){
    this.cache.resetCache();
    localStorage.clear();
    this.shareData.resetActiveItems();
    this.authService.logoutUser().subscribe(res=>{
      this.router.navigate(['/login']);
    });
  }
  resendOTP(){
    if(this.two_factor_form.get('two_factor_auth_id').valid){
      this.authService.resend2FAOTP({two_factor_auth_id : this.two_factor_form.get('two_factor_auth_id').value}).subscribe(res=>{
        console.log("Resend Code:",res);
      })
    }
  }
  goBackLogin(){
    this.two_factor_form.reset();
    this.is2FAEnabled = false;
    this.router.navigate(['/login']);
  }
}
