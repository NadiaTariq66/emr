import { Component, OnInit, Input, Output, EventEmitter, TemplateRef, ViewChild } from "@angular/core";
import { ToastrService } from "ngx-toastr";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { alphaNumericSpaceMask } from "src/app/shared/masks/masks";


@Component({
    selector: 'add-plan-address',
    templateUrl: './add-plan-address.component.html',
    styleUrls: ['./add-plan-address.component.html']
  })
  export class AddPlanAddressComponent implements OnInit {

    modalRef: NgbModalRef;
    planAddressFormSubmitted = false;
    stateList = [];
    
    @Input() planID : string;
    @Input() pid : string;
    @Input() address_id : string;
    @Input() planAddressType : string;
    @Input() previousAddress : string;
    @Input() isFromDemographics : boolean=false;
    @Input() parentForm ;
    @Input() previousAddressObject ;
    @Output() savePreviousAddress = new EventEmitter<any>();
    @Output() addressAdded = new EventEmitter<any>();
    showZipLoader:boolean = false;
    @ViewChild('addAddressPopup') addAddressPopup : TemplateRef<any>;
    popupSettings:any = {
      view:'popup'
    };

    
    constructor(
        private modalService : NgbModal,
        private toasterService : ToastrService
    ){}
    ngOnInit(){
      console.log('Plan Address Type:',this.planAddressType);
    }
    
    addressAddedWrapper(event)
    {
        this.addressAdded.emit(event);
    }
    previousAddressAdded(event)
    {
        this.savePreviousAddress.emit(event);
    }
    
    openAddressPopup(){
      if(this.planID && !this.isFromDemographics){
        this.popupSettings.address = this.address_id;
        this.popupSettings.planID = this.planID;
        this.popupSettings.modal = this.modalService.open(this.addAddressPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false})
      }else if(this.isFromDemographics){
        this.popupSettings.pid = this.pid;
        this.popupSettings.address=this.address_id;
        this.popupSettings.previousAddress=this.previousAddressObject;
        this.popupSettings.modal= this.modalService.open(this.addAddressPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false})
      }else{
        let msg=this.isFromDemographics==true?'Patient Id is required':'Plan is required.';
        this.toasterService.error(msg);
      }
    }

  }