import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BatchesService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-followup-referral',
  templateUrl: './followup-referral.component.html',
  styleUrls: ['./followup-referral.component.css']
})
export class FollowupReferralComponent implements OnInit {

  constructor(
    private modalService : NgbModal,
    private batchService : BatchesService,
    private toasterService : ToastrService,
    private fb : FormBuilder,
    private shareData : ShareDataService
    ) { }
  @Input('view')view: string = 'template';
  @Input('currentReferral')currentReferral = null;
  @Input('referralForm')referralForm = null;
  @Output('followupAdded')followupAdded = new EventEmitter();

  statusList = [];
  showAddRemarks : boolean = false;
  followupReferralForm;
  modelRef;
  dialPad = [{0:[1,2,3]},{1:[4,5,6]},{2:[7,8,9]}];
  dial_number = '';
  dialerPopupRef;
  callLogsPopupRef;
  ngOnInit() {
    this.getReferralStatusUtility();
    if(this.currentReferral){
      this.referralForm.patchValue(this.currentReferral);
    }
  }
 
  openDialerPopup(popupRef){
    if(this.currentReferral && this.currentReferral.referring_to_phone){
      this.dial_number = this.currentReferral.referring_to_phone;
    }else{
      this.dial_number = '';
    }
    this.dialerPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'sm'});
    
  }
  getReferralStatusUtility(){
    var paramObj = {params : {
      cache : true
    }}
    this.batchService.getReferralStatus(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.statusList = response.data;
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  saveFollowupReferral(){
    if(this.view=='popup'){
      console.log('followup:',this.referralForm.value);
      console.log('referral:',this.currentReferral);
      this.shareData.showHideLoader('show');
      for(let key in this.referralForm.value){
        this.currentReferral[key] = this.referralForm.value[key];
      }
      this.batchService.save_referrals(this.currentReferral).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          this.toasterService.success(response.msg);
          this.followupAdded.emit();

        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');

      });

    }else if(this.view=='template'){
      this.followupAdded.emit();
    }
  }
  clearNumber(){
    this.dial_number = '';
    console.log('Dial Number:',this.dial_number);

  }
  dialedNumber(num){
    this.dial_number = this.dial_number.concat(num);
    console.log('Dial Number:',this.dial_number);

  }
  removeNumber(){
    console.log('Dial Number length:',this.dial_number.length);
    
    this.dial_number = this.dial_number.slice(0,this.dial_number.length - 1);
    console.log('Dial Number:',this.dial_number);

  }
  callHistoryList = [];
  getTwilioCallRecords(){
    this.batchService.getTwilioCallList({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.callHistoryList = response.data
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  openCallLogsPopup(popupRef){
    this.getTwilioCallRecords();
   this.callLogsPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'sm'});

  }
  closePopup(){
    this.callLogsPopupRef.close();
  }
}
