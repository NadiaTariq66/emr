import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap, tap } from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'app-add-note',
  templateUrl: './add-note.component.html',
  styleUrls: ['./add-note.component.css']
})
export class AddNoteComponent implements OnInit {
  @Input('popupData') popupData = {};
  @Input('modalRef') modalRef:any;
  @Input('pid') pid = '';
  @Input('type') type = '';
  @Output('NoteUpdated') NoteUpdated = new EventEmitter<any>();
  toFaxAddress$: Observable<any[]>;
  toFaxAddressLoading = false;
  toFaxAddressinput$ = new Subject<string>();
  eFaxAddress = [];
  formSubmitted : boolean = false;
  constructor(
    private fb : FormBuilder,
    private billingService: BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {
    let data = this.popupData ? this.popupData : {};
    if(data){
      this.form.note.setValue(data['note']);
      this.form.id.setValue(data['id']);
    }
    this.searchFaxAddress();
    this.getAllEFax();
  }

  noteForm = this.fb.group({
    note : ['' , [Validators.required]],
    message : ['' , []],
    share_note : [false , []],
    id : ['' , []],
    fax : [null , []],
    phone : ['' , []],
    email : ['' , []],
    type : ['email' , []],
    days : ['' , []],
    subject : ['' , []],
    account_id : [null , []],
    
  });

  get form(){
    return this.noteForm.controls;
  }
  searchFaxAddress()
  {
      this.toFaxAddress$ = this.toFaxAddressinput$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap(term=>this.getFaxAddress(term))
     ) 

  }
  
  getFaxAddress(keyword?:string){

    this.toFaxAddressLoading=true;
     var result= this.billingService.getFaxAddressBook({
      params:{
      keyword : keyword
    }});
    return result.pipe(map(res=>{
      this.toFaxAddressLoading=false;
      //return res['response']['data'];
      return res['response']['data'].map(p=>p.fax);
    },err=>{
      this.toFaxAddressLoading=false;
      return of([]);
    }));
  }
  getAllEFax(){

    var paramObj = {
      params : {
        response : 'all',
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getAlleFax(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        
        this.eFaxAddress=response.data;

      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }
  selectShareType()
  {
    this.removeValidators();
    this.formSubmitted = this.formSubmitted ? false : this.formSubmitted;
    if(this.form.share_note.value || this.type=='share'){
      if(this.form.type.value == "email")
      {
        this.form.email.setValidators([Validators.required,Validators.email]);
        this.form.email.setErrors({required : true});
        this.form.email.updateValueAndValidity();

        this.form.phone.setValidators([Validators.required]);
        this.form.phone.setErrors({required : true});
        this.form.phone.updateValueAndValidity();

        this.form.days.setValidators([Validators.required, Validators.min(1)]);
        this.form.days.setErrors({required : true});
        this.form.days.updateValueAndValidity();

      }
      else if(this.form.type.value=="fax")
      {
        this.form.account_id.setValidators([Validators.required]);
        this.form.account_id.setErrors({required : true});
        this.form.account_id.updateValueAndValidity();

        this.form.fax.setValidators([Validators.required]);
        this.form.fax.setErrors({required : true});
        this.form.fax.updateValueAndValidity();
      }
    }
  }

  removeValidators() {

    this.form.fax.clearValidators();
    this.form.fax.updateValueAndValidity();

    this.form.account_id.clearValidators();
    this.form.account_id.updateValueAndValidity();

    this.form.days.clearValidators();
    this.form.days.updateValueAndValidity();

    this.form.phone.clearValidators();
    this.form.phone.updateValueAndValidity();

    this.form.email.clearValidators();
    this.form.email.updateValueAndValidity();
  }

  shareNoteForm()
  {
    this.formSubmitted=true;
    if(this.noteForm.valid){
      var shareObj = Object.assign({},this.noteForm.getRawValue());
      this.beforeShare(shareObj);
      this.shareData.showHideLoader('show');
        this.billingService.savePatientNotes(shareObj,this.type=='share'?true:false).subscribe(res=>{
          var response = res['response'];
          if(response.code == 0){
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
            this.closeNoteForm();
          
          }else{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);

        });
    }
  }

  beforeShare(obj){

    if(obj.share_note || this.type=='share'){
      if(obj.type=='email'){
        delete obj['fax'];
        delete obj['account_id'];
        delete obj['message'];
        delete obj['subject'];
      }else if(obj.type=='fax'){
        delete obj['days'];
        delete obj['phone'];
        delete obj['email'];
      }
    }else{
      delete obj['fax'];
      delete obj['account_id'];
      delete obj['message'];
      delete obj['subject'];
      delete obj['days'];
      delete obj['phone'];
      delete obj['email'];
      delete obj['type'];
      delete obj['type'];
      delete obj['share_note'];
    }
    obj['pid']=this.pid;
    if( this.type=='share'){
      obj['progress_notes_id']=obj.id;
      delete obj['id'];
      delete obj['share_note'];
    }
  }
  closeNoteForm(isClose=true){
    if(isClose){
      this.NoteUpdated.emit(true);
    }
    this.modalRef.close();
  }
}
