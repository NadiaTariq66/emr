import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { ShareDataService } from 'src/app/shared/services';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-e-superbill-review-popup',
  templateUrl: './e-superbill-review-popup.component.html',
  styleUrls: ['./e-superbill-review-popup.component.css']
})
export class ESuperbillReviewPopupComponent implements OnInit {

  constructor(
    private billingService : BillingService,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private shareData : ShareDataService,
    private toasterService : ToastrService) { }

  ngOnInit() {
  }
  @Input('type') type = '';
  @Input("dropdownMenuLabel") dropdownMenuLabel = "Assign To";
  @Input("popupLabel") popupLabel = "Assign To";
  @Input("chargeID") chargeID = "";
  @Input("isMultiple") isMultiple = false;
  @Input('class') class = 'filter-icon view-charge';
  @Input('eSuperbillList') eSuperbillList = [];
  @Input('current_tab') current_tab = "";
  @Input('is_assigned_to') is_assigned_to = false;
  @Input('showReviewBillForm') showReviewBillForm = true;
  @Output('reviewedNotesAdded') reviewedNotesAdded = new EventEmitter<any>();

  formSubmitted : boolean = false;
  openPopup(popupRef){
    this.reviewBillForm.reset();
    if(!this.isMultiple){
      this.getReviewedESuperbillNotes(popupRef);
    }else{
      var selectedItems = this.eSuperbillList.filter(x => x.selected == true);
      var ids = selectedItems.map(function(item){return item.id});
      if(ids && ids.length>0){
        if(popupRef){
          this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass:'md-modal-window',size:'lg'});
        }
      }else{
        this.toasterService.info("Please select any eSuperBill"); 
      }
    }
    this.form.charge_id.setValue(this.chargeID);
  }
  reviewBillForm = this.fb.group({
    id : ['',[]],
    charge_id : ['',[Validators.required]],
    assigned_user_id: ['',[]],
    assigned_to_name: ['',[Validators.required]],
    comments : ['',[Validators.required]] 
  });
  get form(){
    return this.reviewBillForm.controls;
  }
  selectedProvider(event){
    console.log('event selected provider ----', event);
    if(event.field == 'assigned_to_name'){
        this.reviewBillForm.controls['assigned_user_id'].setValue(event.id);
    }
  }
  submitReviewBill(){
    this.formSubmitted = true;
    if(this.isMultiple){
      var selectedItems = this.eSuperbillList.filter(x => x.selected == true);
      var ids : any = selectedItems.map(function(item){return item.id});
      let chargeIds = ids.join(',');
      this.reviewBillForm.get('charge_id').setValue(chargeIds);

    }
    if(this.reviewBillForm.valid){
      this.shareData.showHideLoader('show');
      let formData = Object.assign({},this.reviewBillForm.value);
      
      if(this.current_tab == 'pending'){
        formData['coder_review_status'] = '1';
      }else if(this.current_tab == 'in_progress'){
        if(this.is_assigned_to){
          formData['coder_review_status'] = '1';
        }else{
          formData['coder_review_status'] = '2';
        }
      }else if(this.current_tab == 'review'){
        formData['coder_review_status'] = '3';
      }
      
      this.billingService.saveChargeReviewNotes(formData).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];

        if(response.code == 0){
          this.toasterService.success('eSuperbill reviewed successfully.');
          if(this.modalRef){
            this.modalRef.close();
          }
          this.reviewedNotesAdded.emit();
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err['message']);
      }); 
    }
  }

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
  chargeReviewsData = [];
  selectedIndex = -1;
  modalRef;
  getReviewedESuperbillNotes(popupRef,currPage = 1){
    this.chargeReviewsData = [];
    this.shareData.showHideLoader('show');
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        charge_id : this.chargeID
      }
    }
    this.billingService.searchChargeReviewNotes(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(popupRef){
        this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass:'md-modal-window',size:'lg'});
      }
      this.pagination.collectionSize = response['meta']['total']
      if(response.code == 0){
        this.chargeReviewsData = response['data'];
        console.log(this.chargeReviewsData);
        if(!this.isMultiple && this.current_tab == 'review'){
          for(let i=0;i<this.chargeReviewsData.length;i++){
            if(this.chargeReviewsData[i]['is_active']){
              this.reviewBillForm.get('assigned_user_id').setValue(this.chargeReviewsData[i]['created_by']);
              this.reviewBillForm.get('assigned_to_name').setValue(this.chargeReviewsData[i]['created_by_name']);
              this.reviewBillForm.get('assigned_to_name').disable();
              break;
            }
          }
        }
      }else{
        this.toasterService.error(response['msg']);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err['message']);
    });
  }
  pageChange(pageNo){
    this.getReviewedESuperbillNotes(null,pageNo);
  }
  /*******************************************
        Sorting Implementation
   ******************************************/
    path: string[] = [];
    order : Array<any> =[]; //Asc on first click
    sortTable(prop: string,currOrder) {
      this.order = [];
      if(currOrder){
        this.order[prop] = currOrder;
  
      }else{
        this.order[prop] = -1;
      }
      this.path = prop.split('.')
      this.order[prop] = this.order[prop] * (-1); // change order
      return false; // do not reload
    }
  /*******************************************/
}
