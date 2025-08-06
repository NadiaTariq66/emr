import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Observable, of, Subject, Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { NoWhitespaceValidator, SettingService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
@Component({
  selector: 'app-medicare-fqhc-row',
  templateUrl: './medicare-fqhc-row.component.html',
  styleUrls: ['./medicare-fqhc-row.component.css']
})
export class MedicareFQHCRowComponent implements OnInit,OnChanges,OnDestroy {
  @Input('MedicareForm') MedicareForm;
  @Input('formSubmitted') formSubmitted = false;
  @Input('MedicareCodeID') MedicareCodeID = '';
  @Input('allMedicareFqhcList') allMedicareFqhcList = [];
  @Input('locationListData') locationListData = [];
  @Input('EnmListData') EnmListData = [];
  @Input('modifierList') modifierList = [];
  cptValueChangesSubscription : Subscription;
  showCPTCodeLoader: Array<any> = [false];
  rowSubmitted: Array<boolean> = [];
  cptList$: Array<Observable<any>> = [];
  filterLocationParams = ['name'];
  medicareFqhcCollapsible : Array<any> = [true];
  filterENMParams = ['CPT_CODE', 'title'];
  locationList = [];
  ENM_Codes: any;
  checkAllFlag: boolean = false;
  checkAllENMFlag: boolean = false;
  cptLookupArr$: Array<Subject<string>> = [new Subject<string>()];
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
  locationsAndENMs = [{locationChecked : [],ENMChecked : [],searchLocationKey : "",searchENMKey:"",rowSubmitted : false}];
  g0466CPTCodes = ['92002','92004','97802','99201','99202','99203','99204','99205','99304','99305','99306','99324','99325','99326','99327','99328',
                   '99341','99342','99343','99344','99345','99406','99407','99497','G0101','G0102','G0108','G0117','G0118','G0296','G0442','G0443','G0444','G0445','G0446','G0447','G0490','Q0091'];
  g0467CPTCodes = ['92012','92014','97802','97803','99212','99213','99214','99215','99304','99305','99306','99307','99308','99309','99310','99315','99316','99318','99334','99335','99336','99337',
                   '99347','99348','99349','99350','99406','99407','99495','99496','99497','G0101','G0102','G0108','G0117','G0118','G0270','G0296','G0442','G0443','G0444','G0445','G0446','G0447','G0490','Q0091'];
  g0468CPTCodes = ['G0402','G0438','G0439'];
  g0469_g0470_CPTCodes = ['90791','90792','90832','90834','90837','90839','90845'];
  filteredData = [];
  @Input('associativeLocations') associativeLocations = [];
  @Input('associativeENMs') associativeENMs = [];
  @Input("saveBtnClickEvt") saveBtnClickEvt = null;
  @Output('onItemSelected') onItemSelected = new EventEmitter<any>(); 
  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private modalService : NgbModal,
    private shareData: ShareDataService,
    private toasterService: ToastrService,
     private dateParser : NgbDateParserFormatter,
  ) { }
  ngOnInit() {
    this.loadCptLookupSearch(0);
    console.log('test locations',this.locationListData);
    console.log('test Enm Data',this.EnmListData);
    if(this.MedicareCodeID){
      this.medicareFqhcCollapsible = [false];
    }
    //  this.searchLocations();
      // this.getEnmCodes();
  }

 ngOnChanges(changes){
    if(changes && changes['allMedicareFqhcList'] && changes['allMedicareFqhcList']['currentValue'] && changes['allMedicareFqhcList']['currentValue'].length>0){
      let medicareData = changes['allMedicareFqhcList']['currentValue'];
      this.bindSavedCheckBoxes(medicareData);

      this.pagination.limit = 50;
      this.pagination.collectionSize = medicareData.length;
      console.log('Medicare DATA:',medicareData);
      this.clearCPTFields(0);
      let dataLimit = medicareData.length<this.pagination.limit?medicareData.length:this.pagination.limit;
      this.createCPTFields(dataLimit);
      this.formatCPTModifierFeeSchedule(medicareData);
      this.MedicareControlArr.patchValue(medicareData);
      
    }
    else if(changes && changes['allMedicareFqhcList'] && changes['allMedicareFqhcList']['currentValue'] && changes['allMedicareFqhcList']['currentValue'].length<=0 && this.MedicareCodeID){
      this.MedicareControlArr.reset();
      this.clearCPTFields(0);
    }else if(changes && changes['EnmListData'] && changes['EnmListData']['currentValue']){
      let medVal = this.MedicareControlArr.value;
      this.filterENMBasedOnCPTCodes(medVal)
    }else if(changes && changes['locationListData'] && changes['locationListData']['currentValue'] && !this.MedicareCodeID){
    }else if(changes && changes['saveBtnClickEvt'] && changes['saveBtnClickEvt']['currentValue']){
     this.checkboxFormValidity();
    }
  }
  ngOnDestroy(){
    if(this.cptValueChangesSubscription){
      this.cptValueChangesSubscription.unsubscribe();
    }
  }
  get MedicareControlArr(): FormArray {
    if (this.MedicareForm.get('g_codes')) {
      return this.MedicareForm.get('g_codes') as FormArray;
    }
  };
  get form() {
    return this.MedicareForm.controls;
  }
  private loadCptLookupSearch(index = 0) {
    if (!this.cptLookupArr$[index]) {
      this.cptLookupArr$.push(new Subject<string>());
    }
    this.cptList$[index] = this.cptLookupArr$[index].pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term =>
          this.getCPTLookupList(term, index)
      )
    )
  }
  getCPTLookupList(keyword?: string, index = 0) {
    if (keyword) {
      if (keyword.length >= 3) {
        this.showCPTCodeLoader[index] = true;
        let queryParams: any = {
          params: {
            keyword: keyword,
          }
        }
        var result = this.settingService.getProcedureLookup(queryParams, true);
        return result.pipe(
          tap((res) => {
            this.showCPTCodeLoader[index] = false;
            return res;
          }),
          catchError(() => {
            this.showCPTCodeLoader[index] = false;
            return of([]);
          }));
      } else {
        return of([]);
      }
    } else {
      return of([]);
    }

  }
  onChangeCPT(evt, index) {
    if(this.locationsAndENMs[index]){
      this.locationsAndENMs[index].locationChecked = [];
      this.locationsAndENMs[index].ENMChecked = [];
    }
    if(evt && evt.id){
      if(evt.id=='G0466'){
        this.filteredData[index]=this.EnmListData.filter((item)=>this.g0466CPTCodes.includes(item.CPT_CODE));
      }else if(evt.id=='G0467'){
        this.filteredData[index]=this.EnmListData.filter((item)=>this.g0467CPTCodes.includes(item.CPT_CODE));
      }else if(evt.id=='G0468'){
        this.filteredData[index]=this.EnmListData.filter((item)=>this.g0468CPTCodes.includes(item.CPT_CODE));
      }else if(evt.id=='G0469' || evt.id=='G0470'){
        this.filteredData[index]=this.EnmListData.filter((item)=>this.g0469_g0470_CPTCodes.includes(item.CPT_CODE));
      }
      this.MedicareControlArr.at(index).get('description').setValue(evt.title);
    }else{
      this.filteredData[index] = [];
      this.MedicareControlArr.at(index).get('description').setValue('');
    }
    if (this.cptLookupArr$[index]) {
      this.cptLookupArr$[index].next(null);
    }
  }
  onFocusOutInput(selectRef: NgSelectComponent, index) {
    let control: any = this.MedicareControlArr.at(index).get('g_code');
    if (control.value) {
      if (
        (typeof control.value == 'string' ||
          typeof control.value == 'undefined') &&
        control.dirty
      ) {
        control.reset();
        selectRef.filterValue = null;
        this.showCPTCodeLoader[index] = false;
      }
    } else {
      control.reset();
      selectRef.filterValue = null;
      this.showCPTCodeLoader[index] = false;
    }
    if (this.cptLookupArr$[index]) {
      this.cptLookupArr$[index].next(null);
    }

  }

  addMedicareControl() {
console.log(this.EnmListData);
console.log(this.locationListData);
    this.MedicareControlArr.push(
      this.fb.group({
        id: ['', []],
        price: ['', []],
        description: ['', []],
        start_date: ['', [Validators.required,NoWhitespaceValidator]],
        end_date: [null, []],
        g_code: [null, [Validators.required]],
        location_names:['',[]],
        enm_codes:['',[]],
        location_ids: ['', []],
        locations: ['', []],
        e_and_m_codes: ['', []],
        default_modifier : ['' , []],
      })
    );
    this.loadCptLookupSearch(this.MedicareControlArr.length - 1);
    if(!this.locationsAndENMs[this.MedicareControlArr.length - 1]){
      this.locationsAndENMs.push({locationChecked : [],ENMChecked : [],searchLocationKey : "",searchENMKey : "",rowSubmitted : false});
    }
  }


