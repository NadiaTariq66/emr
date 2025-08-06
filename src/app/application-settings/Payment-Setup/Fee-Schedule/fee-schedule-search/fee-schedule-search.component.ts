import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit, ViewChild, TemplateRef, ComponentFactoryResolver, ApplicationRef, Injector, EmbeddedViewRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Observable, of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, tap, switchMap, delay } from 'rxjs/operators';
import { SettingService, ShareDataService } from '../../../../shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { FeeScheduleListingComponent } from '../fee-schedule-listing/fee-schedule-listing.component';
import { AddFeeScheduleComponent } from '../add-fee-schedule/add-fee-schedule.component';
import { Practice } from 'src/app/shared/models/Practice';
@Component({
  selector: 'app-fee-schedule-search',
  templateUrl: './fee-schedule-search.component.html',
  styleUrls: ['./fee-schedule-search.component.css']
})
export class FeeScheduleSearchComponent implements OnInit {

  @Input('form') parentForm: FormGroup;
  @Input('name') controlName: string;
  @Input('id') controlID: string;
  @Input('formSubmitted') formSubmitted;
  @Input('validationLabel') validationLabel = '';
  @Input('isMultiple') isMultiple: boolean = false;
  @Input('fieldRequired') fieldRequired: boolean = false;
  @Input('cssClass') cssClass: string = '';
  @Input('helpingVerb') helpingVerb: string = 'is';
  @Input('isOpenFromPlanSettings') isOpenFromPlanSettings: boolean = false;
  @Input('isDental') isDental: boolean = false;

