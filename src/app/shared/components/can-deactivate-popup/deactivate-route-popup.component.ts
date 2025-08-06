import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { NgbModal, NgbModalRef } from '../../../../../node_modules/@ng-bootstrap/ng-bootstrap';
import { ShareDataService } from '../../services/share-data/share-data.service';
import { FormBuilder, FormGroup } from '../../../../../node_modules/@angular/forms';

@Component({
  selector: 'app-deactivate-route-popup',
  templateUrl: './deactivate-route-popup.component.html',
  styleUrls: ['./deactivate-route-popup.component.css']
})
export class DeactivateRoutePopupComponent implements OnInit {

  constructor(private modalService: NgbModal , private shareDataServ : ShareDataService) { }

  @Input('formObj') formObj:FormGroup;

  ngOnInit() {
 
    this.shareDataSubscription = this.shareDataServ.getDeactivateRouteState().subscribe(res=>{
      if(res){
        
        if(res['modalState']){
        this.modalRef = this.modalService.open(this.deactivateFormPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
         
        }
      }
    })
  }
  modalRef: NgbModalRef;
  shareDataSubscription;
  @ViewChild('content') deactivateFormPopup: ElementRef;


  // open(content) {
  //   this.modalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  // }

}