procedureTooltip(index=0){
    var proVal : any = this.MedicareControlArr.at(index).value;
    if(proVal){
     return proVal.description;
    }
   }   
clearCPTFields(index=1){
    let i = index;
    while(i<this.MedicareControlArr.length){
      this.MedicareControlArr.removeAt(i);
      i = index;
    }
  }
  //  MedicareCheckBoxCodeForm = this.fb.group({
  //    locations: this.fb.array([
  //      this.fb.group({ 
  //       locations:['',[]],
  //      })
  //     ]),
  //     enmCodes: this.fb.array([
  //       this.fb.group({ 
  //       enmCodes:['',[]],
  //      })
  //     ]),
  // });
  //  public get locationControlsArr(): FormArray {
  //   return this.MedicareCheckBoxCodeForm.get('locations') as FormArray;
  // };
  //  public get enmCodesControlsArr(): FormArray {
  //   return this.MedicareCheckBoxCodeForm.get('enmCodes') as FormArray;
  // };
  createCPTFields(length){
    let startIndex = this.MedicareControlArr.length;
    for(let i = startIndex;i<length;i++){
      this.MedicareControlArr.push(

       this.fb.group({
        id: ['', []],
        price: ['', []],
        description: ['', []],
        start_date: ['', [Validators.required,NoWhitespaceValidator()]],
        end_date: [null, []],
        g_code: [null, [Validators.required]],
        location_names:['',[]],
        enm_codes:['',[]],
        locations: ['', []],
        e_and_m_codes: ['', []],
        default_modifier : ['' , []],
      })
      
      );
     
      this.loadCptLookupSearch(i);
    }
  }

 formatCPTModifierFeeSchedule(medicareData=[]){
    for(let i=0;i<medicareData.length;i++){
      let cptNameArr : Array<any> = medicareData[i].g_code?(medicareData[i].g_code.name?medicareData[i].g_code.name.split('-'):medicareData[i].g_code.split('-')) : null;
      let cptOriginalName = medicareData[i].g_code?(medicareData[i].g_code.name?medicareData[i].g_code.name:medicareData[i].g_code) : null;
      if(cptOriginalName && cptNameArr.length>0){
        if(cptNameArr[1] && cptNameArr[1].trim()==''){
          cptOriginalName = cptNameArr[0];
        }
      }
      medicareData[i].g_code = {id : medicareData[i].g_code , name : cptOriginalName};
    }
  }

  deleteCPTCharge(popupRef,index){
    var index1 : any = this.MedicareControlArr.at(index).value;
    if(index1.id){
    var arrayLength=this.allMedicareFqhcList.filter(item=>item.id!=index1.id);
    }
    
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        var cptRow : any = this.MedicareControlArr.at(index).value;
        if(cptRow){
          if(cptRow.id){
           if(arrayLength.length>=1){
            var paramObj = {params : {id : cptRow.id}}
            this.shareData.showHideLoader('show');
            this.settingService.removeG_CodeSchedule(paramObj).subscribe(res=>{
              var response = res['response'];
              if(response.code==0){
                this.toasterService.success(response.msg);
                this.removeCPTControl(index);
                this.shareData.showHideLoader('hide');
                let deleteCPTIndex = this.allMedicareFqhcList.findIndex(item=>item.id==cptRow.id);
                if(deleteCPTIndex>-1){
                  this.allMedicareFqhcList.splice(deleteCPTIndex,1);
                }
              }else if(response.code==1){
                this.toasterService.info(response.msg);
                this.shareData.showHideLoader('hide');
              }else  if(response.code==-1){
                this.toasterService.error(response.msg);
                this.shareData.showHideLoader('hide');
              }
            },err=>{
              this.toasterService.error(err.message);
              this.shareData.showHideLoader('hide');
            });
           }else{
           this.toasterService.error('Cannot be deleted unless another code is saved in the list.')
           }          
           }else{
            this.removeCPTControl(index);
            let startIndex = this.pagination.limit * (this.pagination.page - 1);
            if(this.allMedicareFqhcList[startIndex+index]){
              this.allMedicareFqhcList.splice(startIndex+index,1);
            }
          }
        }else{
          this.removeCPTControl(index);
          if(this.allMedicareFqhcList[index]){
            this.allMedicareFqhcList.splice(index,1);
          }
        }
      }
    });
    
  
    
  }
  removeCPTControl(index: number = 0) {
    this.MedicareControlArr.removeAt(index);
    if(this.locationsAndENMs[index]){
      this.locationsAndENMs.splice(index,1);
      this.onItemSelected.emit(this.locationsAndENMs);
    }
  }

