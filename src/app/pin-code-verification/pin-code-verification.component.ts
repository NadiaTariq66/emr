import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { RequestCache } from '../shared/services/request-cache.service';
import { ShareDataService } from '../shared';
import { AuthService } from '../shared/services/auth.service';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-pin-code-verification',
  templateUrl: './pin-code-verification.component.html',
  styleUrls: ['./pin-code-verification.component.css']
})
export class PinCodeVerificationComponent implements OnInit {

  constructor(
    private cache : RequestCache,
    private shareData : ShareDataService,
    private authService : AuthService, 
    private router : Router,
    private formBuilder : FormBuilder
  ) { }

  ngOnInit() {
    this.title = localStorage.getItem('fname') + ' ' + localStorage.getItem('lname');
  }
  pinCodeForm = this.formBuilder.group({
    pincode : ['' , [Validators.required]],
  });
  formSubmitted : boolean = false;
  title;
  invalidPinCode : boolean = false;
  @Output('pinCodeSubmitted') pinCodeSubmitted = new EventEmitter<any>();
  verifyPinCode(){
    this.formSubmitted = true;
    this.invalidPinCode = false;
    if(this.pinCodeForm.valid){
      let pinCode = this.pinCodeForm.get('pincode').value;
      let userData = localStorage.getItem('logged_user_data');
      if(userData && userData!=''){
        let user_pin_code = JSON.parse(userData)['pincode'];
        if(pinCode==user_pin_code){
          this.pinCodeSubmitted.emit('login');
        }else{
          this.invalidPinCode = true;
        }
      }else{
        this.invalidPinCode = true;
      }
    } 
  }
  logout(){ 
    this.shareData.showHideLoader('show');
    this.cache.resetCache();
    localStorage.clear();
    this.shareData.resetActiveItems();
    this.pinCodeSubmitted.emit('logout');
    this.authService.logoutUser().subscribe(res=>{
      this.shareData.showHideLoader('hide');
      this.router.navigate(['/login']);
    });

  }
  
}
