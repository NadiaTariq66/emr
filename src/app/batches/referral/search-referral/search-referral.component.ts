import { Component, OnInit, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { 
  BatchesService 
} from '../../../shared';

@Component({
  selector: 'app-search-referral',
  templateUrl: './search-referral.component.html',
  styleUrls: ['./search-referral.component.css']
})
export class SearchReferralComponent implements OnInit {
  @Input('settings')settings:any;
  @Input('isPopup')isPopup:boolean = true;
  @Input('label')label:string = '';
  @Input('isLookup')isLookup:boolean = true;
  @Input('formSubmitted')formSubmitted:boolean = false;
  @Input('pid') pid:string = "";
  @Output('results')results:any = new EventEmitter();
  modalTitle = 'Referral';
  model: any;
  searching = false;
  searchFailed = false;
  itemsList:any = [];
  closeResult: string;
  activeModal:NgbActiveModal;
  popupSettings:any = {
    view:'popup',
  }

  showInputLoader : boolean = false;
  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private BS:BatchesService,
  ) { }
  ngOnInit() {
  }
  ngOnChanges(changes){
    if(changes && changes['pid']){
      this.pid = changes['pid']['currentValue'];
    }
  }
  itemSearch = (text$: Observable<string>) =>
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
          let queryParams:any = {};
          queryParams = Object.assign({},this.settings.params);
          queryParams.keyword = term;
          // if(this.settings.params.type){
          //   queryParams.referral_type = this.settings.type;
          // }
          delete queryParams['pid'];
          if(this.pid){
            queryParams.pid = this.pid;
          }
          // if(this.settings.params.no_type){
          //   queryParams.no_type = this.settings.params.no_type;
          // }
          // console.log('params before search ---', queryParams);
          return this.BS.referralLookup({params:queryParams}).pipe(
          map((res) => {
            this.showInputLoader=false;
            this.searchFailed = false;
            return res['response']['data'];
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

  formatterWrapper(){
    let type = this.settings.params.no_type;
    return function(r){
      // console.log('type ---',type,"r --- ",r);
      if(r.provider_auth_no || r.referral_no){
        return r[type];
      }else if(r.id){
        return r.id;
      }else if(r.name){
        return r.name;
      }else{
        return r;
      }
    }
  }
  selectedItem(event){
    // console.log("i --- ",event);
    this.results.emit(event.item);
  }
  selectItemFromList(item){
    // console.log('selected item',item)
    this.settings.inputControl.setValue(item);
    this.results.emit(item);
    this.activeModal.close();
  }
  referralAfterUpdate(evt){
    if(evt && evt.code==0){
      let responseObj = {referral_flag : 'updated_referral',data:evt.data}
      this.results.emit(responseObj);
    }
  }
  onFocusOutInput(e,el){
    if(e && e.id && e.id!=''){

    }else if(e && e.target.value!=''){
      this.results.emit({id : -1});
    }else{
      this.results.emit('');
    }
   
    // setTimeout(() => {
    //     let control:any = this.settings.inputControl;
    //     if(
    //       (typeof control.value == 'string' || 
    //       typeof control.value == 'undefined') &&
    //       control.dirty
    //     ){
    //       this.settings.inputControl.reset('');
    //       this.results.emit('');
    //     }
    // }, 200); 
  }
  displayItemsListPopup(content){
    this.popupSettings = Object.assign(this.settings,this.popupSettings);
    if(this.popupSettings){
      if(this.popupSettings.params){
        delete this.popupSettings.params['pid'];
        if(this.popupSettings.params.no_type=="referral_no"){
          this.modalTitle = "Referral#";
        }else if(this.popupSettings.params.no_type=="provider_auth_no"){
          this.modalTitle = "Authorization#";
          
        }
      }

    }
    // console.log('after merge --------------',this.popupSettings);
    this.activeModal = this.modalService.open(content, { size: 'lg' });
  }
  clearKeywordSearch(){
    this.settings.inputControl.reset('');
    this.results.emit('');
  }
  // ********************** extra functions **********************
}