// new changes

  checkAll(index,evt, group) {
    if (group == 'location'){
      if(!this.locationsAndENMs[index]){
        this.locationsAndENMs[index] = {locationChecked : [],ENMChecked : [],searchLocationKey : "",searchENMKey : "",rowSubmitted : false};
      }else{
        this.locationsAndENMs[index].locationChecked = [];
      }
      // let filterList=this.locationListData.filter((item)=>item.name.toLocaleLowerCase().includes(this.locationsAndENMs[index].searchLocationKey));
      for (let i = 0; i < this.locationListData.length; i++) {
        this.locationsAndENMs[index].locationChecked[this.locationListData[i]['id']] = evt && evt.target.checked? true : false;
      }
    } 
    // else {
    //   if(!this.locationsAndENMs[index]){
    //     this.locationsAndENMs[index] = {locationChecked : [],ENMChecked : [],searchLocationKey : "",searchENMKey : "",rowSubmitted : false};
    //   }else{
    //     this.locationsAndENMs[index].ENMChecked = [];
    //   }
    //   let filterList=this.EnmListData.filter((item)=>item.CPT_CODE.toLocaleLowerCase().includes(this.locationsAndENMs[index]));
    //   for (let i = 0; i < filterList.length; i++) {
    //     this.locationsAndENMs[index].ENMChecked[filterList[i]['CPT_CODE']] = evt && evt.target.checked? true : false;
    //   }
    // }
  }
  // filterLocations(index,evt){
  //   if(this.searchLocationKey==null || this.searchLocationKey == ''){
  //     // if(this.locationCheckedBoxes.length == this.locationListData.length){
  //     //   this.checkAllFlag=true;
  //     // }
  //     // else{
  //     //   this.checkAllFlag=false
  //     // }
  //   }else{
  //     if(this.checkAllFlag && this.locationsAndENMs[index]){
  //       this.locationsAndENMs[index].locationChecked = [];
  //       // this.bindSavedCheckBoxes()
  //     }
  //     let filterList=this.locationListData.filter((item)=>item.name.toLocaleLowerCase().includes(this.searchLocationKey));
  //     if(this.locationsAndENMs[index].locationChecked.length == filterList.length){
  //       this.checkAllFlag=true;
  //     }else{
  //       this.checkAllFlag=false
  //     }
  //   }
  // }
  // filterENMCodes(evt,name){
  //  if(this.searchENMKey==null || this.searchENMKey == ''){
  //   if(this.EnmCheckedBoxes.length == this.EnmListData.length){
  //   this.checkAllENMFlag=true;
  //   }
  //   else{
  //   this.checkAllENMFlag=false
  //  }
  //  }
  //  else{
  //    if(this.searchENMKey){
  //      let filterList=this.EnmListData.filter((item)=>item.CPT_CODE.toLocaleLowerCase().includes(this.searchENMKey));
  //        if(this.EnmCheckedBoxes.length == filterList.length){
  //         this.checkAllENMFlag=true;
  //        }
  //        else{
  //        this.checkAllENMFlag=false
  //        }
  //     }
  //   }
  // }
 

