import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbModal, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingService } from 'src/app/shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, tap, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-drugs-search',
  templateUrl: './drugs-search.component.html',
  styleUrls: ['./drugs-search.component.css']
})
export class DrugsSearchComponent implements OnInit {

  //#region " Properties "

  @Input('form') parentForm:FormGroup;
  @Input('name') inputControl : string;
  @Input('id') controlID:string;
  @Input('formSubmitted') formSubmitted;
  @Output('selectedDrug') selectedDrug:any = new EventEmitter();

  activeModal:NgbActiveModal;
  activeID = '';
  searchFailed = false;
  Loading = false;
  drugs$: Observable<any[]>;
  drugsLookup$ = new Subject<string>();

  //#endregion

  //#region " Constructor and hookup Methods "
  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService
  ) { }

  ngOnInit() {

    this.loadDrugsSearch();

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

  //#endregion

  //#region " Helper Methods "

  loadDrugsSearch(){

    this.drugs$ =  this.drugsLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getDrugsList(term)
      )
    )

  }

  getDrugsList(key){

      if(key){
        if(key.length>=3){
          this.Loading = true
          let queryParams:any = {
            keyword:key,
          }
          var result = this.settingService.searchDrugsListingByKeyword(queryParams);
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

  displayDrugs(content) {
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
        this.selectedDrug.emit({field:this.inputControl,id:'',form :this.parentForm });
        this.Loading = false;
        this.drugsLookup$.next(null);
        selectRef.filterValue = null;
      }
    }else{
      control.reset();
      this.selectedDrug.emit({field:this.inputControl,id:'',form :this.parentForm });
      this.Loading = false;
      this.drugsLookup$.next(null);
      selectRef.filterValue = null;
    }
    
  }

  selectDrugFromList(e){
    
    this.parentForm.get(this.inputControl).setValue(e.obj);
    this.activeModal.close();
    let id;
    if(e){
      id = e.id;
    }
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).setValue(id);
    }
    this.activeID = id;
    this.selectedDrug.emit({field:this.inputControl,id:id,form :this.parentForm,obj:e.obj});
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

    this.selectedDrug.emit({field:this.inputControl,id:id,form :this.parentForm,obj:evt});
    this.drugsLookup$.next(null);
  }

  onClear(){
    this.parentForm.get(this.inputControl).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
    this.selectedDrug.emit({field:this.inputControl,id:'',form :this.parentForm});
  }

  //#endregion
}
