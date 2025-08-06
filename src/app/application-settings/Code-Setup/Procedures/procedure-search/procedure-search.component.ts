import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { SettingService } from 'src/app/shared';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-procedure-search',
  templateUrl: './procedure-search.component.html',
  styleUrls: ['./procedure-search.component.css']
})
export class ProcedureSearchComponent implements OnInit,AfterViewInit  {

  @Input() parentForm;
  @Input() controlName;
  @Input() controlID;
  @Input() formSubmitted;
  @Input() rowSubmitted;
  @Input() formType = '';
  @Input() groupName;
  @Input() arrayName;
  @Input() updatedProcedure;
  @Input() isPopup = true;
  @Input() isFromIMO = true;
  @Input('showDescription') showDescription:boolean = false;
  @Input('fieldLabel') fieldLabel:string = '';
  @Input('countLabel') countLabel:string = '';
  @Input('clearOnSelect') clearOnSelect : boolean = false;
  @Input('is_revenue_code') is_revenue_code:boolean = false;
  @Input('isInstitutionalCharge') isInstitutionalCharge : boolean = false;
  @ViewChild('procedureLookup') procedureLookupEleRef;
  @Output() procedureSelected = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();
  @Output() removeProcedureEvt = new EventEmitter<any>();
  @Output() removePpsEvt = new EventEmitter<any>();
  @Input('billingChargePayment') billingChargePayment = [];
  @Input('billingClaims') billingClaims = [];
  @Input('readonly') readonly = false;
  showInputLoader : boolean = false;
  procedureList = [];
  modalRef:NgbModalRef;
  procedureDescription:string = '';
  valueChange:any;
  currentProcedure:object = {};
  shortDescription = '';
  constructor(
    private settingService : SettingService,
    private modalService : NgbModal,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {
    if(this.controlName.value && this.controlName.value!=''){
      let val = this.controlName.value
      if(val && val.name){
        this.procedureDescription = val.name;
        let descArr = this.procedureDescription.split('-');
        if(descArr.length>1){
          this.procedureDescription = descArr[1].trim();
        }else{
          this.procedureDescription = descArr[0].trim();
        }
      }
    }
    if(this.controlName.valueChanges){
      this.valueChange = this.controlName.valueChanges.subscribe(change=>{
        // console.log("change on input ---", change);
        
        if(change && change.name){
          this.procedureDescription = change.name;
          let descArr = this.procedureDescription.split('-');
          if(descArr.length>1){
          this.procedureDescription = descArr[1].trim();

          }else{
          this.procedureDescription = descArr[0].trim();
          }
          
          if(this.clearOnSelect){
            this.clearLookupSearch();
          }
        }else if(change==""){
          this.procedureDescription = "";
        }
      });
    }
  }
  ngOnDestroy(){
    if(this.valueChange){
      this.valueChange.unsubscribe();
    }
  }
  ngOnChanges(changes){
    if(changes){
      //When attached procedure's name is updated it must
      //be updated in field also
      if(changes['updatedProcedure']){
        if(changes['updatedProcedure']['currentValue']){
          this.updateProcedureName(changes.updatedProcedure.currentValue);
        }
      }
    }
  }
  searchProcedure = (text$: Observable<string>) =>

      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
     
      switchMap(term =>term.length<3?[]:this.getProcedureList(term))
      )
  procedureFormatter(x){
    return x.id;
  }
  proFormatter = (procedure) =>{
    this.currentProcedure = {};
    this.shortDescription = '';
    if(procedure){
      if(procedure.id && procedure.name){
        this.shortDescription = this.getShortDescription(procedure);
        if(this.isInstitutionalCharge) {
          this.currentProcedure = procedure;
          this.currentProcedure['isInstitutionalCharge'] = this.isInstitutionalCharge;
          this.currentProcedure['is_revenue_code'] = this.is_revenue_code;
          this.currentProcedure['isSelectedFromList'] = this.currentProcedure.hasOwnProperty('created_by') ? true : false;
        }
        if(!procedure.isbindByRevenue) {
          this.selectProcedure(procedure.id,true,(procedure.is_custom_code? procedure.pseudo_code:''));
        }
        
        return this.is_revenue_code && this.currentProcedure['isSelectedFromList'] ? procedure.revenue_code : (procedure.is_custom_code? procedure.pseudo_code:procedure.id);

      }
      else{
        //Display only Code not Discription 
        //SO split in Edit State
        var newProcedure = procedure.split('-');
        if(newProcedure[0]){
          return newProcedure[0];
        }else{
          return procedure;

        }
      }
    }else{
      this.selectProcedure('');
    }
  } 
  getProcedureList(keyword?:string){
    let practice_id = localStorage.getItem('current_practice_id');
    if(practice_id == '67'){
      this.isFromIMO = false;
    }
    this.showInputLoader = true;
     var result= this.settingService.getProcedureLookup({
      params:{
      keyword : keyword,
      is_imo : this.isFromIMO,
      // response : 'detailed'
      
    }},false,this.is_revenue_code);
    return result.pipe(map(res=>{
    this.showInputLoader = false;
    this.procedureList = res['response']['data'];
      
      return res['response']['data']
    },err=>{
    this.showInputLoader = false;

    }))
  }
  clearLookup( val, instanceRef, formType){
    // console.log("clear lookup ---");
    let selfObj = this;
    if(formType=="array"){
      setTimeout(() => {
        var value = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].value

        if(typeof(value)=='object'){
      
        }else if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].dirty){
          
          instanceRef.dismissPopup();    
          if(this.isInstitutionalCharge && value != '') {
            this.selectProcedure(value,true);
            if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID])
              this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].setValue(value);
            if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName])
              this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue(value);
          }else {
            if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName]){
              let isIdExistInPaymentOrClaim=false
              if(this.parentForm.controls[this.arrayName].controls[this.groupName].value && this.parentForm.controls[this.arrayName].controls[this.groupName].value.id){
                isIdExistInPaymentOrClaim=this.checkProcedurePaymentOrClaimExist(this.parentForm.controls[this.arrayName].controls[this.groupName].value.id);
              }
              if(!isIdExistInPaymentOrClaim){
                value=this.parentForm.controls[this.arrayName].controls[this.groupName].value?this.parentForm.controls[this.arrayName].controls[this.groupName].value.cpt_code:'';
                this.parentForm.controls[this.arrayName].controls[this.groupName].controls['cpt_code_obj'].setValue('');
                this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue('');
                this.removeProcedureEvt.emit({removeProcedure:true,id:value,crossRemove:true});
              }else if(isIdExistInPaymentOrClaim){
                 this.toasterService.error(`This  ${this.parentForm.controls[this.arrayName].controls[this.groupName].value.cpt_code} code cannot be deleted because this is associated with Payment or Claim.`);
              }             
            }
          }
          this.showInputLoader = false;
        }
      }, 200);

    }else{
      setTimeout(() => {
        var value = this.controlName.value;
        if(typeof(value)=='object'){
        }else if((typeof value=='string'||typeof value=='undefined') && this.controlName.dirty){
          instanceRef.dismissPopup();
          if(this.controlName){
            this.controlName.setValue('');
          }
        }
      }, 200);
    }
  }
  selectProcedure(id,isManualChange : boolean = false,pseudo_code:string=null){            
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName].controls[this.groupName] && this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID]){
        this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].setValue(id);
        //This is used to get Modifier List against selected procedure
        if(this.isInstitutionalCharge) {
          this.procedureSelected.emit({index : this.groupName , code : id, isManualChange : isManualChange,currentProcedure:this.currentProcedure,controlID : this.controlID,short_desc:this.shortDescription,pseudo_code:pseudo_code});
        }else {
          this.procedureSelected.emit({index : this.groupName , code : id, isManualChange : isManualChange,controlID : this.controlID,short_desc:this.shortDescription,pseudo_code:pseudo_code});
        }
  
      }      
    }else{

      if(this.parentForm.get(this.controlID)){
        this.parentForm.get(this.controlID).setValue(id);
    
      }

    }


  }
  openProcedureSearchPopup2(popupRef){
    this.modalRef = this.modalService.open(popupRef,{size:'lg'});
  }
  openProcedureSearchPopup(popupRef){
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].status!='DISABLED'){
        this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
        this.modalRef.result.then(resultRes=>{
        });
      }

    }else{
      if(this.controlName.status!='DISABLED'){
        this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
        this.modalRef.result.then(resultRes=>{
        });
      }

    }
    
  }

  //When procedure is loaded by double-click or from listing menu
  selectProcedureFromList(procedure){
    ///console.log('Selected procedure sd...:',procedure)
    if(procedure && procedure['is_active']) {

      if(this.formType=="array"){
        if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName]){
          let isIdExistInPaymentOrClaim =false
          if(this.parentForm.controls[this.arrayName].controls[this.groupName].value && this.parentForm.controls[this.arrayName].controls[this.groupName].value.id){
            isIdExistInPaymentOrClaim=this.checkProcedurePaymentOrClaimExist(this.parentForm.controls[this.arrayName].controls[this.groupName].value.id);
          }
          if(!isIdExistInPaymentOrClaim){
            this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue(procedure);
            if(this.is_revenue_code) {
              procedure.isbindByRevenue = true;
              this.parentForm.controls[this.arrayName].controls[this.groupName].controls['procedure_name'].setValue(procedure);
            }
          }else{
            this.toasterService.error(`This  ${this.parentForm.controls[this.arrayName].controls[this.groupName].value.cpt_code} code cannot be updated because this is associated with Payment or Claim.`)
          }
        }
      }else{
        this.procedureDescription = procedure.name;
        this.controlName.setValue(procedure);
        this.procedureSelected.emit(procedure);
      }
      this.modalRef.close();
    }
    else {
      this.toasterService.error('Inactive code selected. please select an active code.');
    }
    
  }

  //When attached procedure's name is updated or changed
  updateProcedureName(procedure){
    if(this.formType=="array"){
      if(this.controlName.value==procedure.id){
        this.controlName.setValue(procedure.name);
      }
    }else{
      if(this.parentForm.get(this.controlID).value==procedure.id){
        this.controlName.setValue(procedure.name);
      }
    }
    

  }
  clearLookupSearch(){
    let value='';
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].status!="DISABLED"){
        if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName]){
          let isIdExistInPaymentOrClaim =false
          if(this.parentForm.controls[this.arrayName].controls[this.groupName].value && this.parentForm.controls[this.arrayName].controls[this.groupName].value.id){
            isIdExistInPaymentOrClaim=this.checkProcedurePaymentOrClaimExist(this.parentForm.controls[this.arrayName].controls[this.groupName].value.id);
          }
          if(!isIdExistInPaymentOrClaim){
              value=this.parentForm.controls[this.arrayName].controls[this.groupName].value?this.parentForm.controls[this.arrayName].controls[this.groupName].value.cpt_code:'';
              this.parentForm.controls[this.arrayName].controls[this.groupName].controls['cpt_code_obj'].setValue('');
              this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue('');
              this.removeProcedureEvt.emit({removeProcedure:true,id:value,crossRemove:true});
          }else if(isIdExistInPaymentOrClaim){
            this.toasterService.error(`This  ${this.parentForm.controls[this.arrayName].controls[this.groupName].value.cpt_code} code cannot be deleted because this is associated with Payment or Claim.`)
          }
        }
      }

    }else{
      if(this.controlName.status!="DISABLED"){
        if(this.controlName){
          this.controlName.setValue('');
  
        }
      }

    }
    
    
  }

  selectedItem(event){
    this.procedureDescription = event.item.name;
    if(this.formType != 'array'){
      this.procedureSelected.emit(event.item);
    }
  }
  procedureTooltip(){
    var proVal = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].value;
    let cptCode = this.parentForm.controls[this.arrayName].controls[this.groupName].controls['id'].value && this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].value ? this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].value:'';
    let pseudo_code = this.parentForm.controls[this.arrayName].controls[this.groupName].controls['pseudo_code'].value;
    if(proVal){
      
      var val;
      if(proVal.name){
        val = proVal.name;
      }else{
        val = proVal;
      }
      val = val.split('-');
      if(val[1]){
        var str : string = val[1];
        str = str.trim();
        if(val && val.length>2){
          str = '';
          for(let i=1;i<val.length;i++){
            str = str + val[i].trim();
            if(i != val.length-1){
              str = str + '-';
            }
          }
        }
        if(str!=""){
          if(cptCode && pseudo_code){
            return cptCode? cptCode+'-'+str:str;
          }else{
            return proVal.is_custom_code && proVal.pseudo_code? proVal.id+'-'+str:str;
          }
        }
      }
    }else if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].value){
       var val = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].value;
       var valType = typeof val;
       if(valType=="string"){
        val = val.split('-');
        if(val[1]){
          var str : string = val[1];
          str = str.trim();
          if(val && val.length>2){
            str = '';
            for(let i=1;i<val.length;i++){
              str = str + val[i].trim();
              if(i != val.length-1){
                str = str + '-';
              }
            }
          }
          if(str!=""){
           return str;
  
          }
        }
       }
    }
  }
  getShortDescription(proVal){
    if(proVal){
      var val;
      if(proVal.name){
        val = proVal.name;
      }else{
        val = proVal;
      }
      val = val.split('-');

      if(val[1]){
        var str : string = val[1];
        str = str.trim();
        if(val && val.length>2){
          str = '';
          for(let i=1;i<val.length;i++){
            str = str + val[i].trim();
            if(i != val.length-1){
              str = str + '-';
            }
          }
        }
        if(str!=""){
         return str;

        }
      }

    }
  }
  ngAfterViewInit(): void {
    if(this.groupName && this.groupName>0){
      let ctrlVal = '';
      if(this.formType=="array"){
        if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID]){
          ctrlVal = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].value;
        }      
      }else{
  
        if(this.parentForm.get(this.controlID)){
          ctrlVal = this.parentForm.get(this.controlID).value;
        }
  
      }
      if(!ctrlVal){
        this.procedureLookupEleRef.nativeElement.focus();
      }
    }
  }
  checkProcedurePaymentOrClaimExist(id){
      let isIdExistInPaymentOrClaim=false;
      for (const payment of this.billingChargePayment) {
        const procedureIDs = payment.BillingChargePaymentsDetails.map(proc => proc.billing_charge_procedure_id);
          if (procedureIDs.includes(id)) {
            isIdExistInPaymentOrClaim=true;
            break;
          }
      }
      if(!isIdExistInPaymentOrClaim){
        for (const claim of this.billingClaims) {
          if (claim['billing_charge_procedure_ids'].indexOf(id) > -1) {
            isIdExistInPaymentOrClaim=true;
            break;
          }
        }
      }
      return isIdExistInPaymentOrClaim;
  }
  typeaheadKeydown($event: KeyboardEvent,procedureLookupInstance) {
    if (procedureLookupInstance.isPopupOpen()) {
      setTimeout(() => {
        const popup = document.getElementById(procedureLookupInstance.popupId);
        const activeElements = popup.getElementsByClassName('active');
        if (activeElements.length === 1) {
          const elem = (activeElements[0] as any);
          //elem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          elem.scrollIntoViewIfNeeded();
        }
      });
    }
  }
}