// save single cpt charge

  beforeSavePPSRate(obj,index){
    for(let i=0;i<obj.g_codes.length;i++){
      if(obj.g_codes[i].start_date){
        obj.g_codes[i].start_date = this.dateParser.format(obj.g_codes[i].start_date);
        obj.g_codes[i].start_date = convertDate(obj.g_codes[i].start_date);
      }else{
        obj.g_codes[i].start_date = "";
      }
      if(obj.g_codes[i].end_date){
        obj.g_codes[i].end_date = this.dateParser.format(obj.g_codes[i].end_date);
        obj.g_codes[i].end_date = convertDate(obj.g_codes[i].end_date);
      }else{
        obj.g_codes[i].end_date = "";
      }
      if(obj.g_codes[i].g_code){
        obj.g_codes[i].g_code=obj.g_codes[i].g_code.id;
      }else{
        obj.g_codes[i].g_code = "";
      }

      if(obj.g_codes[i].default_modifier){
        var modifierArr = [];
        for(let j=0; j<obj.g_codes[i].default_modifier.length;j++){
          if(obj.g_codes[i].default_modifier[j].id){
            modifierArr.push(obj.g_codes[i].default_modifier[j].id);
          }else{
            modifierArr.push(obj.g_codes[i].default_modifier[j]);
          }
        }
        obj.g_codes[i].default_modifier = modifierArr.toString();
      }
    }
   
    
    let selectedLocations = [];
    let selectedENMCodes = [];
    if(this.locationsAndENMs[index] && this.locationsAndENMs[index]['locationChecked']){
      for(let loc in this.locationsAndENMs[index]['locationChecked']){
        if(this.locationsAndENMs[index]['locationChecked'][loc]){
          selectedLocations.push({id : loc, name : this.associativeLocations[loc]});
        } 

      }
      obj.g_codes[index]['locations'] = selectedLocations;
    }
    if(this.locationsAndENMs[index] && this.locationsAndENMs[index]['ENMChecked']){
      for(let enm in this.locationsAndENMs[index]['ENMChecked']){
        if(this.locationsAndENMs[index]['ENMChecked'][enm]){
          selectedENMCodes.push({code : enm, name : this.associativeENMs[enm]});
        } 

      }
      obj.g_codes[index]['e_and_m_codes'] = selectedENMCodes;
    }
    delete obj['cpt_code'];
    delete obj['procedure_name'];
  }
