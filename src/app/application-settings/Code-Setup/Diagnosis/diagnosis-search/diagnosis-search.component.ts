import { Component, OnInit, Input, OnDestroy, Output,EventEmitter, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import {Observable, of} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { SettingService, ShareDataService } from '../../../../shared';

@Component({
  selector: 'app-diagnosis-search',
  templateUrl: './diagnosis-search.component.html',
  styleUrls: ['./diagnosis-search.component.css']
})
export class DiagnosisSearchComponent implements OnInit,AfterViewInit {
@Input('form') form:FormGroup;
@Input('input') inputControl:any;
@Input ('label') label:string = '';
@Input ('countLabel') countLabel:string = '';
@Input('showLabel') showLabel:boolean = true;
@Input('showDescription') showDescription:boolean = false;
@Input('isRequired') isRequired:boolean = false;
@Input('formSubmitted') formSubmitted:boolean = false;
@Input('requiredIndex') requiredIndex = -1;
@Output('result')result:any = new EventEmitter();
@Input('showCountLabel') showCountLabel : boolean = false;
@Input('clearOnSelect') clearOnSelect : boolean = false;
@Input('isInstitutionalCharge') isInstitutionalCharge : boolean = false;
@Input('institutionalDiagnosisSettings') institutionalDiagnosisSettings = null;
@Input('poaControl') poaControl : FormControl = null;
@Input('enableAddButton') enableAddButton : boolean = false;
@Input('requiredError') requiredError = "At least one diagnosis is required";
@Input('setIndex') setIndex = -1;
@Input('itemIndex') itemIndex = -1;
@Output('addButtonEvent') addButtonEvent = new EventEmitter();
@Output('icdKeyPressEvent') icdKeyPressEvent = new EventEmitter();
@ViewChild('diagnosisLookupRef') diagnosisLookupRef;
@Input('dos_date') dos_date = null;




searching:boolean = false;
showInputLoader:boolean = false;
valueChange:any;
// inputControl:any;
activeModal:NgbActiveModal;
popupSettings:any = {
  view:'popup'
}
icdName:any = 'Description here...';

  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    // private seaerchService:CommonSearchService,
    private SettingService: SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService
  ) { }
  ngOnInit() {    
    if(this.inputControl){
      let val = this.inputControl.value;
      if(val.name){
        let descArr = val.name.split('-');
        if(descArr.length>1){
        this.icdName = descArr[1].trim();
  
        }else{
        this.icdName = descArr[0].trim();
        }
        // this.icdName = val.name;
      }else if(val && val.icd10_short_description){
        this.icdName =val.icd10_short_description;
  
      }
      else if(val && val.short_desc){
        this.icdName =val.short_desc;
  
      }
      this.valueChange = this.inputControl.valueChanges.subscribe(change=>{
        this.inputControlValueChanges(change);
      });
    }
    if(this.isInstitutionalCharge){
      this.getDiagnosisPOAListOptions();
    }
  }
  ngAfterViewInit(): void {
    this.focusInput();
  }
  ngOnDestroy(){
    if(this.valueChange){
      this.valueChange.unsubscribe();
    }
  }
  searchDiagnosis = (text$: Observable<string>) =>
  text$.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    tap(() =>{ 
      this.searching = true
      this.showInputLoader=true
    }),
    switchMap(term =>
      {
        if(term.length > 2){
          console.log(this.dos_date);
          let paramObj  = {params:{keyword:term}};
          if(this.dos_date && typeof this.dos_date == 'object'){
            paramObj.params['dos'] = this.shareData.convertDate(this.dos_date);
          }
          return this.SettingService.getDiagnosisListingLookup(paramObj).pipe(
          map((res) =>{
              this.showInputLoader=false;
              if(res['response']['code'] == 0){
                // console.log('res: diagnosis search ---',res);
                return res['response']['data'];
              }
            }
          ),
          catchError(() => {
            this.showInputLoader=false;
            return of([]);
          }))
        }else{
          this.showInputLoader=false;
          return of([]);
        }
      }
    ),
    tap((res) => {this.searching = false;})
  );
  formatter(x){
    // console.log('x diagnosis in formatter',x);
    if(x.icd10_code){
      return x.icd10_code;
    }else{
      return x.code;
    }
    // else{
    //   return x.id;
    // }
  }
  clearLookupSearch(){
    this.inputControl.reset('');
    this.icdName = null;
    this.result.emit('');
  }
  clearLookup(value,diagnosisLookupInstance){
    setTimeout(() => {
      var value = this.inputControl.value;
      if(typeof(value)=='object'){
    
      }else if((typeof value=='string'||typeof value=='undefined') && this.inputControl.dirty){
        
        diagnosisLookupInstance.dismissPopup();
        this.showInputLoader = false;
        if(this.inputControl){
          this.inputControl.reset('');
          this.icdName = null;
          this.result.emit('');
        }
        
      }
    }, 200); 
  }
  selectedItem($event){
    console.log("$event ---",$event)
  
    
    // this.icdName = $event.item.name;
    this.result.emit($event.item);
    // if(this.clearOnSelect){
    //   this.clearLookupSearch();
    // }
  }
  openDiagnosisListPopup(content){
    if(this.inputControl.status !='DISABLED')
       this.activeModal = this.modalService.open(content, { size: 'lg' });
  }
  selectDiagnosisFromList(event){
    // console.log('event select from list ---',event);
    if(event && event['is_active']) {
      this.activeModal.close();
      this.inputControl.setValue(event);
      this.icdName = event.icd10_short_description;
      this.result.emit(event);
    }
    else {
      this.toasterService.error('Inactive code selected. please select an active code.');
    }
    // if(this.clearOnSelect){
    //   this.clearLookupSearch();
    // }
  }
  diagnosisPOAList = [];
  getDiagnosisPOAListOptions(){
    let paramObj = {
      params : {
        cache : true
      }
    }
    this.diagnosisPOAList = [];
    this.SettingService.getDiagnosisPOAUtilities(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code == 0){
        this.diagnosisPOAList = response.data;
        if(this.institutionalDiagnosisSettings && this.institutionalDiagnosisSettings['name']!='admitting' && this.institutionalDiagnosisSettings['name']!='principal'){
          let newArr = [];  
          for(let i=0;i<this.diagnosisPOAList.length;i++){
              if(this.diagnosisPOAList[i]['option_id'] == 'Y' || this.diagnosisPOAList[i]['option_id']=='N'){
                newArr.push(this.diagnosisPOAList[i]);
              }
          }
          this.diagnosisPOAList = Object.assign([],newArr);
        }
        console.log('diagnosisPOAList:',this.diagnosisPOAList);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  addButtonClick(){
    delete this.institutionalDiagnosisSettings['icd10_value'];
    this.addButtonEvent.emit(this.institutionalDiagnosisSettings)
  }
  inputControlValueChanges(change){
    if(change && change.name){
      let descArr = change.name.split('-');
      if(descArr.length>1){
      this.icdName = descArr[1].trim();

      }else{
      this.icdName = descArr[0].trim();
      }
      if(this.clearOnSelect){
        this.clearLookupSearch();
      }

    }else if(change && change.icd10_short_description){
      this.icdName = change.icd10_short_description;
      if(this.clearOnSelect){
        this.clearLookupSearch();
      }
    }
    else if(change && change.short_desc){
      this.icdName = change.short_desc;
    }
    else
      this.icdName = "Description here...";
  }
  onKeyPressed(evt){
    console.log(evt);
    //On Enter key press
    if(evt && evt.keyCode == 13){
      this.icdKeyPressEvent.emit()
    }
  }
  focusInput(){
    if(this.diagnosisLookupRef && this.diagnosisLookupRef.nativeElement){
      if(this.setIndex > 0 && this.itemIndex == 0 && this.inputControl && !this.inputControl.value){
        this.diagnosisLookupRef.nativeElement.focus();
      }
    }
  }
  typeaheadKeydown($event: KeyboardEvent,diagnosisLookupInstance) {
    if (diagnosisLookupInstance.isPopupOpen()) {
      setTimeout(() => {
        const popup = document.getElementById(diagnosisLookupInstance.popupId);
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
