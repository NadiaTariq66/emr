import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService } from 'src/app/shared/services';

@Component({
  selector: 'app-two-fa-authentication',
  templateUrl: './two-fa-authentication.component.html',
  styleUrls: ['./two-fa-authentication.component.css']
})
export class TwoFaAuthenticationComponent implements OnInit,OnChanges {

  constructor(
    private modalService : NgbModal,
    private userService : UserService,
    private shareData : ShareDataService,
    private toaster : ToastrService
  ) { }

  ngOnInit() {
    if(this.view == 'template'){
      this.enable2FA();
    }
  }
  ngOnChanges(changes){
    if(changes){
      if(changes['enable2FABtnClicked']){
        if(changes['enable2FABtnClicked']['currentValue']){
          this.enable2FA();
        }
      }
      if(changes['twoFAFormStep']){
        if(changes['twoFAFormStep']['currentValue']){
          this.twoFAFormStep = changes['twoFAFormStep']['currentValue'];
        }
      }
    }
  }
  twoFAStatus = false;
  verification_method='';
  qrCode = "";
  otpCode="";
  auth_id = "";
  recoveryCodeList = [];
  backupCodesRegenerated = false;
  two_factor_auth_type = "";
  two_fa_type = "";
  qrConfig = {
    data: this.qrCode,
    width: 200,
    height: 200,
    dotsOptions: {
      color: '#000000',
      type: 'square'
    },
    backgroundOptions: {
      color: '#ffffff'
    },
    qrOptions: {
      errorCorrectionLevel: 'M'  // Matches your original level='M'
    }
  };
  @Input('enable2FABtnClicked') enable2FABtnClicked = false;
  @Input('twoFAFormStep') twoFAFormStep = 1;
  @Input('view') view = "template";
  @Output('two_fa_form_step_count') two_fa_form_step_count :EventEmitter<any> = new EventEmitter();


  enable2FA(){
    this.twoFAFormStep = 2;
    this.two_fa_form_step_count.emit(this.twoFAFormStep);
    this.backupCodesRegenerated = false;
    this.shareData.showHideLoader('show');
    this.two_factor_auth_type = "";
    this.getTwoFAAuthStatus();
  }
  onTwoFAStatusChange(){
    this.two_factor_auth_type = "";
    if(this.twoFAStatus){
      this.twoFAFormStep = 3;
    }else{
      this.twoFAFormStep = 2;
      let user_id = localStorage.getItem("user_id");
      if(user_id){
        let postObj = {user_id : user_id};
        this.shareData.showHideLoader("show");
        this.userService.disableTwoFAAuthentication(postObj).subscribe(res=>{
          this.shareData.showHideLoader("hide");
          let response = res['response'];
          if(response.code == 0){

          }else{
            this.toaster.error(response.msg);
          }

        },err=>{
          this.toaster.error(err.error.message);
          this.shareData.showHideLoader("hide");
        })
      }else{
        this.toaster.error("User id is missing.")
      }
    }
    this.two_fa_form_step_count.emit(this.twoFAFormStep);

  }
  onChangeVerificationMethod(){
    this.qrConfig.data = "";
    this.qrCode = "";
    this.otpCode = "";
    this.auth_id = "";
    let paramObj = {};
    this.two_fa_type = "";
    if(this.verification_method == 'google_auth'){  
      paramObj = {
        type : 'app' 
      }
      
    }else if(this.verification_method == 'sms_auth'){
      paramObj = {
        type : 'sms' 
      }
    }
    if(paramObj && paramObj['type']){
      this.shareData.showHideLoader("show");
      this.userService.enableTwoFactorAuthentication(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader("hide");
        if(response.code == 0){
          if(response.data){
            if(response.data['type']){
              this.two_fa_type = response.data['type'];
            }
            if(response.data['qr']){
              this.qrCode = response.data['qr'];
              this.twoFAFormStep = 4;
              this.qrConfig.data = this.qrCode;
            }
            if(response.data['type'] == 'sms'){
              this.twoFAFormStep = 5;
            }
            if(response.data['id']){
              this.auth_id = response.data['id'];
            }
            this.two_fa_form_step_count.emit(this.twoFAFormStep);

          }
          
        }else{
          this.verification_method = "";
          this.toaster.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader("hide");
        this.verification_method = "";
      });
    }
    
  }
  back2FA(step=null){
    this.twoFAFormStep= step? step : this.twoFAFormStep-1;
    if(this.twoFAFormStep == 1 || this.twoFAFormStep == 2){
      this.twoFAStatus = false;
    }
    this.verification_method = "";
    this.two_fa_form_step_count.emit(this.twoFAFormStep);

  }
  validateTwoFACode(){
    if(this.auth_id && this.otpCode){
      let postObj = {
        id : this.auth_id,
        code : this.otpCode
      }
      this.shareData.showHideLoader("show");
      this.recoveryCodeList = [];
      this.userService.verifyTwoFactorAuthCode(postObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader("hide");
        if(response.code == 0){
          this.twoFAFormStep = 6;
          this.recoveryCodeList = response.data;
          this.two_fa_form_step_count.emit(this.twoFAFormStep);

        }else{
          this.otpCode = "";
          this.toaster.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader("hide");
        this.toaster.error(err.error.message);
      })
    }else{
      this.toaster.error("Auth id or code is missing.");
    }
  }
  downloadRecoveryCodes(){
      const codes = this.recoveryCodeList.map(item => item.code).join('\n'); // Join codes line by line
      const blob = new Blob([codes], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'backup_codes.txt';
      a.click();
      window.URL.revokeObjectURL(url);
  }
  regenerateBackupCodes(popupRef){
    this.modalService.open(popupRef).result.then(res=>{
      if(res == 'yes'){
        let user_id = localStorage.getItem("user_id");
        if(user_id){
          let postObj = {user_id : user_id};
          this.shareData.showHideLoader("show");
          this.recoveryCodeList = [];
          this.userService.regenerateBackupCodes(postObj).subscribe(res=>{
            this.shareData.showHideLoader("hide");
            let response = res['response'];
            if(response.code == 0){
              this.recoveryCodeList = response.data;
              this.backupCodesRegenerated = true;
            }else{
              this.toaster.error(response.msg);
            }
    
          },err=>{
            this.toaster.error(err.error.message);
            this.shareData.showHideLoader("hide");
          })
        }else{
          this.toaster.error("User id is missing.")
        }
      }else{

      }
      
    })
    
  }
  getTwoFAAuthStatus(){
    this.userService.getTwoFactorSecurityStatus().subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        if(response.data && response.data['two_factor_auth_enabled']){
          this.twoFAStatus = true;
          this.two_factor_auth_type = response.data['two_factor_auth_type'];
        }else{
          this.twoFAStatus = false;
        }

      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.error.message);
    })
  }
}