  searchFailed = false;
  providersGroupList: any = [];
  activeModal: NgbModalRef;
  showInputLoader: boolean = false;
  feeSchedulePopupSettings: any = {};
  urlSubscription;
  refreshList:boolean = false;
  componentRef: any;
  @ViewChild('addFeeSchedulePopupRef') private addFeeSchedulePopupRef: TemplateRef<any>;
  @ViewChild('feeScheduleListRef') private feeScheduleListRef: TemplateRef<any>;
  constructor(
    public fb: FormBuilder,
    private modalService: NgbModal,
    private settingService: SettingService,
    public toast: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private componentFactoryResolver: ComponentFactoryResolver,
    private appRef: ApplicationRef,
    private injector: Injector,
    private shareData: ShareDataService,
  ) { }
  ngOnInit() {
    this.loadFeeScheduleSearch();
  }
  openListPopup(popupRef) {
    if (this.parentForm.controls[this.controlName].status != 'DISABLED') {
      this.activeModal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
      this.appendComponentToBody(FeeScheduleListingComponent, [{
        key: 'isOpenFromPlanSettings',
        value: this.isOpenFromPlanSettings
      }, {
        key: 'view',
        value: 'popup'
      }, {
        key: 'isDentalListing',
        value: this.isDental ? true : false
      }], 'fee-schedule-listing');
      this.activeModal.result.then(() => {
      }).catch(() => {
        this.destoryComponentRef();
      });
    }
  }
  ngOnDestroy(){
    this.destoryComponentRef();
  }
  onFocusOutInput(selectRef: NgSelectComponent) {
    let control: any = this.parentForm.get(this.controlName);
    if (control.value) {
      if (
        (typeof control.value == 'string' ||
          typeof control.value == 'undefined') &&
        control.dirty
      ) {
        control.reset();
        this.feeScheduleLoading = false;
      }
    } else {
      control.reset();
      this.feeScheduleLoading = false;
    }
    this.feeScheduleListLookup$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  Fee Schedule Search 
   ************************************************/
  feeScheduleList$: Observable<any[]>;
  feeScheduleListLookup$ = new Subject<string>();
  feeScheduleLoading = false;
  private loadFeeScheduleSearch() {
    this.feeScheduleList$ = this.feeScheduleListLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term => this.getFeeScheduleList(term)
      )
    )
  }
  getFeeScheduleList(key) {
    if (key) {
      if (key.length >= 3) {
        this.feeScheduleLoading = true
        var paramObj = {
          params: {
            name: key,
            is_dental: this.isDental ? 1 : 0,
            is_active: true,
          }
        }
        var result = this.settingService.getFeeScheduleListing(paramObj, true);

        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.feeScheduleLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.feeScheduleLoading = false;
            return of([]);
          }));
      } else {
        return of([]);
      }

    } else {
      return of([]);
    }
  }
  onChangeFeeScheduleList(evt) {
    let id;
    if (evt && evt.id) {
      id = evt.id;
    } else {
      id = '';
    }
    if (this.parentForm.get(this.controlID)) {
      if (this.isMultiple == true) {
        let idsArr: Array<any> = [];
        for (let i = 0; i < evt.length; i++) {
          if (evt[i]) {
            idsArr.push(evt[i].id);
          }
        }
        if (idsArr.length > 0) {
          id = idsArr.toString();
        }
        this.parentForm.get(this.controlID).setValue(id);
      } else {
        this.parentForm.get(this.controlID).setValue(id);
      }
    }
    // this.selectedProvider.emit({field:this.inputControl,id:id,form :this.parentForm});
    this.feeScheduleListLookup$.next(null);
  }
  onClear() {
    const controlNameField = this.parentForm.get(this.controlName);
    const controlIDField = this.parentForm.get(this.controlID);

    if (controlNameField && controlIDField) {
      const currentValues = Array.isArray(controlNameField.value) ? controlNameField.value : [];

      const protectedItems = currentValues.filter(item => item && item.applies_to_all_plans == true);
      const protectedIDs = protectedItems.map(item => item.id);

      if (protectedItems.length > 0) {
        this.toast.info('The "All" fee schedule cannot be removed.');
      }

      controlNameField.setValue(protectedItems);
      controlIDField.setValue(protectedIDs.join(','));
    }
  }

  /*************************************************/
  onTryRemoveFeeSchedule(item: any) {
    if (item && item.applies_to_all_plans == true) {
      this.toast.info('This fee schedule is associated with All plans and cannot be removed.');
      return;
    }

    const controlNameField = this.parentForm.get(this.controlName);
    const controlIDField = this.parentForm.get(this.controlID);

    if (controlNameField && controlIDField) {
      const currentValues = Array.isArray(controlNameField.value) ? controlNameField.value : [];

      const updatedValues = currentValues.filter(existing => existing && existing.id != item.id);

      controlNameField.setValue(updatedValues);

      const updatedIDs = updatedValues.map(val => val.id);
      controlIDField.setValue(updatedIDs.join(','));
    }
  }

  clickEventEmit(evt) {
    if (evt.event == 'add' || evt.event == 'edit') {
      this.feeSchedulePopupSettings.modalAdd = this.modalService.open(this.addFeeSchedulePopupRef, { size: 'lg' });
      this.feeSchedulePopupSettings.view = 'popup';
      this.feeSchedulePopupSettings.id = evt.id;
      this.feeSchedulePopupSettings.isDental = evt.isDental;
      this.feeSchedulePopupSettings.isTier = evt.isTier ? evt.isTier : (evt.data ? evt.data.isTier : false);
      this.feeSchedulePopupSettings.mode = evt.event == 'add' ? 'Add' : 'Edit';
      this.appendComponentToBody(
        AddFeeScheduleComponent,
        [
          { key: 'feeSchedulePopupSettings', value: this.feeSchedulePopupSettings },
          {
            key: 'isOpenFromPlanSettings',
            value: this.isOpenFromPlanSettings
          }
        ],
        'add-fee-schedule'
      );
      this.feeSchedulePopupSettings.modalAdd.result
      .then(() => {
        // this.destoryComponentRef()
      })
      .catch(() =>{
        this.destoryComponentRef();
      });
    } else if (evt.event == 'select') {
      if (this.activeModal) {
        this.activeModal.close();
        this.destoryComponentRef();
      }
      if (Array.isArray(evt.data) && evt.data.length > 0) {
        if (!this.isMultiple) {
          var item = evt.data[0];
          if (item && item.is_active) {
            var feeScheduleObj = { id: item.id ? item.id: '', name: item.name ? item.name : '', applies_to_all_plans: item.applies_to_all_plans == '1' ? true : false };
            this.parentForm.get(this.controlName).setValue({ name: feeScheduleObj.name, id: feeScheduleObj.id, applies_to_all_plans: feeScheduleObj.applies_to_all_plans });
            this.parentForm.get(this.controlID).setValue(feeScheduleObj.id);
          } else {
            this.toast.info('Fee Schedule is not active');
          }
        } else {
          var existingArr = this.parentForm.get(this.controlName).value || [];
          var existingIDs = this.parentForm.get(this.controlID).value || '';
          var arr = Array.isArray(existingArr) ? existingArr : [];
          var idArr = existingIDs ? existingIDs.split(',') : [];

          evt.data.forEach(function (item) {
            if (item && item.is_active) {
              var feeScheduleObj = {
                id: item.id ? item.id : '',
                name: item.name ? item.name : '',
                applies_to_all_plans: item.applies_to_all_plans == '1' ? true : false,
              };

              const alreadyExists = arr.some(x => x.id == feeScheduleObj.id);

              if (!alreadyExists) {
                arr.push(feeScheduleObj);
                idArr.push(feeScheduleObj.id);
              }
            }
          });

          // Update form only if new items added
          this.parentForm.get(this.controlID).setValue(idArr.join(','));
          this.parentForm.get(this.controlName).setValue(arr);
        }
      }
    }
  }
  openEditFeeSchedulePopup() {
    if (this.parentForm.get(this.controlID) && this.parentForm.get(this.controlID).value && !this.isMultiple) {
      this.feeSchedulePopupSettings.modalAdd = this.modalService.open(this.addFeeSchedulePopupRef, { size: 'lg' });
      this.feeSchedulePopupSettings.view = 'popup';
      this.feeSchedulePopupSettings.id = this.parentForm.get(this.controlID).value;
      this.feeSchedulePopupSettings.mode = 'edit';
    }
  }
  feeScheduleUpdated(evt) {
    if (evt) {
      if(this.activeModal){
        this.activeModal.close();
      }
      this.openListPopup(this.feeScheduleListRef);
      let fieldObj = this.parentForm.get(this.controlName).value;
      if (fieldObj) {
        if (this.isMultiple) {
          for (let i = 0; i < fieldObj.length; i++) {
            if (fieldObj[i].id == evt['id'])
              fieldObj[i]['name'] = evt['updated_name'];
          }
        } else {
          if (fieldObj['id'] == evt['id'])
            fieldObj['name'] = evt['updated_name'];
        }
      }
      this.parentForm.get(this.controlName).setValue(fieldObj);
    }
  }
  lookupTagsTooltip(items) {
    return items.slice(5).map(item => item.name).join(', ');
  }

    // Add Component Dynamically to avoid Circular Dependency
    appendComponentToBody(component: any, params: any, selector_id) {
      // 1. Create a component reference from the component 
      this.componentRef = this.componentFactoryResolver
        .resolveComponentFactory(component)
        .create(this.injector);
  
      // Set params
      params.forEach(element => {
        this.componentRef.instance[element['key']] = element['value'];
      });
      if (this.componentRef.instance.clickEvent) {
        this.componentRef.instance.clickEvent.subscribe((event) => {
          this.clickEventEmit(event);
        });
      }
      if (this.componentRef.instance.feeScheduleUpdated) {
        this.componentRef.instance.feeScheduleUpdated.subscribe((event) => {
          this.feeScheduleUpdated(event);
        });
      }
      // 2. Attach component to the appRef so that it's inside the ng component tree
      this.appRef.attachView(this.componentRef.hostView);
  
      // 3. Get DOM element from component
      const domElem = (this.componentRef.hostView as EmbeddedViewRef<any>)
        .rootNodes[0] as HTMLElement;
  
      // 4. Append DOM element to the body
      document.body.querySelector(`#${selector_id}`).appendChild(domElem);
  
    }
  
  
    destoryComponentRef() {
      //remove Conponent Ref from the component tree and from the DOM
      if (this.componentRef) {
        this.appRef.detachView(this.componentRef.hostView);
        this.componentRef.destroy();
      }
    }
}
