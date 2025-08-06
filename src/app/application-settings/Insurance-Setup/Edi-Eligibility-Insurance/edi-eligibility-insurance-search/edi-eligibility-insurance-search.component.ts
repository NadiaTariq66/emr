import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Observable, Subject, of } from 'rxjs';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingService } from 'src/app/shared';
import { debounceTime, distinctUntilChanged, switchMap, tap, catchError } from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'app-edi-eligibility-insurance-search',
  templateUrl: './edi-eligibility-insurance-search.component.html',
  styleUrls: ['./edi-eligibility-insurance-search.component.css']
})
export class EdiEligibilityInsuranceSearchComponent implements OnInit {

 
  //#region " Properties "

  @Input('form') parentForm:FormGroup;
  @Input('name') inputControl : string;
  @Input('id') controlID:string;
  @Input('formSubmitted') formSubmitted;
  @Output('selectedItem') selectedItem:any = new EventEmitter();

  activeModal:NgbActiveModal;
  activeID = '';
  searchFailed = false;
  Loading = false;
  items$: Observable<any[]>;
  itemsLookup$ = new Subject<string>();
  
  //#endregion " Properties "

  //#region " Constructor and hookup Methods "

  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService
  ) { }

  ngOnInit() {

    this.Search();

  }

  ngOnChanges(changes){
    // debugger
    if(changes){
      
      Object.keys(changes).forEach((val)=>{
        this[val] = changes[val].currentValue;
      });
      if(changes && changes.parentForm){
        if(changes.parentForm.currentValue){
          if(changes.inputControl){
            let ctrlVal = changes.parentForm.currentValue.controls[changes.inputControl.currentValue].value
            if(ctrlVal==''){
              changes.parentForm.currentValue.controls[changes.inputControl.currentValue].setValue(null);
            }
          }
        }
      }
    }
  }

  //#endregion " Constructor and hookup Methods "

  //#region " Helper Methods "

  Search(){

    this.items$ =  this.itemsLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getItemsList(term)
      )
    )

  }

  getItemsList(key)
  {
    if(key){
      if(key.length>=3){
        this.Loading = true
        let queryParams:any = {
          keyword:key
        }
        var result = this.settingService.searchEligibilityInsurancesByKeyword(queryParams);
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.Loading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.Loading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }

  displayPopup(content) {

    if(this.parentForm.controls[this.inputControl].status!='DISABLED'){
      this.activeModal = this.modalService.open(content, { size: 'lg' });
    }
  }

  onFocusOutInput(selectRef : NgSelectComponent){

    let control:any = this.parentForm.get(this.inputControl);
    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        this.selectedItem.emit({field:this.inputControl,id:'',form :this.parentForm });
        this.Loading = false;
        this.itemsLookup$.next(null);
        selectRef.filterValue = null;
      }
    }else{
      control.reset();
      this.selectedItem.emit({field:this.inputControl,id:'',form :this.parentForm });
      this.Loading = false;
      this.itemsLookup$.next(null);
      selectRef.filterValue = null;
    }
    
  }

  selectItemFromList(e){
    
    this.parentForm.get(this.inputControl).setValue(e);
    this.activeModal.close();
    let id;
    if(e){
      id = e.id;
    }
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).setValue(id);
    }
    this.activeID = id;
    this.selectedItem.emit({field:this.inputControl,id:id,form :this.parentForm,obj:e.obj});
  }

  onChange(evt){
    // debugger
    let id;
    if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }

    this.parentForm.get(this.inputControl).setValue(evt);
    if(this.parentForm.get(this.controlID)){
        this.parentForm.get(this.controlID).setValue(id);
    }

    this.activeID = id;
    this.selectedItem.emit({field:this.inputControl,id:id,form :this.parentForm,obj:evt});
    this.itemsLookup$.next(null);
  }

  onClear(){
    this.parentForm.get(this.inputControl).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
    this.activeID = '';
    this.selectedItem.emit({field:this.inputControl,id:'',form :this.parentForm});
  }

  //#endregion " Helper Methods "


}
