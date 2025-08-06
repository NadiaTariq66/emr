import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { NgbModalRef, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { SettingService } from '../../services';
import { ShareAPIService } from '../../services/share-data/share-api.service';
import { ShareDataService } from '../../services/share-data/share-data.service';

@Component({
  selector: 'app-hcfa',
  templateUrl: './hcfa.component.html',
  styleUrls: ['./hcfa.component.css']
})
export class HcfaComponent implements OnInit {

  @Input('is_preview') is_preview = 1;
  @Input('pdf_url') pdf_url = '';
  @Input('hcfa_errors_list') hcfa_errors_list = [];
  @ViewChild('statusAlertPopup')statusAlertPopup;
  @ViewChild('pdf_obj') pdf_obj : ElementRef<any>;
  @Input('appointment_type_id') appointment_type_id = 1;
  @Input('hcfa_pdf_uuid') hcfa_pdf_uuid = '';
  @Input('HCFASelectedCharges') HCFASelectedCharges = null;
  @Input('HCFASelectedClaimID') HCFASelectedClaimID = null;
  alertModalRef: NgbModalRef;
  reportURL;
  object_height = '1150px'; 
  btnQuickLinksStatus = true;
  constructor(
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareAPI : ShareAPIService
  ) { }

  ngOnInit() {

    this.randerHCFA();
    
  }


  randerHCFA(){

    this.shareData.showHideLoader('show');
    if(this.pdf_url){

      if(this.is_preview == 1)
      {
        this.pdf_url +="#toolbar=0";
        this.object_height = '1067px';
      }

      this.reportURL = this.pdf_url;
    }

    if(this.hcfa_errors_list.length>0){
      this.alertModalRef = this.modalService.open(this.statusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false});
      this.alertModalRef.result.then((res) => { 
        //on close
      },()=>{
        //on dismiss
      });
    }

   this.pdfLoaded(null);

  }

  pdfLoaded(event){

    setTimeout(() => {
      this.shareData.showHideLoader('hide');
    }, 3000);
  }
  downloadDocumentAttachment(){
    var urlParams = {
      token:localStorage.getItem('access_token'),
      tzOffset:String(new Date().getTimezoneOffset()),
      practice_id:localStorage.getItem('current_practice_id'),
      actor_id:localStorage.getItem('user_id'),
      baseUrl : this.shareData.getOrganizationBaseURL()
  }
    if(this.HCFASelectedClaimID){
      this.shareAPI.getHCFA(null, this.HCFASelectedClaimID, this.is_preview,this.appointment_type_id,'P',1,1).then(res => {
        let fileName = 'HCFA 1500';
        if(this.appointment_type_id == 4){
          fileName = 'UB04';
        }
        if(res['individual_file_uuid']){
          let downloadZipFileUrl =  urlParams.baseUrl + 'billing_charges/download_hcfa_zip.json?file_uuids=' + res['individual_file_uuid'] + '&token=' + urlParams.token + '&tz=' + urlParams.tzOffset;
          window.open(downloadZipFileUrl,'blank');
        }
      }).catch(err => {
        this.toasterService.error(err.message);
      })
    }else if(this.HCFASelectedCharges && this.HCFASelectedCharges.length>0){
      this.shareAPI.getHCFA(this.HCFASelectedCharges,null,this.is_preview,this.appointment_type_id,'P',1,1).then(res=>{
        let fileName = 'HCFA 1500';
        if(this.appointment_type_id == 4){
          fileName = 'UB04';
        }
        if(res['individual_file_uuid']){
          let downloadZipFileUrl =  urlParams.baseUrl + 'billing_charges/download_hcfa_zip.json?file_uuids=' + res['individual_file_uuid'] + '&token=' + urlParams.token + '&tz=' + urlParams.tzOffset;
          window.open(downloadZipFileUrl,'blank');
        }
      }).catch(err=>{
        this.toasterService.error(err.message);
      });
    }else{
      this.toasterService.info("Please select any billing charge.");
    }
  }
}
