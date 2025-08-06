import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map, tap, catchError } from 'rxjs/operators';
import { PatientService, SettingService } from 'src/app/shared';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dental-procedure-search',
  templateUrl: './dental-procedure-search.component.html',
  styleUrls: ['./dental-procedure-search.component.css']
})
export class DentalProcedureSearchComponent implements OnInit {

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
  @Input('categoryId') categoryId = '';
  @Input('showDescription') showDescription:boolean = false;
  @Input('fieldLabel') fieldLabel:string = '';
  @Input('countLabel') countLabel:string = '';
  @Output() procedureSelected = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();

  showInputLoader : boolean = false;
  procedureList = [];
  modalRef:NgbModalRef;
  procedureDescription:string = '';
  valueChange:any;
  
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
        }else if(change==""){
          this.procedureDescription = "";
        }
      });
    }
    this.loadProcedureSearch();
  }
  ngOnDestroy(){
    if(this.valueChange){
      this.valueChange.unsubscribe();
    }
  }
  ngOnChanges(changes){
    //console.log('Changes:',changes);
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
     
      switchMap(term =>term.length<3?[]:this.getDentalProcedureList(term))
      )
  // procedureFormatter = (procedure) =>{
  //   console.log('Formatw3ter:',procedure);
  //   if(procedure){
  //     if(procedure.id && procedure.name){
  //       this.selectProcedure(procedure.id);
  //       return procedure.name;

  //     }
  //     else{
  //       return procedure;
  //     }
  //   }else{
  //     this.selectProcedure('');
  //   }
  // } 
  procedureFormatter(x){
    // console.log('x in formatter',x);
    return x.id;
  }
  proFormatter = (procedure) =>{
    //  console.log('proFormatter:',procedure);
      this.shortDescription = '';
      if(procedure){
        if(procedure.id && procedure.name){
          this.shortDescription = this.getShortDescription(procedure);
          this.selectProcedure(procedure.id,true);
          return procedure.id;
  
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
  
      this.showInputLoader = true;
       var result= this.settingService.getProcedureLookup({
        params:{
        keyword : keyword,
        // response : 'detailed'
        
      }});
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
    if(formType=="array"){
      setTimeout(() => {
        var value = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].value

        if(typeof(value)=='object'){
      
        }else if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].dirty){
          
          instanceRef.dismissPopup();
          if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName]){
            this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue('');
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
  selectProcedure(id,isManualChange : boolean = false){
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID]){
        this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlID].setValue(id);

        //This is used to get Modifier List against selected procedure
        this.procedureSelected.emit({index : this.groupName , code : id, isManualChange : isManualChange,short_desc:this.shortDescription});
  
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
    if(procedure && procedure['is_active']) {
      if(this.formType=="array"){
        this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue(procedure);
      }else{
        this.procedureDescription = procedure.name;
        this.controlName.setValue(procedure);
      }
      this.modalRef.close();
    }
    else {
      this.toasterService.error('Inactive code selected. please select an active code.');
    }
   
   // this.selectProcedure(procedure.id);

  }

  //When attached procedure's name is updated or changed
  updateProcedureName(procedure){
    //console.log('Updating procedure Name:',procedure,':',this.parentForm.get(this.controlID).value);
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
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].status!="DISABLED"){
        if(this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName]){
          this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].setValue('');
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
    // console.log('Selected Item:',event);
    this.procedureDescription = event.item.name;
  }
  procedureTooltip(){
    var proVal = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName].value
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
        if(str!=""){
         return str;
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
         if(str!=""){
           return val[1];
 
         }
        }

       }
      //  console.log("split2 ---",this.controlName.value);
       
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

        if(str!=""){
         return str;

        }
      }

    }
  }
  /*********************************************************
                      Search Functionality
   ********************************************************/
  dentalProcedures$: Observable<any>;
  procedureLookup$ = new Subject<string>();
  private loadProcedureSearch() {
        
    this.dentalProcedures$ =  this.procedureLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getDentalProcedureList(term)
      )
     ) 
  }
  getDentalProcedureList(key){
    if(key){
      if(key.length>=3){
        this.showInputLoader = true
        let queryParams:any = {
          params:{
            keyword:key,
          }
        }
       
        if(this.categoryId)
            queryParams.params['category_id'] = this.categoryId;

        var result = this.settingService.getDentalProcedureListingByKeyword(queryParams,true);
       
        return result.pipe(
          tap((res) => {
            this.showInputLoader = false;
            return res;
          }),
          catchError(() => {
            this.showInputLoader = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }


  /********************************************************/
  onChangeProcedure(procedure){
    if(procedure){
      if(procedure.id && procedure.name){
        this.selectProcedure(procedure.id);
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
    this.procedureLookup$.next(null);
  }
  onFocusOutInput(selectRef : NgSelectComponent){
    
    if(this.formType=="array"){
      let control = this.parentForm.controls[this.arrayName].controls[this.groupName].controls[this.controlName];
      if(control && control.status!="DISABLED"){
        if(control.value){
          if(
            (typeof control.value == 'string' || 
            typeof control.value == 'undefined') &&
            control.dirty
          ){
            control.reset();
            this.showInputLoader = false;
          }
        }else{
          //This will be implemented in fee schedule
          //If dental procedure control is used there
          // if(this.cType=='feeSchedule'){
          //   control.setValue('All');
    
          // }else{
          //   control.reset();
          // }
          control.reset();
          this.showInputLoader = false;
        }
        this.procedureLookup$.next(null);
        selectRef.filterValue = null;
      }

    }else{
      if(this.controlName.status!="DISABLED"){
        if(this.controlName){
          this.controlName.reset();
        }
      }

    }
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
