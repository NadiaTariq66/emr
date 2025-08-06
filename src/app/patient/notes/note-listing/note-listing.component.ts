import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbDateParserFormatter, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { SettingService, ShareDataService } from 'src/app/shared';
import { environment, pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-note-listing',
  templateUrl: './note-listing.component.html',
  styleUrls: ['./note-listing.component.css']
})
export class NoteListingComponent implements OnInit {

  public scrollConfig: PerfectScrollbarConfigInterface = {};
  // @Output('onUpdate') onUpdate = new EventEmitter<any>();
  current_practice = localStorage.getItem('current_practice_id');
  SelectedNote = {};
  PatientNotes = [];
  notePopupTitle='';
  modalRef: NgbModalRef;
  popupData:any={};
  pid='';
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
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
    private settingService : SettingService,
    private dateParser : NgbDateParserFormatter
  ) { }

  ngOnInit() {
    this.pid = localStorage.getItem('pid');
    this.SearchPatientNotes();
  }
  SearchPatientNotes(currPage = 1)
  {
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        pid:this.pid?this.pid:''
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.SearchPatientNotes(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {
          this.PatientNotes = response.data;
          this.PatientNotes.forEach(element => {
            element['fullnotes']= element.note;
            element['isMore'] = element.note.length > 260;
            element['notes'] = element.note.length > 260 ? element.notes.slice(0, 260) : element.notes;
          });
          this.pagination.collectionSize = response['meta']['count']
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
    this.PatientNotes.map(x=>x.selected=selected);
  }
 
  loadDetailNote(popupRef,id){

    this.SelectedNote = {};
    this.SelectedNote = this.PatientNotes.filter(p=>p.id==id)[0];
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  type:string='';
  addNote(popupRef,type='add',note={}){
    if(type == 'add'){
      this.notePopupTitle = 'Add Note';
    }else if(type == 'edit'){
      this.notePopupTitle = 'Edit Note';
    }else if(type == 'share'){
      this.notePopupTitle = 'Do you want to share this Note?';
    }
    this.popupData = note;
    this.type=type;
    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }
  isSelectAll : boolean = false;
  btnQuickLinksStatus : boolean = false;
  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    if (this.isSelectAll)
      this.setClaimsStatus(true);
    else
      this.setClaimsStatus(false);
  
  }
  selectClaims(note, $event){
    note.selected=!note.selected;
    if(this.PatientNotes.length == this.PatientNotes.filter(x => x.selected == true).length)
      this.isSelectAll=true;
    else
      this.isSelectAll=false;

    if(this.PatientNotes.filter(x => x.selected == true).length > 0) {

      this.btnQuickLinksStatus=true;
    }
    else {
      this.btnQuickLinksStatus=false;
    }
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
          this.SearchPatientNotes();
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
            this.SearchPatientNotes();
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
  }
  NoteUpdated(evt){
    this.SearchPatientNotes();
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
    var selectedItems  = this.PatientNotes.filter(x => x.selected == true);
    if(selectedItems && selectedItems.length>0){
      var ids = selectedItems.map(x=>x.id).join(',');
      let downloadZipFileUrl =  urlParams.baseUrl + 'patients/patients_with_unread_notes.json?download=0&print=1&note_ids=' + ids + '&token=' + urlParams.token + '&tz=' + urlParams.tzOffset +'&practice_id=' + this.current_practice;
      window.open(downloadZipFileUrl,'blank');
    }else{
      this.toasterService.info('Please select record');
    }
  }
  loadPatientNotesing(pageNo){
    this.SearchPatientNotes(pageNo);
  }
}
