import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-contact-listing',
  templateUrl: './contact-listing.component.html',
  styleUrls: ['./contact-listing.component.css']
})
export class ContactListingComponent implements OnInit {

  constructor( 
    private modalService: NgbModal,
    private userService : UserService,
    private toasterService : ToastrService,
    private shareData : ShareDataService
    ) { }

  /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  addModalRef;
  selectedIndex = -1;
  contactPopupTitle = 'Add Contact';
  @Output('contactUpdated') contactUpdated = new EventEmitter<any>();
  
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
  contactList = [];

  @Input('pid') pid = '';
  ngOnInit() {
    
    let paramObj = {
      params : {
        type : '!self',
        pid : this.pid,
        encounter : '' 
      }
    }
    this.searchContactList(paramObj);

  }
  addContact(popupRef,type='add'){
    if(type == 'add'){
      this.contactPopupTitle = 'Add Contact';
    }else{
      this.contactPopupTitle = 'Edit Contact';
    }
    this.addModalRef = this.modalService.open(popupRef,{size: 'lg'});
  }
  searchContactList(obj){
    this.shareData.showHideLoader('show');
    this.userService.getContactListing(obj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      this.contactList = [];
      if(response.code==0){
        if(response.data){
          this.contactList = response.data;
          // if(response.data['support']['contact']){
          //   this.contactList = response.data['support']['contact'];
          // }else{
          //   this.contactList = [];
          // }
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  contactAdded(evt){
    if(evt){
      this.addModalRef.close();
      let paramObj = {
        params : {
          
          type : '!self',
          pid : this.pid,
          encounter : '' 
        }
      }
      this.searchContactList(paramObj);
      this.contactUpdated.emit(true);
    }
  }
  deleteContact(id , popupRef){
    var paramObj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.userService.deletePatientContact(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            let paramObj = {
              params : {
                type : '!self',
                pid : this.pid,
                encounter : '' 
              }
            }
            this.searchContactList(paramObj);
            this.contactUpdated.emit(true);

          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    });
    
  }
  editContact(obj,popupRef){
    this.shareData.setLocalData('contact',obj);
    this.addContact(popupRef,'edit')
  }
}
