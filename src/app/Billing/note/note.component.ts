import { Component, OnInit, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { NgbDateParserFormatter, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { convertDate } from 'src/app/shared/common/common-lib';
import { BillingService } from '../billing.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-note',
  templateUrl: './note.component.html',
  styleUrls: ['./note.component.css']
})
export class NoteComponent implements OnInit {

  @Input('pid') pid = '';
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  @Output('onUpdate') onUpdate = new EventEmitter<any>();
  current_practice = localStorage.getItem('current_practice_id');
  SelectedNote = {};
  FollowUpNotes = [];
  contactPopupTitle='';
  modalRef: NgbModalRef;
  popupData:any;
  constructor(
    private modalService : NgbModal,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
    private settingService : SettingService,
    private dateParser : NgbDateParserFormatter
  ) { }

  ngOnInit() {
    this.SearchFollowUpNotes();
  }
  SearchFollowUpNotes()
  {
    var paramObj = {
      params: {pid:this.pid}
    }
    
    this.shareData.showHideLoader('show');
    this.billingService.SearchPatientNotes(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {
          this.FollowUpNotes = response.data;
          this.FollowUpNotes.forEach(element => {
            element['fullnotes']= element.note;
            element['isMore'] = element.note.length > 260;
            element['notes'] = element.note.length > 260 ? element.notes.slice(0, 260) : element.notes;
          });
          this.setClaimsStatus(false);
        }
      }else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  setClaimsStatus(selected) {
    this.FollowUpNotes.map(x=>x.selected=selected);
  }

  loadDetailNote(popupRef,id){

    this.SelectedNote = {};
    this.SelectedNote = this.FollowUpNotes.filter(p=>p.id==id)[0];
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  type:string='';
  addContact(popupRef,type='add',note={}){
    if(type == 'add'){
      this.contactPopupTitle = 'Add Note';
    }else if(type == 'edit'){
      this.contactPopupTitle = 'Edit Note';
    }else if(type == 'share'){
      this.contactPopupTitle = 'Do you want to share this Note?';
    }
    this.popupData = note;
    this.type=type;
    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }
  isSelectAll : boolean = false;
  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    if (this.isSelectAll)
      this.setClaimsStatus(true);
    else
      this.setClaimsStatus(false);
  
  }
  selectClaims(note, $event){
    note.selected=!note.selected;
    if(this.FollowUpNotes.length == this.FollowUpNotes.filter(x => x.selected == true).length)
      this.isSelectAll=true;
    else
      this.isSelectAll=false;
}
deleteTemplate(id , popupRef){
  var paramObj = {id : id,pid:this.pid };
  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
    if(res=='delete'){
      this.shareData.showHideLoader('show');
      this.billingService.deletePatientNote(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.SearchFollowUpNotes();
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
  emailPatientNote(id){
    var paramObj = {id : id};
        this.shareData.showHideLoader('show');
        this.billingService.patientEmailNote(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            this.SearchFollowUpNotes();
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
  }
  NoteUpdated(evt){
    this.SearchFollowUpNotes();
    this.modalRef.close();
  }
  downloadDocumentAttachment(){
    var urlParams = {
      token:localStorage.getItem('access_token'),
      tzOffset:String(new Date().getTimezoneOffset()),
      practice_id:localStorage.getItem('current_practice_id'),
      actor_id:localStorage.getItem('user_id'),
      baseUrl : this.shareData.getOrganizationBaseURL()
  }
  var selectedItems  = this.FollowUpNotes.filter(x => x.selected == true);
  if(selectedItems && selectedItems.length>0){
    var ids = selectedItems.map(x=>x.id).join(',');
    let downloadZipFileUrl =  urlParams.baseUrl + 'patients/patients_with_unread_notes.json?download=0&print=1&note_ids=' + ids + '&token=' + urlParams.token + '&tz=' + urlParams.tzOffset +'&practice_id=' + this.current_practice;
    window.open(downloadZipFileUrl,'blank');
  }else{
    this.toasterService.info('Please select record');
  }
}
}
