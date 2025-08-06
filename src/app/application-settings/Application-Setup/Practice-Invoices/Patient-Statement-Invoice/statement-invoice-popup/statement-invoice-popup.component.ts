import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { OnlinePaymentService } from 'src/app/shared/components/online-payment/online-pay.service';
import { SettingService, ShareDataService } from 'src/app/shared/services';
@Component({
  selector: 'app-statement-invoice-popup',
  templateUrl: './statement-invoice-popup.component.html',
  styleUrls: ['./statement-invoice-popup.component.css']
})
export class StatementInvoicePopupComponent implements OnInit {
  @Input('invoice_id') invoice_id = '';
  @Input('class') class = 'filter-icon print';
  @ViewChild('statementInvoicePopup') statementInvoicePopup: ElementRef;
  invoiceURL = '';
  invoiceHash = '';
  constructor(private onlinePaymentService : OnlinePaymentService,
    private modalService : NgbModal,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private settingService : SettingService,) { }

  ngOnInit() {
  }
  openStatementInvoicePopup(){
    var paramObj = {
      params : {
        invoice_id: this.invoice_id
      }
    }

    this.shareData.showHideLoader('show');
    this.settingService.getStatementInvoice(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code == 0){
        if(response.data && response.data['invoice_hash']){
          this.invoiceHash = response.data['invoice_hash'];
          this.openInvoicePopup(this.statementInvoicePopup);
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.error.message);
    });
    }
  
  openInvoicePopup(popupRef){
    this.invoiceURL = this.onlinePaymentService.getInvoiceBaseURL() + this.invoiceHash;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  }
}
