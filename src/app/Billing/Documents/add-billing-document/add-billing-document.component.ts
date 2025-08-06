import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { PatientService, ShareDataService } from 'src/app/shared';
import { environment } from 'src/environments/environment';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-add-billing-document',
  templateUrl: './add-billing-document.component.html',
  styleUrls: ['./add-billing-document.component.css']
})
export class AddBillingDocumentComponent implements OnInit {

  constructor(
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
    private fb : FormBuilder,
    private router : Router,
    private modalService : NgbModal,
    private patientService : PatientService
  ) { }

  ngOnInit() {
    if(this.isPatientDocumentModule){
      this.documentForm.addControl('id', this.fb.control('', []));
      this.documentForm.addControl('url', this.fb.control('', []));
      this.documentForm.addControl('date', this.fb.control(this.shareData.getToday(),[]));
      this.getPatientDocumentCategories();
      if(this.view == 'popup'){
        if(this.selectedDocument){
          this.bindPatientDocumentData();
        }
      }
    }else {
      this.getDocumentCategories();
      if(this.view == 'popup'){
        if(this.document_id){
          this.selectedID = this.document_id;
          this.searchDocument();
        }
      }
    }
    
  }
  documentCategories : Array<any> = [];
  formSubmitted : boolean = false;
  selectedID = '';
  practice_id = localStorage.getItem('current_practice_id');
  maxDateLimit = this.shareData.getToday();
  webURLPatterns = "^(https?|ftp):\\/\\/[a-zA-Z0-9\\-\\.]+\\.[a-zA-Z]{2,6}(:[0-9]{1,5})?(\\/\\S*)?$";


