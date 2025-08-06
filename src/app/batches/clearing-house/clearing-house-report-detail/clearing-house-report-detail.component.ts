import { Component, OnInit, Input } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, BatchesService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';

@Component({
  selector: 'app-clearing-house-report-detail',
  templateUrl: './clearing-house-report-detail.component.html',
  styleUrls: ['./clearing-house-report-detail.component.css']
})
export class ClearingHouseReportDetailComponent implements OnInit {

  @Input('report_id') report_id :0;
  @Input('report_type') report_type = '002';
  reportsList = [];
  popupSettings: any = {};
  charge_id=0;
  claim_id=0;
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }
  

  constructor(
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private batchService : BatchesService,
    private billingService : BillingService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    if(this.report_id>0){
      this.searchEDIReportDetail();
    }
  }


  searchEDIReportDetail(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        report_type:  this.report_type,
        id : this.report_id
      }
    }

    this.shareData.showHideLoader('show');
    this.batchService.getEDIReports(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.reportsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.reportsList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }


  viewEDIFile(claim_id,popupRef){

    if(claim_id){

      var paramObj = {
        params : {
          id: claim_id,
          is_edi_required : true,
          response:'detailed',
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.popupSettings.EDIString = "";
          if(response.data){
  
            this.popupSettings.EDIString = response.data.edi_837_string;
            this.popupSettings.Title = 'View EDI File';
            this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    
          }
        }else{
         this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

      
    }
    else{
      this.toasterService.error("Claim not found.")
    }
    
  }

  OpenCharge(charge_id,popupRef){

     this.charge_id = charge_id;
     if(this.charge_id && this.charge_id>0){
      this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
      this.popupSettings.modal = this.popupSettings.modalAdd;
     }
     else
       this.toasterService.error("Charge not found.")
     
  }

  OpenClaim(claim_id,popupRef){

    this.claim_id = claim_id;
     if(this.claim_id && this.claim_id>0){
      this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
      this.popupSettings.modal = this.popupSettings.modalAdd;
     }
     else
       this.toasterService.error("Claim not found.")

  }

  loadClaimReportListing(pageNo){
      this.searchEDIReportDetail(pageNo);
  }

}
