import { Component, OnInit, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { convertDate } from 'src/app/shared/common/common-lib';

@Component({
  selector: 'app-follow-up-notes',
  templateUrl: './follow-up-notes.component.html',
  styleUrls: ['./follow-up-notes.component.css']
})
export class FollowUpNotesComponent implements OnInit {

  @Input('chargeId') ChargeId = '';
  @Input('pid') pid = '';
  @Input('isPatientDemographic') isPatientDemographic = false;
  @Input('isEsuperbillLevel') isEsuperbillLevel = false;
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  @ViewChild('followNote') followNote : ElementRef<any>;
  @Output('onUpdate') onUpdate = new EventEmitter<any>();
  
  Notes = "";
  note_type="";
  SelectedNote = {};
  FollowUpNotes = [];
  FollowUpTypes = [];
  IsNoteTypeDisable = false;
  current_practice = localStorage.getItem('current_practice_id');
  note_action="";
  next_follow_up_date = null;
  originalFollowUpActions = [];
  filteredFollowUpActions = [];
  constructor(
    private modalService : NgbModal,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
    private settingService : SettingService,
    private dateParser : NgbDateParserFormatter
  ) { }

  ngOnInit() {

    this.getFollowUpTypesUtility();
    this.getFollowUpActionsUtility();

    if(this.ChargeId || (this.isPatientDemographic && this.pid))
    {
      this.SearchFollowUpNotes();
    }
    
  }

  SearchFollowUpNotes()
  {
    
    var paramObj = {
      params: {}
    }
    if(this.isPatientDemographic){
      paramObj.params['pid'] = this.pid;
    }
    else if(this.isEsuperbillLevel){
      paramObj.params['charge_id'] = this.ChargeId;
    }else{
      paramObj.params['billing_charge_id'] = this.ChargeId;
    }
    
    this.shareData.showHideLoader('show');
    this.billingService.SearchFollowUpNotes(paramObj,this.isEsuperbillLevel).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {
          this.FollowUpNotes = response.data;
          this.FollowUpNotes.forEach(element => {
            if(this.isEsuperbillLevel){
              element['created_by_name']= this.isEsuperbillLevel?(element.CreatedBy && element.CreatedBy.name?element.CreatedBy.name:' '):element.created_by_name;
              element['note_type']= this.isEsuperbillLevel?(element.NoteType && element.NoteType.title?element.NoteType.title:''):element.note_type;
            }
            element['fullnotes']= this.isEsuperbillLevel?element.note:element.notes;
            element['isMore'] = this.isEsuperbillLevel?element.note.length > 260:element.notes.length > 260;
            element['notes'] = this.isEsuperbillLevel?(element.note.length > 260 ? element.note.slice(0, 260) : element.note):(element.notes.length > 260 ? element.notes.slice(0, 260) : element.notes);
          });
        }
      }else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  loadDetailNote(popupRef,id){

    this.SelectedNote = {};
    this.SelectedNote = this.FollowUpNotes.filter(p=>p.id==id)[0];
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  SaveNotes()
  {
    if(this.Notes && this.note_type && !this.isEsuperbillLevel)
    {
      this.shareData.showHideLoader('show');
      var paramObj = {
          billing_charge_id: this.ChargeId,
          pid : this.pid,
          notes:this.Notes,
          note_type:this.note_type
      }
    
      if(this.current_practice == '204' || this.current_practice == '449' || this.current_practice == '686' ){
        let nextFollowupDate = this.next_follow_up_date;
        if(nextFollowupDate){
            nextFollowupDate = this.dateParser.format(nextFollowupDate);
            nextFollowupDate = convertDate(nextFollowupDate);
        }else{
            nextFollowupDate = "";
        }
        paramObj['next_follow_up_date'] = nextFollowupDate;
        paramObj['note_action'] = this.note_action;
      }
      this.billingService.SaveFollowUpNotes(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            this.SearchFollowUpNotes();
            this.onUpdate.emit({ status:true,is_note_added:true,note: this.Notes });
            this.Notes = "";
          }
          else if (response.msg)
            this.toasterService.error(response.msg);
        }else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }else if(this.isEsuperbillLevel){
      this.shareData.showHideLoader('show');
      var paramObjs = {
          charge_id: this.ChargeId,
          note:this.Notes,
          note_type_id:this.note_type
      }
      this.billingService.SaveEsuperbillFollowUpNotes(paramObjs).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            this.SearchFollowUpNotes();
            this.Notes = "";
          }
          else if (response.msg)
            this.toasterService.error(response.msg);
        }else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }

  onChange()
  {
    if(this.Notes.indexOf(' ') == 0)
    {
      this.Notes = '';
      this.followNote.nativeElement.value = "";
    }
      
  }

  getFollowUpTypesUtility(){
    var paramObj = {params : {cache : true}};
    let url = this.isEsuperbillLevel==true?'utilities/listing/charge_follow_up_note_type.json':'utilities/listing/follow_up_note_type.json';
    this.settingService.getFollowUpTypes(url,paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.FollowUpTypes = response.data;
        if(this.current_practice == '165'){
          this.FollowUpTypes = this.FollowUpTypes.filter(p=>p.title=='Billing' || p.title == 'Registration' || p.title == 'Patient Call' || p.title == 'Follow Up');
        }else{
          if(this.isPatientDemographic){
            var type_= this.FollowUpTypes.filter(p=>p.title=='Patient Call');
            if(type_ && type_.length>0){
                this.note_type = type_[0].option_id;
                this.IsNoteTypeDisable = true;
            } 
          }
        }
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getFollowUpActionsUtility(){
    var paramObj = {params : {cache : true}};
    this.settingService.getFollowUpActions(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.originalFollowUpActions = response.data;
        this.filteredFollowUpActions = this.originalFollowUpActions.filter((a, i) => this.originalFollowUpActions.findIndex((s) => a.title === s.title) === i);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  changeNoteType(note_type){
    if(this.current_practice == '204' || this.current_practice == '449' || this.current_practice == '686'){
      if(note_type){
          // Define the specific Followup Type and Followup Action option IDs
          const followupTypeIds = ['12','37','24','36','8', '50', '48', '25', '63', '62', '61', '18', '49', '17', '28', '53', '27', '26', '55', '38', '52', '31', '39', '57', '30', '44', '51', '34', '2', '58', '7', '29', '43', '59', '54', '42','64'];
          const followupActionIds = ['30', '40', '35', '38', '36', '31', '39', '34', '25', '37'];

          // If note_type matches one of the Followup Type IDs, filter Followup Actions by these IDs
          if (followupTypeIds.includes(note_type)) {
              this.filteredFollowUpActions = this.originalFollowUpActions.filter(obj => followupActionIds.includes(obj.option_id));
          }else{
              this.filteredFollowUpActions = this.originalFollowUpActions.filter(obj => obj.parent_id == note_type);
          }

          if(this.filteredFollowUpActions && this.filteredFollowUpActions.length == 1){
                this.note_action = this.filteredFollowUpActions[0].option_id;
          }else{
            this.note_action = '';
          } 
      }else{
          this.filteredFollowUpActions = this.originalFollowUpActions.filter((a, i) => this.originalFollowUpActions.findIndex((s) => a.title === s.title) === i);
          this.note_action = '';
      }
    } 
  }
  deleteTemplate(id , popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.billingService.DeleteEsuperbillFollowUpNotes(id,{}).subscribe(res=>{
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
}