saveMedicareCharge(index){
  var medicareCodeObj = Object.assign({}, this.MedicareForm.getRawValue());
  if(this.locationsAndENMs[index] && !this.locationsAndENMs[index]['rowSubmitted']){
    this.locationsAndENMs[index]['rowSubmitted'] = true;
  }
  this.checkboxRowValidity(index);
  if (this.MedicareForm.valid && this.checkBoxFormValidity) {
    this.beforeSavePPSRate(medicareCodeObj,index);
    this.shareData.showHideLoader('show');
    this.settingService.SaveMedicareCode(medicareCodeObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.toasterService.success(response.msg);
        this.shareData.showHideLoader('hide');
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
        this.shareData.showHideLoader('hide');
      }else if(response.code==1){
        this.toasterService.info(response.msg);
        this.shareData.showHideLoader('hide');
        // if(response.data && response.data['id']){
        //   let cptValueList = this.CPTControlsArr.value;
        //   if(cptValueList){
        //     for(let i=0;i<cptValueList.length;i++){
        //       if(cptValueList[i]['id'] == response.data['id']){
        //         this.CPTControlsArr.at(index).get('error').setValue(response.data['error']);
        //         this.CPTControlsArr.at(index).get('error_type').setValue(response.data['error_type']);
        //         break;
        //       }
        //     }
        //   }
        // }
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

    
}
  selectItem(i){
    this.checkboxRowValidity(i);
    this.onItemSelected.emit(this.locationsAndENMs);
  }
  bindSavedCheckBoxes(data){
    for (let i = 0; i < data.length; i++) {    
      if(!this.locationsAndENMs[i]){
        this.locationsAndENMs[i] = {locationChecked : [],ENMChecked : [],searchLocationKey : "",searchENMKey : "",rowSubmitted : false};
      }
      for(let j=0;j<data[i]['e_and_m_codes'].length;j++){
        this.locationsAndENMs[i]['ENMChecked'][data[i]['e_and_m_codes'][j]['code']] = true;
      }
      for(let k=0;k<data[i]['locations'].length;k++){
        this.locationsAndENMs[i]['locationChecked'][data[i]['locations'][k]['id']] = true;
      }
      if(data[i]['g_code']=='G0466'){
        this.filteredData[i]=this.EnmListData.filter((item)=>this.g0466CPTCodes.includes(item.CPT_CODE));
      }else if(data[i]['g_code']=='G0467'){
        this.filteredData[i]=this.EnmListData.filter((item)=>this.g0467CPTCodes.includes(item.CPT_CODE));
      }else if(data[i]['g_code']=='G0468'){
        this.filteredData[i]=this.EnmListData.filter((item)=>this.g0468CPTCodes.includes(item.CPT_CODE));
      }else if(data[i]['g_code']=='G0469' || data[i]['g_code']=='G0470'){
        this.filteredData[i]=this.EnmListData.filter((item)=>this.g0469_g0470_CPTCodes.includes(item.CPT_CODE));
      }
    }
  }
  filterENMBasedOnCPTCodes(data){
    for (let i = 0; i < data.length; i++) { 
      if(data[i]['g_code']){   
        if(data[i]['g_code']['id']=='G0466'){
          this.filteredData[i]=this.EnmListData.filter((item)=>this.g0466CPTCodes.includes(item.CPT_CODE));
        }else if(data[i]['g_code']['id']=='G0467'){
          this.filteredData[i]=this.EnmListData.filter((item)=>this.g0467CPTCodes.includes(item.CPT_CODE));
        }else if(data[i]['g_code']['id']=='G0468'){
          this.filteredData[i]=this.EnmListData.filter((item)=>this.g0468CPTCodes.includes(item.CPT_CODE));
        }else if(data[i]['g_code']['id']=='G0469' || data[i]['g_code']['id']=='G0470'){
          this.filteredData[i]=this.EnmListData.filter((item)=>this.g0469_g0470_CPTCodes.includes(item.CPT_CODE));
        }
      }
    }

  }
  checkboxFormValidity(){
    for(let i=0;i<this.locationsAndENMs.length;i++){
      this.locationsAndENMs[i]['locationValid'] = 'invalid';
      this.locationsAndENMs[i]['enmValid'] = 'invalid';
      for(let loc in this.locationsAndENMs[i]['locationChecked']){
        if(this.locationsAndENMs[i]['locationChecked'][loc]){
          this.locationsAndENMs[i]['locationValid'] = 'valid';
          break;
        }
      }
      for(let enm in this.locationsAndENMs[i]['ENMChecked']){
        if(this.locationsAndENMs[i]['ENMChecked'][enm]){
          this.locationsAndENMs[i]['enmValid'] = 'valid';
          break;
        }
      }
    }
  }
  checkBoxFormValidity = false;
  checkboxRowValidity(i){
    this.locationsAndENMs[i]['locationValid'] = 'invalid';
    this.locationsAndENMs[i]['enmValid'] = 'invalid';
    let locationValid = false;
    let enmValid = false;
    this.checkBoxFormValidity = false;
    for(let loc in this.locationsAndENMs[i]['locationChecked']){
      if(this.locationsAndENMs[i]['locationChecked'][loc]){
        this.locationsAndENMs[i]['locationValid'] = 'valid';
        locationValid = true;
        break;
      }
    }
    for(let enm in this.locationsAndENMs[i]['ENMChecked']){
      if(this.locationsAndENMs[i]['ENMChecked'][enm]){
        this.locationsAndENMs[i]['enmValid'] = 'valid';
        enmValid = true;
        break;
      }
    }
    if(locationValid && enmValid){
      this.checkBoxFormValidity = true;
    }
  }
  locationTooltip(index){
     let locationTooltipValue=this.MedicareControlArr.at(index).get('location_names').value;
     if(locationTooltipValue){
     return locationTooltipValue?locationTooltipValue:[];
     }
   }
  enmTooltip(index){
     let enmTooltipValue=this.MedicareControlArr.at(index).get('enm_codes').value;
     if(enmTooltipValue){
       return enmTooltipValue?enmTooltipValue:[];
     }
   }
   procedureSelected(proCode){
    if(proCode && proCode.hasOwnProperty('is_active')){
      proCode.title = proCode.short_description;
    }
    if(proCode && proCode.id){
      proCode['CPT_CODE'] = proCode.id;
    }
    this.addCPTCodeToEnmListData(proCode);
   }
   addCPTCodeToEnmListData(cpt_obj){
    const isAlreadyExist = this.EnmListData.filter(item => item.CPT_CODE == cpt_obj.CPT_CODE);
    if(isAlreadyExist.length <= 0){
      this.EnmListData.unshift(cpt_obj);
      this.associativeENMs[cpt_obj.CPT_CODE] = cpt_obj.title;
      this.toasterService.success(`Cpt code ${cpt_obj.CPT_CODE} successfully added in the E/M list.`);
    }else{
      this.toasterService.error(`Cpt code ${cpt_obj.CPT_CODE} already exist in the E/M list.`);
    }
   }
}
