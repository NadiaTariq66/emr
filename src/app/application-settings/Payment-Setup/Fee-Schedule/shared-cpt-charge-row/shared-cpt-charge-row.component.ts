import { formatDate } from '@angular/common';
import { Component, Input, OnChanges, OnInit, Output,EventEmitter, OnDestroy } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbDate, NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { Observable, of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { SettingService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { maxChargeValidator } from 'src/app/shared/components/validators/custom-validator';
import { FilterPipe } from 'src/app/shared/pipes';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-shared-cpt-charge-row',
  templateUrl: './shared-cpt-charge-row.component.html',
  styleUrls: ['./shared-cpt-charge-row.component.css']
})
export class SharedCptChargeRowComponent implements OnInit,OnChanges,OnDestroy {

  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private dateParser : NgbDateParserFormatter,
  ) { }

  ngOnInit() {
    this.loadCptLookupSearch(0);
    this.getModifierLookup();
  }

  ngOnChanges(changes){
    if(changes && changes['allFeeScheduleList'] && changes['allFeeScheduleList']['currentValue'] && changes['allFeeScheduleList']['currentValue'].length>0){
      let cptData = changes['allFeeScheduleList']['currentValue'];
      this.pagination.limit = 50;
      this.pagination.collectionSize = cptData.length;
      console.log('CPT DATA:',cptData);
      this.clearCPTFields(0);
      let dataLimit = cptData.length<this.pagination.limit?cptData.length:this.pagination.limit;
      this.createCPTFields(dataLimit);
      this.formatCPTModifierFeeSchedule(cptData);
      this.CPTControlsArr.patchValue(cptData);
    }
    else if(changes && changes['allFeeScheduleList'] && changes['allFeeScheduleList']['currentValue'] && changes['allFeeScheduleList']['currentValue'].length<=0 && this.feeScheduleID){
      this.CPTControlsArr.reset();
      this.clearCPTFields(0);
    }
  }
  ngOnDestroy(){
    if(this.cptValueChangesSubscription){
      this.cptValueChangesSubscription.unsubscribe();
    }
  }
  showCPTCodeLoader : Array<any>= [false];
  rowSubmitted : Array <boolean> = [];
  cptList$ : Array<Observable<any>> = [];
  cptLookupArr$ : Array<Subject<string>> = [new Subject<string>()];
  cIndex = -1;
  errorFeeScheduleQuickLinks : boolean = false;
  errorFeeScheduleChecked : Array<any> = [false];
  modifierList = [];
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
  checkAllFlag :boolean = false;
  searchField = '';
  disableKeywordSearch = false;
  @Input('feeScheduleForm') feeScheduleForm;
  @Input('formArrayName') formArrayName;
  @Input('formSubmitted') formSubmitted = false;
  @Input('allFeeScheduleList') allFeeScheduleList = [];
  @Input('feeScheduleID') feeScheduleID = '';
  @Input('enablePaginatedData') enablePaginatedData : boolean = false;
  @Input('enableAddCPT') enableAddCPT : boolean = false;
  @Input('enableSaveButton') enableSaveButton : boolean = false;
  @Input('displayErrorFeeScheduleQuickLinks') displayErrorFeeScheduleQuickLinks : boolean = false;
  @Input('displayCheckboxColumn') displayCheckboxColumn : boolean = false;
  @Input('module') module = '';
  @Input('enableSaveCPT') enableSaveCPT : boolean = false;
  @Input('displayKeywordSearch') displayKeywordSearch : boolean = false;
  @Output('saveFormEvt') saveFormEvt : EventEmitter<any> = new EventEmitter();
  @Input('IsViewOnly') IsViewOnly = false;
  @Input('cptEffectiveMinDate') cptEffectiveMinDate = null;
  @Input('cptEffectiveMaxDate') cptEffectiveMaxDate = null;
  current_practice = localStorage.getItem('current_practice_id');

  get CPTControlsArr(): FormArray {
    if(this.feeScheduleForm.get(this.formArrayName)){
      return this.feeScheduleForm.get(this.formArrayName) as FormArray;
    }
  };
  get form(){
    return this.feeScheduleForm.controls;
  }
  procedureTooltip(index=0){
    var proVal : any = this.CPTControlsArr.at(index).get('procedure_name').value;
    if(proVal){
      var val;
      if(Object.keys(proVal).indexOf('name')>-1){
        val = proVal.name;
      }else{
        val = proVal;
      }
      val = val? val.split('-') : [];
      if(val && val.length>=2 && val[1]){
        var str : string = val[1];
        str = str.trim();
        if(str!=""){
          if(proVal && proVal.pseudo_code){
            return proVal.name ? proVal.name:val[0]+'-'+str;
          }else{
            return str;
          }
        }
      }

    }
  }


  private loadCptLookupSearch(index=0) {
    if(!this.cptLookupArr$[index]){
      this.cptLookupArr$.push(new Subject<string>());
    }
    this.cptList$[index] =  this.cptLookupArr$[index].pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getCPTLookupList(term,index)
      )
     ) 
  }
  getCPTLookupList(keyword?:string,index=0){
    if(keyword){
      if(keyword.length>=3){
        this.showCPTCodeLoader[index] = true;
        let queryParams:any = {params:{
          keyword:keyword,
        }
        }
        if(this.form.is_dental.value) {
          var result = this.settingService.getDentalProcedureLookup(queryParams,true);
        }else{
          var result = this.settingService.getProcedureLookup(queryParams,true);
        }
        return result.pipe(
          tap((res) => {
            this.showCPTCodeLoader[index] = false;
            return res;
          }),
          catchError(() => {
            this.showCPTCodeLoader[index] = false;
            return of([]);
          }));
      }else{
        return of([]);
      }
    }else{
      return of([]);
    }
   
  }
  onFocusOutInput(selectRef : NgSelectComponent,index){
    let control:any = this.CPTControlsArr.at(index).get('procedure_name');
    this.updateGlobalFeeSchedule('procedure_name',index);

    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        selectRef.filterValue = null;
        this.showCPTCodeLoader[index] = false;
      }
    }else{
      control.reset();
      selectRef.filterValue = null;
      this.showCPTCodeLoader[index] = false;
    }
    if(this.cptLookupArr$[index]){
      this.cptLookupArr$[index].next(null);
    }
    
  }
  onChangeCPT(evt,index){
    if(evt && evt.id){
      this.CPTControlsArr.at(index).get('procedure_code').setValue(evt.id);
      this.CPTControlsArr.controls[index].get('description').setValue(evt.title);
      this.CPTControlsArr.at(index).get('pseudo_code').setValue(evt.is_custom_code && evt.pseudo_code?evt.pseudo_code:'');
      if(!this.form.is_tier.value) {
        this.procedureSelected({code : evt.id, index : index});
      }
    }else{
      this.CPTControlsArr.controls[index].get('description').setValue('');
      if(!this.form.is_tier.value) {
        this.procedureSelected({code : '', index : index});
      }
    }
    if(this.cptLookupArr$[index]){
      this.cptLookupArr$[index].next(null);
    }
  }
  unsubscribeCptCodeObs$(){
    for(let i=0;i<this.cptLookupArr$.length;i++){
      this.cptLookupArr$[i].unsubscribe();
    }
    this.cptLookupArr$ = [];
  }
  procedureSelected(proCode){
     
    if(proCode.code != "" ){
      this.getProcedureData(proCode.code , proCode.index);
    }else{
      this.CPTControlsArr.controls[proCode.index].get('modifier').setValue('');
    }
  }
   //To Get Default Modifiers of the selected Procedure
   getProcedureData(cptCode,index){
    this.CPTControlsArr.controls[index].get('modifier').setValue('');
    if(this.form.is_dental.value) {
      let paramObj ={params : {dental_code : cptCode}}

      this.settingService.getDentalProcedureListing(paramObj).subscribe(res=>{
        var response = res['response'];
        this.filledModiferData(response,index);
      
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    else{
      let paramObj ={params : {cpt_code : cptCode}}
      this.settingService.getProcedureListing(paramObj).subscribe(res=>{
        var response = res['response'];
        this.filledModiferData(response,index);
      
      },err=>{
        this.toasterService.error(err.message);
      });
  
    }

  
  }
  filledModiferData(response,index){
    if(response.code==0){
      if(response.data){
        var data : any = [];
        if(response.data['cpt_code']){
          data = response.data['cpt_code'];
        }else{
          data = response.data;
        }
        if(data[0]){
          var data = data[0];
          var defaultModifiers : any = data.default_modifier;
          if(data.default_modifier){
            defaultModifiers =  defaultModifiers.split(',');
          }
          this.CPTControlsArr.controls[index].get('modifier').setValue(defaultModifiers);
        }

      }
  
    }else{
      this.toasterService.error(response.msg);

    }

  }
  createCPTFields(length){
    let startIndex = this.CPTControlsArr.length;
    for(let i = startIndex;i<length;i++){
      this.CPTControlsArr.push(
        this.fb.group({
          id : ['',[]],
          fee_schedule_id: [this.feeScheduleID,[]],
          procedure_code : ['',[]],
          procedure_name : ['',[Validators.required]],
          pseudo_code : ['',[]],
          // modifier : ['',[]],
          // charge : ['',[Validators.required]],
          error : ['',[]],
          error_type : ['',[]],
      })
      );
      (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('description',new FormControl('',[]));
      if(!this.form.is_tier.value) {
        (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('charge',new FormControl('',[Validators.required, maxChargeValidator(10000)]));
        (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('modifier',new FormControl('',[]));
        (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('expected_fee',new FormControl('',[]));
        (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('effective_start_date',new FormControl(null,[]));
        (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('effective_end_date',new FormControl(null,[]));

        if (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237') {
          (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('md_expected_fee', new FormControl('', []));
          (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('np_expected_fee', new FormControl('', []));
          (<FormGroup>this.CPTControlsArr['controls'][i]).addControl('lcsw_expected_fee', new FormControl('', []));
        }
      }
      this.loadCptLookupSearch(i);
    }
    // In case of View Only mode
    if(this.IsViewOnly){
      this.CPTControlsArr.disable();
    }
  }
  formatCPTModifierFeeSchedule(cptData=[]){
    for(let i=0;i<cptData.length;i++){
      cptData[i].charge = typeof cptData[i].charge == 'string'? parseFloat(cptData[i].charge) : cptData[i].charge;
      cptData[i].expected_fee = typeof cptData[i].expected_fee == 'string'? parseFloat(cptData[i].expected_fee) : cptData[i].expected_fee;
      var cptModifierList = cptData[i].modifier;
      if(typeof cptModifierList == 'string'){
        cptData[i].modifier = cptModifierList.split(',');
        if(cptData[i].modifier==""){
          cptData[i].modifier = [];
        }
      }
      let cptNameArr : Array<any> = cptData[i].procedure_name?(cptData[i].procedure_name.name?cptData[i].procedure_name.name.split('-'):cptData[i].procedure_name.split('-')) : null;
      let cptOriginalName = cptData[i].procedure_name?(cptData[i].procedure_name.name?cptData[i].procedure_name.name:cptData[i].procedure_name) : null;
      if(cptOriginalName && cptNameArr.length>0){
        if(cptNameArr[1] && cptNameArr[1].trim()==''){
          cptOriginalName = cptNameArr[0];
        }
      }
      cptData[i].procedure_name = {id : cptData[i].procedure_code , name : cptOriginalName,pseudo_code:cptData[i].pseudo_code };
    }
  }
  disablePagination = false
  loadNewFeeScheduleList(page){
    this.errorFeeScheduleChecked = [false];
    this.checkAllFlag = false;
    if(this.CPTControlsArr.valid || this.IsViewOnly){
      this.shareData.showHideLoader('show');
      setTimeout(() => {
        this.shareData.showHideLoader('hide');
      }, 1000);
      let startIndex = this.pagination.limit * (page - 1);
      let endIndex = this.pagination.limit * page;
      let filterData = new FilterPipe().transform(this.allFeeScheduleList,this.searchField,['procedure_code']);
      let paginatedList = filterData.slice(startIndex,endIndex);
      this.clearCPTFields(0);
      this.createCPTFields(paginatedList.length);
      this.CPTControlsArr.patchValue(paginatedList);
      console.log(paginatedList);
    }
  }
  clearCPTFields(index=1){
    let i = index;
    while(i<this.CPTControlsArr.length){
      this.CPTControlsArr.removeAt(i);
      i = index;
    }
  }
  deleteCPTCharge(popupRef,index){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        var cptRow : any = this.CPTControlsArr.at(index).value;
        if(cptRow){
          if(cptRow.id){
            var paramObj = {params : {id : cptRow.id}}
            this.shareData.showHideLoader('show');
            this.settingService.removeCPTFeeSchedule(paramObj).subscribe(res=>{
              var response = res['response'];
              if(response.code==0){
                this.toasterService.success(response.msg);
                this.removeCPTControl(index);
                this.shareData.showHideLoader('hide');
                let deleteCPTIndex = this.allFeeScheduleList.findIndex(item=>item.id==cptRow.id);
                if(deleteCPTIndex>-1){
                  this.allFeeScheduleList.splice(deleteCPTIndex,1);
                }
                this.pagination.collectionSize = this.allFeeScheduleList.length;
                this.loadNewFeeScheduleList(this.pagination.page);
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
            this.removeCPTControl(index);
            let startIndex = this.pagination.limit * (this.pagination.page - 1);
            if(this.allFeeScheduleList[startIndex+index]){
              this.allFeeScheduleList.splice(startIndex+index,1);
            }
            this.pagination.collectionSize = this.allFeeScheduleList.length;
            //this.loadNewFeeScheduleList(this.pagination.page);
          }
        }else{
          this.removeCPTControl(index);
          let startIndex = this.pagination.limit * (this.pagination.page - 1);
          if(this.allFeeScheduleList[startIndex+index]){
            this.allFeeScheduleList.splice(startIndex+index,1);
          }
          this.pagination.collectionSize = this.allFeeScheduleList.length;
          this.loadNewFeeScheduleList(this.pagination.page);
        }
      }
    });
    
  }
  removeCPTControl(index: number = 0) {
    this.CPTControlsArr.removeAt(index);
    if(this.feeScheduleForm.get(this.formArrayName)['controls'].length==1){
      this.cIndex = -1;
    }
  }
  addCPTControl() {
    this.CPTControlsArr.push(
      this.fb.group({
        id : ['',[]],
        fee_schedule_id: [this.feeScheduleID,[]],
        procedure_code : ['',[]],
        procedure_name : [null,[Validators.required]],
        pseudo_code : ['',[]],
        // modifier : ['',[]],
        // charge : ['',[Validators.required]],
    })
    );
    (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('description',new FormControl('',[]));
    if(!this.form.is_tier.value) {
      (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('charge',new FormControl('',[Validators.required, maxChargeValidator(10000)]));
      (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('modifier',new FormControl('',[]));
      (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('expected_fee',new FormControl('',[]));
      (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('effective_start_date',new FormControl(this.setCPTEffectiveDateForNewRow('effective_start_date'),[]));
      (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length-1]).addControl('effective_end_date',new FormControl(this.setCPTEffectiveDateForNewRow('effective_end_date'),[]));

      if (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237') {
        (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length - 1]).addControl('md_expected_fee', new FormControl('', []));
        (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length - 1]).addControl('np_expected_fee', new FormControl('', []));
        (<FormGroup>this.CPTControlsArr['controls'][this.CPTControlsArr.length - 1]).addControl('lcsw_expected_fee', new FormControl('', []));
      }
    }
    this.loadCptLookupSearch(this.CPTControlsArr.length-1);
  }
  saveCptFeeScheduleForm(){
    if((this.module == 'import' || this.module == 'resolveError') && !this.CPTControlsArr.valid){
      for(let i=0;i<this.CPTControlsArr.length;i++){
        let index = i.toString();
        if(this.CPTControlsArr.get(index).status == 'INVALID'){
          console.log('index:',index);
          console.log(this.CPTControlsArr.get(index));
          break;
        }
      }
      this.formSubmitted = true;
      return;
    }
    let obj = {module : this.module,feeScheduleCPTData : this.allFeeScheduleList};
    this.saveFormEvt.emit(obj);
  }
  cptValueChangesSubscription : Subscription;
  skipCPTModifierFeeSchedule(isSkip){
    let checkedFound : boolean = false;
    for(let i=0;i<this.errorFeeScheduleChecked.length;i++){
      if(this.errorFeeScheduleChecked[i]){
        checkedFound = true;
        break;
      }
    }
    if(!checkedFound){
      this.toasterService.error('Check any fee schedule first to continue.');
      return;
    }
    if(isSkip){
      for(let i=0;i<this.errorFeeScheduleChecked.length;i++){
        if(this.errorFeeScheduleChecked[i]){
          let startIndex = this.pagination.limit * (this.pagination.page - 1);
          this.allFeeScheduleList[startIndex+i]['is_skip'] = true;
        }
      }
    }else{
      for(let i=0;i<this.errorFeeScheduleChecked.length;i++){
        if(this.errorFeeScheduleChecked[i]){
          let startIndex = this.pagination.limit * (this.pagination.page - 1);
          this.allFeeScheduleList[startIndex+i]['is_skip'] = false;
        }
      }
    }
    if((this.module == 'import' || this.module == 'resolveError') && !this.CPTControlsArr.valid){
      return;
    }
    let obj = {module : this.module,feeScheduleCPTData : this.allFeeScheduleList};
    this.saveFormEvt.emit(obj);
  }
  getModifierLookup(){
    let paramObj = {params : {cache : true}}
    this.settingService.getModifierLookup(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.modifierList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  beforeSaveProcedureCharge(obj){
    if(obj.effective_start_date){
      obj.effective_start_date = this.dateParser.format(obj.effective_start_date);
      obj.effective_start_date = convertDate(obj.effective_start_date);
    }else{
      obj.effective_start_date = "";
    }
    if(obj.effective_end_date){
      obj.effective_end_date = this.dateParser.format(obj.effective_end_date);
      obj.effective_end_date = convertDate(obj.effective_end_date);
    }else{
      obj.effective_end_date = "";
    }
  }
  saveProcedureCharge(index){
    this.rowSubmitted[index] = false;
    if(this.CPTControlsArr.at(index).valid){
      let cptCharge = this.CPTControlsArr.at(index).value;

      if(cptCharge.modifier){
        var modType = typeof cptCharge.modifier;
        if(modType=="string"){
          cptCharge.modifier = cptCharge.modifier.split(',');
        }
        var modifierArr = [];
        for(let i=0; i < cptCharge.modifier.length;i++){
          if(cptCharge.modifier[i].id){
            modifierArr.push(cptCharge.modifier[i].id);
  
          }else{
            modifierArr.push(cptCharge.modifier[i]);
  
          }
  
        }
        cptCharge.modifier = modifierArr.toString();
      }
      cptCharge.is_tier = this.form.is_tier.value;
      if(!this.form.is_tier.value) {
        this.beforeSaveProcedureCharge(cptCharge);
      }
      this.shareData.showHideLoader('show');
      this.settingService.saveCPTFeeSchedule(cptCharge).subscribe(res=>{
        var response = res['response'];
        if(!this.form.is_tier.value){
          cptCharge.effective_start_date = this.dateParser.parse(cptCharge.effective_start_date);
          cptCharge.effective_end_date = this.dateParser.parse(cptCharge.effective_end_date);
        }
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.shareData.showHideLoader('hide');
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
          this.shareData.showHideLoader('hide');
        }else if(response.code==1){
          this.toasterService.info(response.msg);
          this.shareData.showHideLoader('hide');
          if(response.data && response.data['id']){
            let cptValueList = this.CPTControlsArr.value;
            if(cptValueList){
              for(let i=0;i<cptValueList.length;i++){
                if(cptValueList[i]['id'] == response.data['id']){
                  this.CPTControlsArr.at(index).get('error').setValue(response.data['error']);
                  this.CPTControlsArr.at(index).get('error_type').setValue(response.data['error_type']);
                  break;
                }
              }
            }
          }
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });

    }else{
      this.rowSubmitted[index] = true;
    }
  }
  checkFeeScheduleDefinedErrors(error:string,errorList=[]){
    let definedErrorIdx = errorList.findIndex(function(err){
      return err == error;
    });
    return definedErrorIdx > -1? true : false;
  }
  updateGlobalFeeSchedule(ctrlName,index){
    if(ctrlName === 'charge') {
      const control = this.CPTControlsArr.at(index).get('charge');
      if (control && control.value > 10000) {
        control.setErrors({ maxCharge: true });
        return;
      } else if (control && control.errors && control.errors['maxCharge']) {
        control.setErrors(null);
      }
    }
    if(this.CPTControlsArr.valid){
      this.disablePagination = false;
      this.disableKeywordSearch = false;
    }else{
      this.disablePagination = true;
      this.disableKeywordSearch = true;
      if(this.module){
        this.formSubmitted = true;
      }
    }
    let control:any = this.CPTControlsArr.at(index).get(ctrlName);
    console.log(this.pagination);
    console.log(control);
    let startIndex = this.pagination.limit * (this.pagination.page - 1);
    let endIndex = this.pagination.limit * this.pagination.page;
    if(this.allFeeScheduleList[startIndex+index]){
      this.allFeeScheduleList[startIndex+index][ctrlName] = control.value;
      if(ctrlName == 'procedure_name'){
        this.allFeeScheduleList[startIndex+index]['procedure_code'] = control.value && control.value['id']? control.value['id'] : null;
        this.CPTControlsArr.at(index).get('error').setValue('');
        this.CPTControlsArr.at(index).get('error_type').setValue('');
      }
    }

  }
  checkAll(evt){
    console.log(evt.target.checked);
    if(evt.target.checked){
      for(let i=0;i<this.CPTControlsArr.length;i++){
        let cpt = this.CPTControlsArr.at(i).value;
        if(cpt['error_type'] && (cpt['error_type'] =='duplication' || cpt['error_type'] =='cpt_code_not_found' || (!this.form.is_tier.value && cpt['error_type'] =='date_issue'))){
          this.errorFeeScheduleChecked[i] = true;
        }
      } 
    }else{
      this.errorFeeScheduleChecked = [false];
    }
  }
  checkCPT(evt){
    let checkCount = 0;
    let uncheckCount = 0;
    for(let i=0;i<this.errorFeeScheduleChecked.length;i++){
      if(this.errorFeeScheduleChecked[i]){
        checkCount++;
      }else{
        uncheckCount++;
      }
    }
    if(this.CPTControlsArr.length == checkCount){
      this.checkAllFlag = true;
    }else{
      this.checkAllFlag = false;
    }
  }
  checkKeywordSearch(evt){
    let filterData = new FilterPipe().transform(this.allFeeScheduleList,evt.target.value,['procedure_code']);
    this.pagination.collectionSize = filterData.length;
    this.pagination.page = 1;
    this.clearCPTFields(0);
    let dataLimit = filterData.length<this.pagination.limit?filterData.length:this.pagination.limit;
    this.createCPTFields(dataLimit);
    this.CPTControlsArr.patchValue(filterData);
    this.disablePagination = false;
  }
  clearKeywordSearch(){
    if(!this.disableKeywordSearch){
      this.searchField = '';
      this.pagination.page = 1;
      this.pagination.collectionSize = this.allFeeScheduleList.length;
      this.clearCPTFields(0);
      let dataLimit = this.allFeeScheduleList.length<this.pagination.limit?this.allFeeScheduleList.length:this.pagination.limit;
      this.createCPTFields(dataLimit);
      this.CPTControlsArr.patchValue(this.allFeeScheduleList);
      this.disablePagination = false;
    }
  }
  deleteChargeProcedures(){
    let checkedFound : boolean = false;
    for(let i=0;i<this.errorFeeScheduleChecked.length;i++){
      if(this.errorFeeScheduleChecked[i]){
        checkedFound = true;
        break;
      }
    }
    if(!checkedFound){
      this.toasterService.error('Check any fee schedule first to continue.');
      return;
    }
    let i=0;
    while(i<this.errorFeeScheduleChecked.length){
      if(this.errorFeeScheduleChecked[i]){
        let startIndex = this.pagination.limit * (this.pagination.page - 1);
        this.allFeeScheduleList.splice(startIndex+i,1);
        this.CPTControlsArr.removeAt(i);
        this.errorFeeScheduleChecked.splice(i,1);
      }else{
        i++;
      }
    }
    this.pagination.collectionSize = this.allFeeScheduleList.length;
    this.loadNewFeeScheduleList(this.pagination.page);
  }
  setCPTEffectiveDateLimit(setValidation : boolean = true){
    if(setValidation){
      this.setEffectiveDates(this.form.effective_start_date.value,this.form.effective_end_date.value);
    }
  }
  setEffectiveDates(effective_start,effective_end){
    if(effective_start || effective_end){
      this.CPTControlsArr.controls.forEach(element => {

        if(!element.get('id').value){
          element.get('effective_start_date').setValue(effective_start);
          element.get('effective_end_date').setValue(effective_end);
        }
      });

    }
  }
  setCPTEffectiveDateForNewRow(effective_date_name){
    if(effective_date_name){
      if(effective_date_name == 'effective_start_date'){
        return this.feeScheduleForm.get('effective_start_date').value;
      }else if(effective_date_name == 'effective_end_date'){
        return this.feeScheduleForm.get('effective_end_date').value;
      }
    }
  }
  selectEffectiveDate(index) {
    var cptRow : any = this.CPTControlsArr.at(index).value;
    if(cptRow){
      let effective_start_date = this.shareData.convertDate(cptRow.effective_start_date);
      let effective_end_date = this.shareData.convertDate(cptRow.effective_end_date);
      if(cptRow.error_type == 'date_issue' && formatDate(effective_end_date,'yyyy-MM-dd','en_US') >= formatDate(effective_start_date,'yyyy-MM-dd','en_US')) {
        this.CPTControlsArr.controls[index].get('error_type').setValue('');
        this.CPTControlsArr.controls[index].get('error').setValue('');
      }
    }
  }
  checkInEffectiveCpts(index) {
    var cptRow : any = this.CPTControlsArr.at(index).value;
    if(cptRow){
      if(cptRow.id){
        let effective_end_date = this.shareData.convertDate(cptRow.effective_end_date);
        if(effective_end_date && formatDate(effective_end_date,'yyyy-MM-dd','en_US') < formatDate(new Date(),'yyyy-MM-dd','en_US')) {
          return true;
        }
      }
    }
  }
  getProcedureLabel(item){
    return item.pseudo_code?item.pseudo_code:item.id;
  }
  recalculateProviderFeesOnExpectedFeeChange(index: number) {
    if (!this.form.is_tier.value && (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237')) {
      const row = this.CPTControlsArr.at(index);
      const expectedFee = row.get('expected_fee').value || 0;

      // Calculate provider-specific expected fees
      const md_percentage = this.feeScheduleForm.get('md_expected_fee_percentage').value || 0;
      const np_percentage = this.feeScheduleForm.get('np_expected_fee_percentage').value || 0;
      const lcsw_percentage = this.feeScheduleForm.get('lcsw_expected_fee_percentage').value || 0;

      const md_calculated = +(expectedFee * md_percentage / 100).toFixed(2);
      const np_calculated = +(expectedFee * np_percentage / 100).toFixed(2);
      const lcsw_calculated = +(expectedFee * lcsw_percentage / 100).toFixed(2);

      row.get('md_expected_fee').setValue(md_calculated, { emitEvent: false });
      row.get('np_expected_fee').setValue(np_calculated, { emitEvent: false });
      row.get('lcsw_expected_fee').setValue(lcsw_calculated, { emitEvent: false });

      // Update allFeeScheduleList as well
      let startIndex = this.pagination.limit * (this.pagination.page - 1);
      let allFeeIndex = startIndex + index;
      if (this.allFeeScheduleList[allFeeIndex]) {
        this.allFeeScheduleList[allFeeIndex].md_expected_fee = md_calculated;
        this.allFeeScheduleList[allFeeIndex].np_expected_fee = np_calculated;
        this.allFeeScheduleList[allFeeIndex].lcsw_expected_fee = lcsw_calculated;
      }
    }
  }
}
