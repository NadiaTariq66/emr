import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserService, ShareDataService } from 'src/app/shared/services';
import { ToastrService } from 'ngx-toastr';
import { MinArrayLength } from '../../validators/custom-validator';
import { PerfectScrollbarConfigInterface, PerfectScrollbarDirective } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-manage-user-group',
  templateUrl: './manage-user-group.component.html',
  styleUrls: ['./manage-user-group.component.css']
})
export class ManageUserGroupComponent implements OnInit {

  constructor(
    private fb : FormBuilder,
    private modalService : NgbModal,
    private userService : UserService,
    private toasterService : ToastrService,
    private shareData : ShareDataService, 
  ) { }

  ngOnInit() {
    // this.perfectScrollbarDirectiveRef.ps().update();
    // this.perfectScrollbarDirectiveRef.update();
  }
  formSubmitted : boolean = false;
  userGroupList : Array<any> = [];
  @Output('popupCloseEvt') popupCloseEvt = new EventEmitter<any>();
  userGroupForm = this.fb.group({
    id : ['',[]],
    title : ['',[Validators.required]],
    user_id : ['',[]],
    assigned_to_name : ['',[Validators.required,MinArrayLength(2)]]
  });
  selectedItem = -1;
  get form(){
    return this.userGroupForm.controls;
  }
  resetForm(){
    this.formSubmitted = false;
    this.userGroupForm.reset();
    this.selectedItem = -1;
  }
  beforeSave(data){
    if(typeof data.assigned_to_name=="object"){
      var assigned_users = [];
      if(data.assigned_to_name){
        for(let i=0;i<data.assigned_to_name.length;i++){
          if(data.assigned_to_name[i].User){
            let id = data.assigned_to_name[i].User.user_id?data.assigned_to_name[i].User.user_id : data.assigned_to_name[i].User.id
            assigned_users.push(id);
          }
        }
      }
      data['user_id'] = assigned_users.toString();
    }
  }
  saveUserGroup(){
    this.formSubmitted = true;
    console.log(this.userGroupForm);
    if(this.userGroupForm.valid){
      this.shareData.showHideLoader('show');
      var formObj = Object.assign({},this.userGroupForm.getRawValue());
      this.beforeSave(formObj);
      this.userService.addUserGroup(formObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          this.toasterService.success(response.msg);
          this.getUserGroupList();

          this.resetForm();
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }
  openUserGroupPopup(popupRef){
    this.resetForm();
    this.getUserGroupList();
    this.modalService.open(popupRef,{size:'lg'}).result.then(response=>{
      this.popupCloseEvt.emit(true);
    });
  }
  getUserGroupList(){
    this.userGroupList = [];
    this.shareData.showHideLoader('show');
    this.userService.getUserGroupList({}).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          this.userGroupList = response.data;
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getGroupByID(id){
    let paramObj = {params : {id : id}};
    this.shareData.showHideLoader('show');
    this.userGroupForm.reset();
    this.userService.getUserGroupByID(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        if(response.data){
          let formData = Object.assign({},response.data);
          if(formData.user_array){
            let arr = [];
            for(let i=0;i<formData.user_array.length;i++){
              let obj = {'User' : formData.user_array[i]}
              arr.push(obj);
            }
            formData.assigned_to_name = arr
          }
          this.userGroupForm.patchValue(formData);
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    })
  }
  confirmationPopupMessage = "";
  confirmationPopupTitle = "";
  isCaution = false;
  removeUserGroup(id,popup){
    let obj = {id : id};
    this.confirmationPopupMessage = "";
    this.confirmationPopupTitle = "";
    this.isCaution = false;
    this.shareData.showHideLoader('show');
    this.userService.deleteUserGroupByID(obj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        this.toasterService.success(response.msg);
        this.resetForm();
        this.getUserGroupList();
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }else if(response.code == -11){
        this.isCaution = true;
        this.confirmationPopupMessage = response.msg;
        this.confirmationPopupTitle = "Caution!";
        this.modalService.open(popup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
          if(res =='delete'){
          this.shareData.showHideLoader('show');
          let obj = {id : id,force_delete : 1};
          this.userService.deleteUserGroupByID(obj).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            var response = res['response'];
            if(response.code==0){
              this.toasterService.success(response.msg);
              this.resetForm();
              this.getUserGroupList();
            }else if(response.code==-1){
              this.toasterService.error(response.msg);
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });
          }
        });
        
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  openConfirmationPopup(id,popupRef){
    this.isCaution = false;
    this.confirmationPopupTitle = "Confirmation";
    this.confirmationPopupMessage = "Are you sure you want to delete this user group?";
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res =='delete'){
        this.removeUserGroup(id,popupRef);
      }
    }); 
  }
  
} 
