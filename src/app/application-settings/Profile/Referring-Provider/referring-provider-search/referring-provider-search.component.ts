import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import {Observable, of} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { CommonSearchService, SettingService } from '../../../../shared';

@Component({
  selector: 'app-referring-provider-search',
  templateUrl: './referring-provider-search.component.html',
  styleUrls: ['./referring-provider-search.component.css']
})
export class ReferringProviderSearchComponent implements OnInit {
  @Input('form') parentForm:FormGroup;
  @Input('name') inputControl:string;
  @Input('idInputControl') idInputControl:any = null;
  @Input('formSubmitted') formSubmitted:boolean = false;
  @Input('validationLabel')validationLabel:string = 'Referring Provider';

  @Output('selectedProvider') selectedProvider:any = new EventEmitter();
  @Output('results') results:EventEmitter<any> = new EventEmitter();
  model: any;
  searching = false;
  searchFailed = false;
  referringProvidersList:any = [];
  closeResult: string;
  activeModal:NgbActiveModal;
  providerFieldType:string = 'referring';
  selectedProviderType:string = 'referring';
  title:string = 'referring';

  showInputLoader : boolean = false;
  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private seaerchService:CommonSearchService,
    private SettingService: SettingService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    this.providerFieldType = this.inputControl.split('_')[0];
    // console.log("provider type ---", this.providerFieldType,'type ----',this.inputControl.split('_')[0]);
    this.title = this.inputControl.split('_')[0];
    this.title = this.title.charAt(0).toUpperCase() + this.title.slice(1);
  }

  providerSearch = (text$: Observable<string>) =>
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
          return this.SettingService.searchProviders({keyword:term, provider_type:"referring"}).pipe(
          tap((res) => {
            // console.log("res: search provider ---",res);
            this.showInputLoader=false;
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.showInputLoader=false;
            return of([]);
          }))
        }else{
          this.searchFailed = false;
          this.showInputLoader=false;
          return of([]);
        }
      }
    ),
    tap((res) => {this.searching = false;})
  );

  displayProviders(content) {
    if(this.parentForm.controls[this.inputControl].status!='DISABLED'){
    this.selectedProviderType = 'referring';
    this.activeModal = this.modalService.open(content, { size: 'lg' });
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  getAllProviders(){
      this.SettingService.getAllProviders('rendering').subscribe(res=>{
      if(res['response']['code']==0){
        this.referringProvidersList = res['response']['data'];
      }
      },err=>{
        //console.log('provider listing Err:',err);
      });
  }
  formatter(r){
    if(r.User){
      return r.User.name
    }else if(r.label){
      return r.label;
    }else if(r.name){
      return r.name;
    }else{
      return r;
    }
  }
  selectedItem(i){
    // let me = this;
    // return function(i){
      
      console.log("i --- ",i);
      let val:any;
      if(i.item){
        val = i.item.id;
      }else if(i.id){
        val = i.id;
      }
      if(this.parentForm.get(this.idInputControl)){
        this.parentForm.get(this.idInputControl).setValue(val);
      }else{
        this.parentForm.get(this.inputControl).setValue(val);
      }
      this.results.emit(i.item);
      this.selectedProvider.emit({obj:i.item});
    // }
  }
  selectProviderFromList(p){
    console.log("selectProviderFromList --- ",p);
    if(p.active || (p['User'] && p['User']['user_status'])) {
      this.parentForm.get(this.inputControl).setValue(p);
      if(this.providerFieldType == 'primary'){
        if(!this.parentForm.contains('primary_care_type')){
          this.parentForm.addControl('primary_care_type',new FormControl(''));
        }
        this.parentForm.controls['primary_care_type'].setValue(this.selectedProviderType);
      }
      if(p){
        if(p.id){
          if(this.parentForm.get(this.idInputControl)){
            this.parentForm.get(this.idInputControl).setValue(p.id);
          }
  
        }
  
      }
      this.selectedProvider.emit({obj:p});
      this.activeModal.close();
    }
    else {
      this.toasterService.error('Selected provider is inactive, please select an active provider.');
    }
  }
  onFocusOutInput(e,el){
    setTimeout(() => {
        let control:any = this.parentForm.get(this.inputControl);
        // console.log("dirty ---",control.dirty);
        if(
          (typeof control.value == 'string' || 
          typeof control.value == 'undefined') &&
          control.dirty
        ){
          this.parentForm.get(this.inputControl).reset('');
          if(this.parentForm.contains('primary_care_type')){
            this.parentForm.controls['primary_care_type'].setValue('referring');
          }
        }
    }, 200); 
  }
  getSelectedProviderType(event){
    this.selectedProviderType = event.nextId.split('-')[0];
    console.log('this.selectedProviderType',this.selectedProviderType,'this.providerFieldType',this.providerFieldType,'this.parentForm',this.parentForm.getRawValue());
  }
  clearKeywordSearch(){
    this.parentForm.get(this.inputControl).reset('');
    if(this.parentForm.contains('primary_care_type')){
      this.parentForm.controls['primary_care_type'].setValue('referring');
    }

    if(this.parentForm.get(this.idInputControl)){
      this.parentForm.get(this.idInputControl).reset();
    }
    this.selectedProvider.emit();
  }
}