  @Input('billing_charge_id') billing_charge_id = '';
  @Input('claim_id') claim_id = '';
  @Input('plan_id') plan_id = '';
  @Input('view') view = 'template';
  @Input('addDocumentPopupRef') addDocumentPopupRef;
  @Input('document_id') document_id;
  @Input('component') component = '';
  @Input('batch_id') batch_id = '';
  @Input('pid') pid = '';
  @Input('isPatientDocumentModule') isPatientDocumentModule = '';
  @Input('selectedDocument') selectedDocument = null;
  @Output('documentAdded') documentAdded = new EventEmitter();
  getDocumentCategories(){
    this.shareData.showHideLoader('show');
    this.documentCategories = [];
    let paramObj = {
      params : {
        cache : true,
      }
    }
    this.billingService.getDocumentCategoriesUtility(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.documentCategories = response.data;
      }else{
        this.toasterService.error(response.msg);
      }


    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.error.message?err.error.message : err.message);
    });
  }
  documentForm = this.fb.group({
    provider_name: ['',[]],
    assign_uid: ['',[]],
    pid : ['',[]],
    create_task:[false,[]],
    category_id : [null,[]],
    documents : this.fb.array([
      this.fb.group({
        id : ['',[]],
        billing_charge_id : ['',[]],
        billing_claim_id : ['',[]],
        plan_id : ['',[]],
        batch_id : ['',[]],
        title : ['',[Validators.required]],
        category_id : [null,[Validators.required]],
        description : ['',[]],
        document : ['',[Validators.required]],
        fileSource : ['',[Validators.required]],
        fileName : ['',[]],
        uuid : ['',[]],
        mime_type : ['',[]],
        date : [this.shareData.getToday(),[]]
      })
    ])
  });
  private get DocControlsArr(): FormArray {
    return this.documentForm.get('documents') as FormArray;
  };
  addDocControlWraper(){
    let docFg =  this.fb.group({
      id : ['',[]],
      billing_charge_id : ['',[]],
      billing_claim_id : ['',[]],
      plan_id : ['',[]],
      batch_id : ['',[]],
      title : ['',[Validators.required]],
      category_id : [null,[Validators.required]],
      description : ['',[]],
      document : ['',[Validators.required]],
      fileSource : ['',[Validators.required]],
      fileName : ['',[]],
      uuid : ['',[]],
      mime_type : ['',[]],
      date : [this.shareData.getToday(),[]]
    });
    this.DocControlsArr.push(docFg);
  }
  removeDocControl(index: number = 0) {
    this.DocControlsArr.removeAt(index);
  }
  deleteDocRow(popupRef,idx){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        let docID = this.DocControlsArr.at(idx).get('id').value;
        if(docID){
          this.shareData.showHideLoader('show');
          var paramObj = {id : docID};
          this.billingService.deleteBillingDocument(paramObj).subscribe(res=>{
            let response = res['response'];
            this.shareData.showHideLoader('hide');
            if(response.code == 0){
              this.toasterService.success(response.msg);
              if(this.DocControlsArr.length == 1){
                this.DocControlsArr.reset();
                this.DocControlsArr.at(0).get('document').setValidators([Validators.required]);
                this.DocControlsArr.at(0).get('document').updateValueAndValidity();
                this.DocControlsArr.at(0).get('fileSource').setValidators([Validators.required]);
                this.DocControlsArr.at(0).get('fileSource').updateValueAndValidity();
              }else{
                this.removeDocControl(idx);
              }
            }else{
              this.toasterService.error(response.msg);
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.error.message?err.error.message : err.message);
          });
        }else{
          if(this.DocControlsArr.length == 1){
            this.DocControlsArr.reset();
          }else{
            this.removeDocControl(idx);
          }
        }
        
      }
    }); 
  }
  createDocumentControls(length){
    for(let i = 1;i<length;i++){
      this.DocControlsArr.push(
        this.fb.group({
          id : ['',[]],
          billing_charge_id : ['',[]],
          billing_claim_id : ['',[]],
          plan_id : ['',[]],
          batch_id : ['',[]],
          title : ['',[Validators.required]],
          category_id : [null,[Validators.required]],
          description : ['',[]],
          document : ['',[]],
          fileSource : ['',[]],
          fileName : ['',[]],
          uuid : ['',[]],
          mime_type : ['',[]],
          date : [this.shareData.getToday(),[]]
        })
      );
    }
    this.DocControlsArr.at(0).get('document').clearValidators();
    this.DocControlsArr.at(0).get('document').updateValueAndValidity();
    this.DocControlsArr.at(0).get('fileSource').clearValidators();
    this.DocControlsArr.at(0).get('fileSource').updateValueAndValidity();
  }


  closeDocument(){
    this.router.navigate(['/billing/documents']);    
  }
  saveDocument(){
    this.formSubmitted = true;
    if(this.documentForm.valid){
      if(this.isPatientDocumentModule){
        this.savePatientDocs();
      }else{
        this.saveBillingDocs();
      }
    }
  }
  customSearchFn(term: string, item) {
    term = term.toLowerCase();
    return item.Category.name.toLowerCase().indexOf(term) > -1;
  }
  onDocumentSelected(event,i){
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      var file_type = file.type;
      let fileSize = file.size / 1000000;
      let filename : string = file.name;
      let filenameArr = filename.split('.');
      let newName = '';
      for(let i=0;i<filenameArr.length-1;i++){
        if(newName){
          newName += '.';
        }
        newName = newName + filenameArr[i];
      }
      if(fileSize>50){
        this.toasterService.error('File size exceeded 50 Mb.');
        this.DocControlsArr.at(i).get('document').setValue('');
        this.DocControlsArr.at(i).get('fileSource').setValue('');
        (<HTMLInputElement>document.getElementById(`file-${i}`)).value = '';
        return;
      }

      this.DocControlsArr.at(i).get('fileSource').setValue(file);
      this.DocControlsArr.at(i).get('title').setValue(newName);
      this.DocControlsArr.at(i).get('fileName').setValue(filename.slice(0,30));
      this.DocControlsArr.at(i).get('uuid').setValue('');
      this.DocControlsArr.at(i).get('mime_type').setValue(file_type);
      if(this.isPatientDocumentModule){
        var fd = new FormData();
        fd.append('file', file);
        fd.append('type', file_type);
        fd.append('file_type', file_type);
        
        this.shareData.showHideLoader('show');
        this.patientService.uploadAttachment(fd,{}).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          if(response.code==0){
            this.toasterService.success(response.msg);
            if(response.data){
              this.DocControlsArr.at(i).get('uuid').setValue(response.data['attachment_id']);
            }
          }else if(response.code==-1){
            this.toasterService.error(response.msg);
          }
        },err=>{  
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    }
  }
  searchDocument(currPage = 1){
    var paramObj = {
      params : {
      }
    }
   
    this.shareData.showHideLoader('show');
    paramObj.params['billing_charge_id'] = this.billing_charge_id;
    paramObj.params['claim_id'] = this.claim_id;
    paramObj.params['plan_id'] = this.plan_id;
    paramObj.params['batch_id'] = this.batch_id;
    paramObj.params['id'] = this.document_id;
    this.billingService.searchBillingDocuments(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          let documentList = response.data['documents']?response.data['documents']:response.data;
          this.createDocumentControls(documentList.length);
          for(let i=0;i<documentList.length;i++){
            documentList[i]['fileName'] =  documentList[i]['title'].slice(0,30);
            let str : string = '';
          }
          this.DocControlsArr.patchValue(documentList);
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef){
    let uuid = document.get('uuid').value;
    if(!uuid){
      return;
    }
    let mime_type = document.get('mime_type').value;
    this.documentTitle = document.get('title').value;
    this.viewDocURL = '';
    this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + uuid + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
    if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
      'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
    'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(mime_type)>=0){

    }else{
      var document_baseUrl = this.viewDocURL;
      document_baseUrl = encodeURIComponent(document_baseUrl);
      this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
    }
  }
  getPatientDocumentCategories(){
    this.shareData.showHideLoader('show');
    this.documentCategories = [];
    let paramObj = {
      params : {
        cache : true,
      }
    }
    this.patientService.getPatientDocCategories(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.documentCategories = response.data;
      }else{
        this.toasterService.error(response.msg);
      }


    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.error.message?err.error.message : err.message);
    });
  }
  savePatientDocs(){
    console.log(this.documentForm.value);
    let formObj = this.documentForm.value;
    let postObj = {};
    let providerIds = [];
    if(formObj && formObj['provider_name'] && formObj['provider_name'].length>0){
      for(let i=0;i<formObj['provider_name'].length;i++){
        if(formObj['provider_name'][i] && formObj['provider_name'][i]['User'] && formObj['provider_name'][i]['User']['id']){
          providerIds.push(formObj['provider_name'][i]['User']['id']);
        }
      }
    }
    if(providerIds.length>0){
      postObj['assign_uid'] = providerIds.join(',');
    }
    if(this.pid){
      postObj['pid'] = this.pid;
    }
    if(!formObj['id']){
      postObj['create_tast'] = formObj['create_task'];
    }else{
      postObj['id'] = formObj['id'];
    }
    postObj['practiceId'] = this.practice_id;
    if(formObj['date']){
      postObj['date'] = this.shareData.convertDate(formObj['date']);
    }
    let documentsArr = [];
    for(let i=0;i<this.DocControlsArr.length;i++){
      let doc = this.DocControlsArr.at(i);
      let documentObj = {
        title : doc.get('title').value,
        category_id : doc.get('category_id').value,
        description : doc.get('description').value,
        uuid : doc.get('uuid').value,
        mime_type : doc.get('mime_type').value,
        date : doc.get('date').value
      };
      if(documentObj['date']){
        documentObj['date'] = this.shareData.convertDate(documentObj['date']);
      }
      documentsArr.push(documentObj);
    }
    postObj['documents'] = documentsArr;
    this.shareData.showHideLoader('show');
    this.patientService.uplaoadPatientDocuments(postObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.toasterService.success(response.msg);
        if(this.view == 'template'){
          this.router.navigate(['/billing/documents']);
        }else if(this.view == 'popup'){
          if(this.addDocumentPopupRef){
            this.documentAdded.emit();
            this.addDocumentPopupRef.close();
          }
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.error?err.error.message : err.message);
    });
  }
  saveBillingDocs(){
    this.shareData.showHideLoader('show');
    let formData = new FormData();
    for(let i=0;i<this.DocControlsArr.length;i++){
      let doc = this.DocControlsArr.at(i);
      formData.append(`data[${i}][id]`, doc.get('id').value);
      formData.append(`data[${i}][billing_charge_id]`, this.billing_charge_id);
      formData.append(`data[${i}][billing_claim_id]`, this.claim_id);
      formData.append(`data[${i}][batch_id]`, doc.get('batch_id').value?doc.get('batch_id').value:this.batch_id);
      formData.append(`data[${i}][plan_id]`, this.plan_id);
      formData.append(`data[${i}][title]`, doc.get('title').value);
      formData.append(`data[${i}][description]`, doc.get('description').value);
      formData.append(`data[${i}][category_id]`, doc.get('category_id').value);
      formData.append(`data[${i}][document]`, doc.get('fileSource').value);
      formData.append(`data[${i}][uuid]`, doc.get('uuid').value);
    }
    this.billingService.saveBillingDocuments(formData).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.toasterService.success(response.msg);
        if(this.view == 'template'){
          this.router.navigate(['/billing/documents']);
        }else if(this.view == 'popup'){
          if(this.addDocumentPopupRef){
            this.documentAdded.emit();
            this.addDocumentPopupRef.close();
          }
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.error?err.error.message : err.message);
    });
  }
  onGlobalDateSelect(){
    let selectedDate = this.documentForm.get('date').value;
    this.DocControlsArr.controls.forEach(control => {
      control.get('date').setValue(selectedDate);
    });
  }
  onGlobalCategoryChange(){
    let category_id = this.documentForm.get('category_id').value;
    this.DocControlsArr.controls.forEach(control => {
      control.get('category_id').setValue(category_id);
    });
  } 
  bindPatientDocumentData(){
    let providerList = [];
    for(let i=0;i<this.selectedDocument['assign_to'].length;i++){
      let provider = this.selectedDocument['assign_to'][i];
      if(provider && provider['assign_id']){
        providerList.push({
          User : {
            id : provider['assign_id'],
            name :provider['assign_name']
          }
        });
      }
    }
    this.documentForm.get('provider_name').setValue(providerList);
    this.documentForm.get('pid').setValue(this.selectedDocument['pid']);
    this.documentForm.get('id').setValue(this.selectedDocument['id']);
    this.documentForm.get('category_id').setValue(this.selectedDocument['category_id']);
    this.documentForm.get('url').setValue(this.selectedDocument['url']);
    if(this.selectedDocument['date']){
      this.documentForm.get('date').setValue(this.shareData.convertDate(this.selectedDocument['date'],true));
    }
    let docArrObj = {
      title : this.selectedDocument['title'],
      category_id : this.selectedDocument['category_id'],
      description : this.selectedDocument['description'],
      document : '',
      fileSource : null,
      fileName : this.selectedDocument['file_title'],
      uuid : this.selectedDocument['uuid'],
      mime_type : this.selectedDocument['mime_type'],
      date : this.shareData.convertDate(this.selectedDocument['date'],true)
    }
    this.DocControlsArr.at(0).patchValue(docArrObj);
    
    this.DocControlsArr.at(0).get('document').clearValidators();
    this.DocControlsArr.at(0).get('document').updateValueAndValidity();
    this.DocControlsArr.at(0).get('fileSource').clearValidators();
    this.DocControlsArr.at(0).get('fileSource').updateValueAndValidity();
  }


}


