import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { CommonSearchService, SettingService, ShareDataService } from '../../../../shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { pagination_setting } from 'src/environments/environment';


@Component({
  selector: 'app-search-batch-print-number',
  templateUrl: './search-batch-print-number.component.html',
  styleUrls: ['./search-batch-print-number.component.css']
})
export class SearchBatchPrintNumberComponent implements OnInit {
  @Input('parentForm') parentForm:FormGroup;
  @Input('controlName') controlName : string;
  @Input('controlID') controlID:string;
  @Input() formSubmitted;
  @Input('validationLabel')validationLabel:string = 'Batch Print Number';
  // @Output('selectedProvider') selectedProvider:any = new EventEmitter();
  
  searchFailed = false;
  activeModal:NgbActiveModal;
  showInputLoader : boolean = false;
  activeID = '';
  batchList = [];
  searchField = '';
  batches$: Observable<any[]>;
  batchLookup$ = new Subject<string>();
  batchLoading = false;

  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };

  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private modelService : NgbModal,
    private toaster : ToastrService
  ) { }
  // ngOnChanges(changes){
  //   if(changes){
      
  //     Object.keys(changes).forEach((val)=>{
  //       this[val] = changes[val].currentValue;
  //     });
  //     if(changes && changes.parentForm){
  //       if(changes.parentForm.currentValue){
  //         if(changes.controlName){
  //           let ctrlVal = changes.parentForm.currentValue.controls[changes.controlName.currentValue].value
  //           if(ctrlVal==''){
  //             changes.parentForm.currentValue.controls[changes.controlName.currentValue].setValue(null);
  //           }

  //         }

  //       }

  //     }
  //   }
  // }
  ngOnInit() {
    this.loadBatchSearch();
  }
  selectBatchFromList(e){
    this.parentForm.get(this.controlName).setValue(e);
    this.activeModal.close();
    let id;
    if(e.id){
      id = e.id;
    }
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).setValue(id);
    }
    this.activeID = id;
    // this.selectedProvider.emit({field:this.controlName,id:id,form :this.parentForm,obj:user});
  }
  onFocusOutInput(selectRef : NgSelectComponent){
    let control:any = this.parentForm.get(this.controlName);
    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        // this.selectedProvider.emit({field:this.controlName,id:'',form :this.parentForm });
        this.batchLoading = false;
        this.batchLookup$.next(null);
        selectRef.filterValue = null;
      }
    }else{
      control.reset();
      // this.selectedProvider.emit({field:this.controlName,id:'',form :this.parentForm });
      this.batchLoading = false;
      this.batchLookup$.next(null);
      selectRef.filterValue = null;
    }
  }

  /************************************************
   Provider Search 
   ************************************************/
 
  private loadBatchSearch() {
        
    this.batches$ =  this.batchLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getBatchList(term)
      )
     ) 
  }
  getBatchList(key){
    if(key){
      if(key.length>=3){
        this.batchLoading = true
        let queryParams:any = {
          params:{
            keyword:key,
          }
        }
        var result = this.billingService.getBatchPrintNumberList(queryParams);
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.batchLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.batchLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeBatch(evt){
    let id;
    if(evt && evt.User){
      id = evt.User.id;
    }else if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).setValue(id);
    }
    this.batchLookup$.next(null);
  }
  onClear(){
    this.parentForm.get(this.controlName).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
    // this.selectedProvider.emit({field:this.controlName,id:'',form :this.parentForm});
  }
  /*************************************************/

  searchBatches(keyword = '',currPage = 1){
    this.shareData.showHideLoader('show');
    this.batchList = [];
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        keyword : keyword
      }
    }
    this.billingService.searchBatchPrintNumberList(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        this.batchList = response.data;
        this.pagination.collectionSize = response['meta']['total']
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });
  }
  openBatchPrintPopup(popupRef){
    debugger
    this.searchBatches();
    this.activeModal = this.modelService.open(popupRef,{size:'lg'});
  }

  checkKeywordSearch(event){
    if(this.searchField=="" && event.key!="Enter"){
      this.searchBatches();
    }
  }
  clearKeywordSearch(){
    this.searchField="";
    this.searchBatches();
  }
  loadBatchListing(pageNo){
    this.searchBatches(this.searchField,pageNo);
   
  }
}
