import { Component, OnInit, Input } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, BatchesService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-claim-detail',
  templateUrl: './claim-detail.component.html',
  styleUrls: ['./claim-detail.component.css']
})
export class ClaimDetailComponent implements OnInit {

  @Input('claim_id') claim_id :0;
  reportsList = [];
  popupSettings: any = {};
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
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    if(this.claim_id>0){
      this.searchClaimHisory();
    }
  }


  searchClaimHisory(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        claim_id : this.claim_id
      }
    }

    this.shareData.showHideLoader('show');
    this.batchService.getClaimHistory(paramObj).subscribe(res=>{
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


  viewReport(report_id,popupRef){

    var paramObj = {
      params : {
        id: report_id,
      }
    }
    this.shareData.showHideLoader('show');
    this.batchService.getEDIReports(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.popupSettings.EDIString = "";
        if(response.data && response.data[0]){

          this.popupSettings.EDIString = response.data[0].EdiReport.report_string;
          this.popupSettings.Title = 'View Batch Report';
          this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  loadClaimReportListing(pageNo){
      this.searchClaimHisory(pageNo);
  }


}
