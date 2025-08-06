import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModalRef, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-esuper-bill-templates',
  templateUrl: './esuper-bill-templates.component.html',
  styleUrls: ['./esuper-bill-templates.component.css']
})
export class EsuperBillTemplatesComponent implements OnInit {

  @Input('speciality_id') speciality_id = '';
  @Input('encounter_type') encounter_type = '';
  @Input('rendering_provider_id') rendering_provider_id = '';
  @Input('parent_form') parent_form;
  @Input('screen') screen= '';
  @Output('TemplateUpdated') ICDS_CPTS_Updated = new EventEmitter<any>();
  eSuperBillTemplates = [];
  eSuperBillTemplateSettings = {
    Title : '',
    ScreenType:'',
    data : {},
  }
  modalRef: NgbModalRef;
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
    private billingService : BillingService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {

    this.geteSuperbillTemplates();

  }

  geteSuperbillTemplates(currPage = 1){

    var paramObj = { 
      params : {
        encounter_type:this.encounter_type,
        provider : this.rendering_provider_id,
        type : 1,
        active : 1,
        specialty : this.speciality_id,
        page : currPage,
        start : '0',
        limit : this.pagination.limit,
      }
    };

    this.shareData.showHideLoader('show');
    this.billingService.geteSuperBillTemplate(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0 && response.data){
        this.eSuperBillTemplates = response.data;
        this.pagination.collectionSize = response['meta']['total'];
        this.FormateDate();
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  SelectTemplate(item,popupRef){

    if(this.screen=='charge-template'){
      this.eSuperBillTemplateSettings.Title = "Charge";
      this.eSuperBillTemplateSettings.ScreenType = "charge-template";
    }
    else{
      this.eSuperBillTemplateSettings.Title = "eSuperBill";
      this.eSuperBillTemplateSettings.ScreenType = "esuperbill-template";
    }

    this.eSuperBillTemplateSettings.data = item;
    this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
    this.modalRef.result.then(() => { 
      //on close
    },()=>{
      //on dismiss
    });

  }

  FormateDate(){

    this.eSuperBillTemplates.forEach(element => {
      
      element.specialty_names = element.specialty.length>0 ? element.specialty.map(p=>p.title).join(',') : 'All' ; 
      element.provider_names = element.providers.length>0 ? element.providers.map(p=>p.name).join(',') : 'All' ; 

    });

  }

  eSuperBillListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    this.geteSuperbillTemplates(pageNo);
  }

  TemplateUpdated(event){

    if(event && event['is_close'])
       this.modalRef.close();
    else if(event)
       this.ICDS_CPTS_Updated.emit(event);
  }

}
