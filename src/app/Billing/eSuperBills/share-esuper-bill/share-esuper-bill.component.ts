import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { Validators, FormBuilder } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, SettingService, api_params } from 'src/app/shared';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { Observable, Subject, of } from 'rxjs';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-share-esuper-bill',
  templateUrl: './share-esuper-bill.component.html',
  styleUrls: ['./share-esuper-bill.component.css']
})
export class ShareEsuperBillComponent implements OnInit {


  //#region " Properties "

  @Input('eSuperBillIds') eSuperBillIds:any = {};
  @Output() eSuperBillShared = new EventEmitter<any>();
  @Input('modalRef') modalRef:any;
  eFaxAddress = [];
  eSuperBillPreview = {};
  formSubmitted : boolean = false;
  toFaxAddress$: Observable<any[]>;
  toFaxAddressLoading = false;
  toFaxAddressinput$ = new Subject<string>();
  messageAddress$: Observable<any[]>;
  messageAddressLoading = false;
  messageAddressinput$ = new Subject<string>();


  shareESuperBillForm = this.fb.group({
    subject : ['' , []],
    message: ['' , []],
    share_type : ['email', []],
    fax : [null,[]],
    account_id : [null,[]],
    email : ['',[Validators.required,Validators.email]],
    email_to:[null,[]],
    phone: ['',[Validators.required]],
    valid_days : ['',[Validators.required]]
  });
  
  //#endregion " Properties "

  //#region " Constructor and Component Hooks "

  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private billingService : BillingService,
  ) { }

  ngOnInit() {

    this.preViewESuperBill();
    this.getAllEFax();
    this.searchFaxAddress();
    this.searchMessageAddress();
  }

  ngOnDestroy(){

  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  shareESuperBill()
  {
    this.formSubmitted=true;
    if(this.shareESuperBillForm.valid){
      var shareObj = Object.assign({},this.shareESuperBillForm.getRawValue());
      this.beforeShare(shareObj);
      this.shareData.showHideLoader('show');
        this.billingService.shareESuperBill(shareObj).subscribe(res=>{
          var response = res['response'];
          if(response.code == 0){
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
            this.closeShareESuperBill({IsCancel:false});
          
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

  beforeShare(obj)
  {
    obj["share_hash"] = this.eSuperBillPreview["html"].share_hash;
    if(obj["email_to"])
      obj["email"] = obj["email_to"];

  }

  preViewESuperBill(){

    this.shareData.showHideLoader('show');
    this.billingService.preViewESuperBill({"superbills":this.eSuperBillIds}).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        
        this.eSuperBillPreview = response.data;

      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }

  getAllEFax(){

    var paramObj = {
      params : {
        response : 'all',
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getAlleFax(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        
        this.eFaxAddress=response.data;

      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }

  closeShareESuperBill(obj)
  {
    this.eSuperBillShared.emit(obj);
    this.modalRef.close();
  }
  
  //#endregion " Private Methods "

  //#region " Helper Methods "

  get form(){
    return this.shareESuperBillForm.controls;
  }

  selectShareType(event)
  {
    this.removeValidators();
    this.formSubmitted = this.formSubmitted ? false : this.formSubmitted;

    if(event == "email")
    {
      this.form.email.setValidators([Validators.required,Validators.email]);
      this.form.email.setErrors({required : true});
      this.form.email.updateValueAndValidity();

      this.form.phone.setValidators([Validators.required]);
      this.form.phone.setErrors({required : true});
      this.form.phone.updateValueAndValidity();

      this.form.valid_days.setValidators([Validators.required]);
      this.form.valid_days.setErrors({required : true});
      this.form.valid_days.updateValueAndValidity();

    }
    else if(event=="fax")
    {
      this.form.account_id.setValidators([Validators.required]);
      this.form.account_id.setErrors({required : true});
      this.form.account_id.updateValueAndValidity();

      this.form.fax.setValidators([Validators.required]);
      this.form.fax.setErrors({required : true});
      this.form.fax.updateValueAndValidity();
    }
    else if(event=="direct")
    {
      this.form.email_to.setValidators([Validators.required,Validators.email]);
      this.form.email_to.setErrors({required : true});
      this.form.email_to.updateValueAndValidity();
    }
  }

  removeValidators() {

    this.form.email_to.clearValidators();
    this.form.email_to.updateValueAndValidity();

    this.form.fax.clearValidators();
    this.form.fax.updateValueAndValidity();

    this.form.account_id.clearValidators();
    this.form.account_id.updateValueAndValidity();

    this.form.valid_days.clearValidators();
    this.form.valid_days.updateValueAndValidity();

    this.form.phone.clearValidators();
    this.form.phone.updateValueAndValidity();

    this.form.email.clearValidators();
    this.form.email.updateValueAndValidity();
  }

  searchFaxAddress()
  {
      this.toFaxAddress$ = this.toFaxAddressinput$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term=>this.getFaxAddress(term))
     ) 

  }
  
  getFaxAddress(keyword?:string){

    this.toFaxAddressLoading=true;
     var result= this.billingService.getFaxAddressBook({
      params:{
      keyword : keyword
    }});
    return result.pipe(map(res=>{
      this.toFaxAddressLoading=false;
      //return res['response']['data'];
      return res['response']['data'].map(p=>p.fax);
    },err=>{
      this.toFaxAddressLoading=false;
      return of([]);
    }));
  }

  searchMessageAddress()
  {
      this.messageAddress$ = this.messageAddressinput$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term=>this.getMessageAddress(term))
     ) 

  }
  
  getMessageAddress(keyword?:string){

    this.messageAddressLoading=true;
     var result= this.billingService.getMessagesAddressBook({
      params:{
      keyword : keyword
    }});
    return result.pipe(map(res=>{
      this.messageAddressLoading=false;
      //return res['response']['data'];
      return res['response']['data'].AddressBook.map(p=>p.email);
    },err=>{
      this.messageAddressLoading=false;
      return of([]);
    }));
  }

  viewBills()
  {
    var win = window.open(this.shareData.getOrganizationBaseURL() + this.eSuperBillPreview["html"].share_link, this.eSuperBillPreview["html"].title,"menubar=1,resizable=1,width=1000,height=1000");
    win.moveTo(200, 10);
  }

  //#endregion " Helper Methods "


}
