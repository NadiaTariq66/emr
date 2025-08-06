import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { PatientService, ShareDataService } from 'src/app/shared/services';
import { OnlinePaymentService } from '../../online-payment/online-pay.service';

@Component({
  selector: 'app-copay-and-advance-invoice-popup',
  templateUrl: './copay-and-advance-invoice-popup.component.html',
  styleUrls: ['./copay-and-advance-invoice-popup.component.css']
})
export class CopayAndAdvanceInvoicePopupComponent implements OnInit {

current_practice_id = "";
  constructor(
    private onlinePaymentService : OnlinePaymentService,
    private modalService : NgbModal,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private patientService : PatientService,
    private fb : FormBuilder
    ) { }

  ngOnInit() {
 
    this.current_practice_id = localStorage.getItem('current_practice_id');
    console.log('currentPayment invoice:',this.currentPayment);
    console.log('currentPayment invoice component:',this.componentName);
    console.log('currentPayment popup_type:',this.popup_type);
    console.log('currentPayment invoiceHash:',this.invoiceHash);
  }
  @Input('type') type = '';
  @Input('class') class = 'filter-icon print';
  @Input('invoiceHash') invoiceHash = '';
  @Input('currentPayment') currentPayment;
  @Input('componentName') componentName = '';
  @Input('popup_type') popup_type = '';
  @Input('screen') screen = '';
  invoiceURL = '';
  @Input('paymentComponentType') paymentComponentType="";
  @ViewChild('paymentInvoicePopup') paymentInvoicePopup: ElementRef;
  @Input('isChargeCopay') isChargeCopay = false;
  @Input("allowShareInvoiceViaEmail") allowShareInvoiceViaEmail = false;
  @Input("dropdownMenuLabel") dropdownMenuLabel = "Print Invoice";
  @Input("dropdownMenuIc") dropdownMenuIc = "print";
  
  openPaymentInvoicePopup(invoiceHash=null){
    this.shareInvoiceForm.get('resource_id').setValue('');
    this.shareInvoiceForm.get('resource_type').setValue('');
    this.invoiceHash = invoiceHash ? invoiceHash : this.invoiceHash;
    if(this.invoiceHash){

      this.openInvoicePopup(this.paymentInvoicePopup);
    }
    else if(this.currentPayment){
      let paramObj = {
        resource_id : this.currentPayment['id']
      }
      if(this.componentName == 'advance-payment'){
        paramObj['resource_type'] = 'advance';
      }else if(this.componentName == 'providerpayments'){
        paramObj['resource_type'] = 'providerpayment';
      }else{
        if(this.currentPayment['object_type']){
          if(this.currentPayment['object_type'] == 'copays_and_advances'){
            paramObj['resource_type'] = 'copay';
          }else{
            paramObj['resource_type'] = 'copay_payment';
          }
        }else{
          if(this.popup_type == 'copay' || this.paymentComponentType == 'copay' || this.popup_type == 'patientcopay' ){
            if(this.componentName == 'charge' && !this.isChargeCopay){
              paramObj['resource_type'] = 'copay_payment'
            }else{
              paramObj['resource_type'] = 'copay'
            }
          }else{
            paramObj['resource_type'] = 'advance';
          }
        }
      }
      if(this.screen == 'online-payment-logs'){
        if(paramObj['resource_type'] == 'advance'){
          paramObj['resource_id'] = this.currentPayment['patient_advance_payment_id'];
        }else if(paramObj['resource_type'] == 'copay'){
          paramObj['resource_id'] = this.currentPayment['copay_and_advance_id'];
        }else if(paramObj['resource_type'] == 'copay_payment'){
          paramObj['resource_id'] = this.currentPayment['patient_payment_id'];
        }
      }
      this.shareData.showHideLoader('show');
      this.shareInvoiceForm.get('resource_id').setValue(paramObj.resource_id);
      this.shareInvoiceForm.get('resource_type').setValue(paramObj['resource_type']);
      this.onlinePaymentService.getCopayAdvancePaymentInvoice(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response.data && response.data['invoice_hash']){
            this.invoiceHash = response.data['invoice_hash'];
            this.openInvoicePopup(this.paymentInvoicePopup);
          }
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.error.message);
      });
      if(this.allowShareInvoiceViaEmail && this.currentPayment && this.currentPayment['pid']){
        this.getEmailFromDemographics(this.currentPayment['pid']);
      }
    }
  }
  openInvoicePopup(popupRef){
    this.invoiceURL = this.onlinePaymentService.getInvoiceBaseURL() + this.invoiceHash;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  }
  shareInvoiceForm = this.fb.group({
    email : ['',[Validators.required,Validators.email]],
    resource_id : ['',[Validators.required]],
    resource_type : ['',[Validators.required]]
  });
  formSubmitted : boolean = false
  get form(){
    return this.shareInvoiceForm.controls;
  }
  getEmailFromDemographics(pid){
    let paramObj = {
      params : {
        pid : pid
      }
    }
    this.shareData.showHideLoader('show');
    this.patientService.getDemographicsData(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code == 0){
        this.shareInvoiceForm.get('email').reset();
        if(response.data && response.data['demographics'] && response.data['demographics']['patient']){
          this.shareInvoiceForm.get('email').setValue(response.data['demographics']['patient']['email']);
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      let msg = err.error.message? err.error.message : err.message;
      this.toasterService.error(msg);
    });
  }
  shareViaEmail(){
    this.formSubmitted = true;
    if(this.shareInvoiceForm.valid){
      let paramObj = {
        email : this.shareInvoiceForm.get('email').value,
        resource_id : this.shareInvoiceForm.get('resource_id').value,
        resource_type : this.shareInvoiceForm.get('resource_type').value,
      }
      this.shareData.showHideLoader('show');
      this.onlinePaymentService.sendEmailInvoice(paramObj).subscribe(res=>{

        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          this.toasterService.success("Invoice emailed successfully.");
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        let msg = err.error.message? err.error.message : err.message;
        this.toasterService.error(msg);
      });
    }
  }
  
}
