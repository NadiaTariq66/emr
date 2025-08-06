import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, ReplaySubject} from '../../../../../node_modules/rxjs';
import { Patient } from '../../models/Patient';
import { NgbDateParserFormatter, NgbModal, NgbTimeAdapter, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { RequestCache } from '../request-cache.service';
import { RoundNumberPipe } from '../../pipes/round-number.pipe';
import { WraperDate } from '../../pipes/date.pipe';
import { PhoneNumberPipe } from '../../pipes/phone-number.pipe';
import { Practice } from '../../models/Practice';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';

// import { ChargeListingComponent } from 'src/app/Billing/Charges/charge-listing/charge-listing.component';

@Injectable({
  providedIn: 'root'
})
export class ShareDataService implements OnDestroy {

  private data = null;
  scrubValidatorsSubscriptions = [];
  setData(data_: any) {
    this.data = data_;
  }
  getData() {
    return this.data;
  }

  constructor(
    private dateParser : NgbDateParserFormatter,
    private cache : RequestCache,
    private timeAdapter : NgbTimeAdapter<Date>,
    private modalService : NgbModal,
    private router : Router,
    private toasterService : ToastrService
    ){}
    ngOnDestroy(): void {
      for(let k in this.scrubValidatorsSubscriptions){
        if(this.scrubValidatorsSubscriptions[k]){
          this.scrubValidatorsSubscriptions[k].unsubscribe();
        }
      }
    }
    // activePatientList:any = [];
    activeNavItems:any = {
      patients:[],
      currentPatientId:null,
      settings:{}
    };
    unsaveForms:any = [
      // {name: "John - demographics",
      // url:"patient/845/profile/demographics"
      // }
    ];
    getCharge(){
      return
    }
     private messageSource = new BehaviorSubject<string>('defaultMessage');
     currentMessage = this.messageSource.asObservable();

     private sidebarSource = new BehaviorSubject<boolean>(false);
     currentSidebarStatus = this.sidebarSource.asObservable();

     setSidebarStatus(val){
        this.sidebarSource.next(val);
     }

     private locationStatusSource = new BehaviorSubject<boolean>(false);
     currentLocationStatus = this.locationStatusSource.asObservable();

     setLocationStatus(val){
        this.locationStatusSource.next(val);
     }
     
     private refreshNavbarPracticeObs= new BehaviorSubject<{status : boolean,navigateTo:string}>({status:false,navigateTo:''});
     refreshPractice$ = this.refreshNavbarPracticeObs.asObservable();
     
     setPracticeRefreshStatus(val){
        this.refreshNavbarPracticeObs.next(val);
     }

     private _is_scan_insurance_card_enabled = new BehaviorSubject<boolean>(false);
     is_scan_insurance_card_enabled = this._is_scan_insurance_card_enabled.asObservable();

     setScanInsuranceCardStatus(val) {
       
       this._is_scan_insurance_card_enabled.next(val);
     }

     private manageSidebarSource = new BehaviorSubject<object>({ toggleStatus : false , currNavigation: '' });
     currentSidebar = this.manageSidebarSource.asObservable();

     setSidebarVal(obj){
        this.manageSidebarSource.next(obj);
     }

     setMessage(val){
      this.messageSource.next(val);
     }   

     private protectRoute = new BehaviorSubject<object>(null);
     private protectRouteObservable = this.protectRoute.asObservable();

     setDeactivateRouteState(obj){
         this.protectRoute.next(obj);
     }
     getDeactivateRouteState(){
       return this.protectRouteObservable;
     }

     private dentalModuleStatusSource = new BehaviorSubject<boolean>(false);
     dentalModuleStatusObs = this.dentalModuleStatusSource.asObservable();

     setDentalModuleStatus(val){
        this.dentalModuleStatusSource.next(val);
     }

     private institutionalModuleStatusSource = new BehaviorSubject<boolean>(false);
     institutionalModuleStatusObs = this.institutionalModuleStatusSource.asObservable();

     setInstitutionalModuleStatus(val){
        this.institutionalModuleStatusSource.next(val);
     }
     
     private paymentGatewayConfSource = new BehaviorSubject<boolean>(null);
     paymentGatewayConf$ = this.paymentGatewayConfSource.asObservable();

     setPaymentGatewayConfiguration(val){
        this.paymentGatewayConfSource.next(val);
     }

     private adminBillingSettingSource = new BehaviorSubject<object>(null);
     adminBillingSetting$ = this.adminBillingSettingSource.asObservable();

     setAdminBillingSettingConfiguration(val){
        this.adminBillingSettingSource.next(val);
     }
     //It will clear given pid in discardRoutes Array
     // that route will be able to reuse for RouteReuse
    // initializeDiscardRoutes(pid){
    // let dRoutes = localStorage.getItem('discardRoutes');
    // if(dRoutes!=''){
    // let discardRoutes : Array<any> = [];
    // discardRoutes = JSON.parse(dRoutes);
    // if(discardRoutes && discardRoutes.length>0){
    // let index = discardRoutes.indexOf(pid);
    // if(index>-1){
    // discardRoutes.splice(index,1);
    // localStorage.setItem('discardRoutes',JSON.stringify(discardRoutes));
    // }
    // }

    // }

    // }

    //It will add given pid in discardRoutes Array.
    // that route will be blocked reuse for RouteReuse
    discardRoutes(route_)
    {
       this.discardPatientRoutes(route_);
    }
    discardPatientRoutes(pid){
        let discardRoutes = JSON.parse(localStorage.getItem('discardRoutes'));
        if(!discardRoutes){
          discardRoutes = <any>[];
        }
        discardRoutes.push(pid);
        localStorage.setItem('discardRoutes',JSON.stringify(discardRoutes));
    }
     routeReuseSubject = new BehaviorSubject<string>('');
     routeReuseObs = this.routeReuseSubject.asObservable();

    resetRouteResuedUrl(url){
      this.routeReuseSubject.next(url);
    }



     loaderSubject = new BehaviorSubject<string>('hide');
    //  loaderSubject = new BehaviorSubject<object>({ toggleStatus : false , currNavigation: '' });
     loader = this.loaderSubject.asObservable();

     showHideLoader(showLoader){
        this.loaderSubject.next(showLoader);
     }

     private formState = new BehaviorSubject<boolean>(false);
     private formStateObservable = this.formState.asObservable();

     setFormStateVal(state){
         this.formState.next(state);
     }
     getFormStateVal(){
       return this.formState.getValue();
     }
     userPermissions$ = new BehaviorSubject<object>(null);
     userPermissions = this.userPermissions$.asObservable();

     setUserPermissions(obj){
        this.userPermissions$.next(obj);
     }
     getCurrentPermissions(){
       return this.userPermissions$.getValue();
     }

// ************************ Sidebar items management ************************
    saveSidebarSettings(){
      this.setLocalStorageItem("sidebarItems", this.activeNavItems);
    }

    loadSidebarSettings(){
      this.activeNavItems = this.getLocalStorageItem("sidebarItems");
      if(!this.activeNavItems){
        this.activeNavItems = {
          patients:[],
          currentPatientId:null,
          settings:{}
        }
      }
    }

// ************************ multiple patient management ************************
private patientSource = new BehaviorSubject<Patient>(null);
     currentPatient = this.patientSource.asObservable();

     setPatient(obj,url:String = ''){
      this.setPatientName(obj);
      this.patientSource.next(obj);
     }
     getPatient(){
       return this.patientSource.getValue();
     }
      setPatientName(patient){
        let index = this.getActivePatientIndex(patient.pid);
        if(index > -1){
          this.activeNavItems.patients[index].name = patient.name;
        }
      }  
      /********************************************
          Patient dependant relaod observable
       ********************************************/
      private patientUpdateSubject = new BehaviorSubject<string>('');
      updatedPatientPID$ = this.patientUpdateSubject.asObservable();
      setUpdatedPatientPID(pid : string){
        this.patientUpdateSubject.next(pid);
      }
      getCurrentUpdatedPatientPID(){
        return this.patientUpdateSubject.getValue();
      }
      /*********************************************/
    activeNavItemsSubject = new BehaviorSubject<any>([]);
     activePatientProducer = this.activeNavItemsSubject.asObservable();
     getActivePatientIndex(id){
      let l = this.activeNavItems.patients.length;
      for(let i = 0;i<l;i++){
        if(this.activeNavItems.patients[i].pid == id){
          return i;
        }
      }
      return -1;
    }
    sendPatientList(patient){
      if(this.getActivePatientIndex(patient) == -1){
        this.activeNavItems.patients.push(patient);
        this.activeNavItemsSubject.next(this.activeNavItems);
      }
    }

    removeActivePatient(pid){
      let index = this.getActivePatientIndex(pid);
      this.activeNavItems.patients.splice(index,1);
      if(this.activeNavItems.patients.length == 0){
        this.activeNavItems.currentPatientId = "";
      }
      this.activeNavItemsSubject.next(this.activeNavItems);
    }
    resetServiceCache(url,removeAllWithBaseURL = false,paramObj = null){
      var key = url;
      // debugger;
      if(paramObj){
        key = key + '?';
        var param ='';
        var arr = Object.keys(paramObj);
        for(var i=0;i<arr.length;i++){
          if(param==''){
            param = param  + arr[i] + '=' + paramObj[arr[i]];

          }else{
            param = param+'&'+ arr[i] + '=' + paramObj[arr[i]];

          }
        }
        key = key + param;
      }
      var cache = localStorage.getItem('cacheStorage');
      var parsed = JSON.parse(cache);
      if(parsed && parsed[key]){
        this.cache.removeCacheItem(key);
        delete parsed[key];
      };
      if(removeAllWithBaseURL && parsed){
        for(let k in parsed){
          if(k.indexOf(url)>-1){
            this.cache.removeCacheItem(k);
            delete parsed[k];
          }
        }
      }
      localStorage.setItem('cacheStorage',JSON.stringify(parsed));
      
      
      
    }
    resetBreadCrumbs(item, isPatient:boolean = false){
      if(isPatient){
        let index = this.getActivePatientIndex(item.pid);
        if(index > -1){
          this.activeNavItems.patients[index].breadCrumbs = item.breadCrumbs;
          this.activeNavItems.patients[index].lastVisitedUrl = item.lastVisitedUrl;
          this.activeNavItems.patients[index].queryParams = (item.queryParams && item.queryParams.queryParams)?item.queryParams.queryParams : {};
        }else{
          item.queryParams = (item.queryParams && item.queryParams.queryParams)?item.queryParams.queryParams : {};
          this.activeNavItems.patients.push(item);
        }
        this.setCurrentPatient(item.pid);
      }else{
        this.activeNavItems[item.key] = item;
      }
    }

    setCurrentPatient(id){
      this.activeNavItems.currentPatientId = id;
      this.activeNavItemsSubject.next(this.activeNavItems);
    }
    resetActiveItems(){
      this.activeNavItems = {
        patients:[],
        currentPatientId:null,
        settings:{}
      };
      this.activeNavItemsSubject.next(this.activeNavItems);
    }

    ///local storage management/////////////////////////////////////

    setLocalStorageItem(id,data: any) {
      localStorage.setItem(id, JSON.stringify(data));
    }
  
    getLocalStorageItem(id):any {
      let data = localStorage.getItem(id);
      if(data){
        return JSON.parse(data);
      }
      return false;
    }
  
    removeLocalStorageItem(id) {
      localStorage.removeItem(id);
    }
  
    cleanAll() {
      localStorage.clear()
    }

    private practiceFilterSource = new BehaviorSubject<boolean>(false);
    practiceFilterChange = this.practiceFilterSource.asObservable();
    
    changePracticeFilterStatus(val){
       this.practiceFilterSource.next(val);
    }
    getCurrPracticeFilterStatus(){
      return this.practiceFilterSource.getValue();
    }
    private isContactUpdated$ = new BehaviorSubject<boolean>(false);
    isContactUpdated = this.isContactUpdated$.asObservable();
    
    changeContactUpdatedStatus(val){
       this.isContactUpdated$.next(val);
    }
    private currentUpdatedCode$ = new BehaviorSubject<string>('');
    currentUpdatedCode = this.currentUpdatedCode$.asObservable();

    setCurrentUpdatedCode(val) {
      this.currentUpdatedCode$.next(val);
    }
    parseIfDate(date:string)
    {
      if(date && this.isDate(date))
         return this.dateParser.parse(date);
      else
         return date; 
    }
    isDate(date:string)
    {
      return (date && this.dateParser.parse(date) && new Date(date).toString() !== "Invalid Date") ? true : false;
    }
    // ********************
    convertDate(date, parse:boolean = false,format=null,new_format=null){
      //debugger;
      if(date){
        if(parse){
            if(date == "0000-00-00" || date == "0000-00-00 00:00:00"){
                return null;
            }else if(typeof date == 'number'){
              date = new Date(date);
              return date.getFullYear()+'-'+(date.getMonth() + 1)+'-'+date.getDate();
            }else{
              if(typeof date=="string"){
                return this.dateParser.parse(date);

              }else{
                return date;
              }
            }
        }else{
            if(typeof date == 'object'){
              date = this.dateParser.format(date);
              if(date == "00/00/0"){
                return null;
              }
              var d = date.split('/');
              var month = d[0];
              var day = d[1];
              var year = d[2];
              return year+'-'+month+'-'+day;
            }else if(date && (date == "0000-00-00" || date == "0000-00-00 00:00:00")){
              return null;
            }else if(format == 'M/Y' && typeof date == 'string'){
              let d : any = date.split('/');
              if(d && d.length == 2){
                let month = d[0];
                let year = d[1];
                let day = '01'; // Hard CodedforIst day of the month
                return year+'-'+month+'-'+day;
              }
            }else if(format == 'Y-M-D' && typeof date == 'string'){
              let d : any = date.split('-');
              if(d && d.length == 3){
                let year = d[0];
                let month = d[1];
                let day = d[2]; 
                if(!new_format){
                  return month + '/' + year;
                }else if(new_format == 'MM/DD/YYYY'){
                  day = day.split(' ')[0]; //If time is coming we need to discard it
                  return month + '/' + day + '/' + year;
                }
              }
            }else{
              return date;
            }
            
        }
      }else{
        return null;
        // return "";
      }
    }
    convertTime(time,parse : boolean = false){
      if(time){
        if(parse){
          
          if(typeof time =='string'){
            let cTime = time.split(':');
            let hrs = parseInt(cTime[0]);
            let minutes = parseInt(cTime[1]);
            hrs = hrs<=23?hrs : (hrs%24);
            minutes = minutes<=59?minutes : (minutes % 60);
            return {hour : hrs,minute : minutes}
          }

        }else{
          if(typeof time == 'object'){
            let t = time;
            return t.hour + ':' + t.minute

          }
        }
      }else{
        return null;
      }

    }
    validate24HrTimeFormat(time){
      if(!time){
        return '00:00';
      }
      let timeArr = time.split(':');
      if(timeArr.length>0){
        if(timeArr[0]){
          let hours = timeArr[0]<=23?timeArr[0] : timeArr[0]%24;
          if(hours.length<2){
            hours = '0'+hours;
          }
          if(timeArr[1]){
            let minutes = timeArr[1]<=59?timeArr[1] : (timeArr[1] % 60);
            if(minutes.length<2){
              minutes = '0'+minutes;
            }
            return hours + ":" + minutes;
          }else{  
            return hours + ":00";
          }
        }
      }else{
        return '00:00';
      }
    }
    getToday(format=''){
      var d = new Date();
      var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
      if(format == 'Y-M-D'){
        return newDate;
      }else{
        return this.dateParser.parse(newDate);
      }
    }
    /******************************************
            To Pass Appointment ID and Date
            to Create Charge
     ******************************************/
     setCurrentUnchargedAppointment(obj){
       localStorage.setItem('uncharged_appointment',JSON.stringify(obj));
     }
     getCurrentUnchargedAppointment(){
       var obj = localStorage.getItem('uncharged_appointment');
       obj = JSON.parse(obj);
       return obj;
     }
  /*************************************************
   Component Level, caching though Local Storage
   Take key and object and store it in local storage
   and on destroy of that component clear that storage
   *************************************************/


     setLocalData(key,data){
      localStorage.setItem(key,JSON.stringify(data));
     }
     getLocalData(key){
      var obj = localStorage.getItem(key);
      if(obj){
        obj = JSON.parse(obj);
        return obj;
      }else{
        return null;
      }

     }
     clearLocalData(key){
      localStorage.removeItem(key);
     }
   /*************************************************/
 
   addInsurancePriorityOrder(insurance,priority_param="type") {
    if (insurance[priority_param] == "P") {
      insurance['priority_order'] = 0;
    } else if (insurance[priority_param] == "S") {
      insurance['priority_order'] = 1;
    } else if (insurance[priority_param] == "T") {
      insurance['priority_order'] = 2;
    } else if (insurance[priority_param] == "A") {
      insurance['priority_order'] = 3;
    } else if (insurance[priority_param] == "B") {
      insurance['priority_order'] = 4;
    } else if (insurance[priority_param] == "C") {
      insurance['priority_order'] = 5;
    } else if (insurance[priority_param] == "D") {
      insurance['priority_order'] = 6;
    } else if (insurance[priority_param] == "E") {
      insurance['priority_order'] = 7;
    } else if (insurance[priority_param] == "F") {
      insurance['priority_order'] = 8;
    } else if (insurance[priority_param] == "G") {
      insurance['priority_order'] = 9;
    } else if (insurance[priority_param] == "H") {
      insurance['priority_order'] = 10;
    }else if (insurance[priority_param] == "U") {
      insurance['priority_order'] = 11;
    }else{
      insurance['priority_order'] = null;

    }
  }

  sortInsuranceRelationByPriorityOrder(PatientInsuranceList) {
    var path = ['priority_order'];
    var order = 1;
    PatientInsuranceList = PatientInsuranceList.sort((a, b) => {
      // We go for each property followed by path
      path.forEach(property => {
        a = a[property];
        b = b[property];
      })
      // Order * (-1): We change our order
      return a > b ? order : order * (- 1);
    })
  }
/**********************************************************
              Export Array to Excel/CSV Format
              This method is not in use anymore
 *********************************************************/
exportToCsv(filename: string,reportHeader = [], summaryHeader = [],rows: object[],reportName,groupBy,totalSummary) {
  let roundNumberPipe = new RoundNumberPipe();
  let datePipe = new WraperDate("en-US");
  let dtFormat = 'MM/dd/yyyy';
  let phoneNumberPipe = new PhoneNumberPipe();

  if (!rows || !rows.length) {
    return;
  }
  const separator = ',';
  const headerKeys = reportHeader.map(res=>{
    return res.name;
  });
  const keys = summaryHeader.map(res=>{
    return res.name;
  });
  let reportData = ''; 
  if(reportName=='patient-aging'){
    if(groupBy!='location,provider'){
    let finalArr = [];
    reportData = 
    "Patient Aging Report" + '\n' +  
    headerKeys.join(separator) + '\n' +
    rows.map(parent=>{
    let patientList =  parent['patients'].map(patient=>{
      let cptCount = 0;
        let procedureList =  patient['procedures'].map(cpt=>{
          finalArr = [];
          if(cptCount==0){
            finalArr.push(patient.Patient);
          }else{
            finalArr.push('');
          }
          finalArr.push(patient.mrn);
          finalArr.push(datePipe.transform(patient.last_statement,dtFormat));
          finalArr.push(datePipe.transform(patient.last_payment,dtFormat));
          finalArr.push('$' + roundNumberPipe.transform(patient.amount));
          finalArr.push(cpt.provider);
          finalArr.push(cpt.location);
          finalArr.push(cpt.dos);
          finalArr.push(cpt.cpt);
          finalArr.push('$' + roundNumberPipe.transform(cpt.charge));
          finalArr.push('$' + roundNumberPipe.transform(cpt.balance));
          finalArr.push('$' + roundNumberPipe.transform(cpt.to_be_billed));
          finalArr.push('$' + roundNumberPipe.transform(cpt.current));
          finalArr.push('$' + roundNumberPipe.transform(cpt['30+']));
          finalArr.push('$' + roundNumberPipe.transform(cpt['60+']));
          finalArr.push('$' + roundNumberPipe.transform(cpt['90+']));
          cptCount++;
          return finalArr.join(separator);
        }).join('\n');
        finalArr = [];
        finalArr.push('Cell: ' + phoneNumberPipe.transform(patient.cell));
        finalArr.push('');
        finalArr.push('Home: ' + phoneNumberPipe.transform(patient.home));
        finalArr.push('');
        finalArr.push('Work: ' + phoneNumberPipe.transform(patient.work));
        finalArr.push('');
        finalArr.push('');
        finalArr.push('Unapplied: $' + roundNumberPipe.transform(patient.unapplied));
        finalArr.push('');
        finalArr.push('');
        finalArr.push('Total');
        finalArr.push('$' + roundNumberPipe.transform(patient.patient_total_to_be_billed));
        finalArr.push('$' + roundNumberPipe.transform(patient.patient_total_current));
        finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_30+']));
        finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_60+']));
        finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_90+']));
        return procedureList + '\n' +  finalArr.join(separator);
      }).join('\n');
        finalArr = [];
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        finalArr.push('');
        if(groupBy=='provider'){
          finalArr.push('Total For Provider ' + parent['name']);
        }else if(groupBy=='location'){
          finalArr.push('Total For Location ' + parent['name']);
        }
        finalArr.push('$' + roundNumberPipe.transform(parent['total_to_be_billed']));
        finalArr.push('$' + roundNumberPipe.transform(parent['total_current']));
        finalArr.push('$' + roundNumberPipe.transform(parent['total_30+']));
        finalArr.push('$' + roundNumberPipe.transform(parent['total_60+']));
        finalArr.push('$' + roundNumberPipe.transform(parent['total_90+']));
        return patientList + '\n' +  finalArr.join(separator);
    }).join('\n') + '\n' + '\n' +
    'Summary' + '\n' +
    keys.join(separator) + '\n' +
    rows.map(parent=>{
      finalArr = [];
      finalArr.push(parent['name']);
      finalArr.push('$' + roundNumberPipe.transform(parent['total_balance']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_to_be_billed']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_current']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_30+']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_60+']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_90+']));
      return finalArr.join(separator);
    }).join('\n');
      finalArr = [];
      finalArr.push('Total');
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_balance']));
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_billed']));
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_current']));
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus30']));
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus60']));
      finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus90']));
      reportData = reportData + '\n' + finalArr.join(separator);
    }else if(groupBy=='location,provider'){
      let finalArr = [];
      reportData = 
      "Patient Aging Report" + '\n' +  
      headerKeys.join(separator) + '\n' +
      rows.map(location=>{
       let locationList =  location['provider'].map(parent=>{
          let patientList =  parent['patients'].map(patient=>{
            let cptCount = 0;
              let procedureList =  patient['procedures'].map(cpt=>{
                finalArr = [];
                if(cptCount==0){
                  finalArr.push(patient.Patient);
                }else{
                  finalArr.push('');
                }
                finalArr.push(patient.mrn);
                finalArr.push(datePipe.transform(patient.last_statement,dtFormat));
                finalArr.push(datePipe.transform(patient.last_payment,dtFormat));
                finalArr.push('$' + roundNumberPipe.transform(patient.amount));
                finalArr.push(cpt.provider);
                finalArr.push(cpt.location);
                finalArr.push(cpt.dos);
                finalArr.push(cpt.cpt);
                finalArr.push('$' + roundNumberPipe.transform(cpt.charge));
                finalArr.push('$' + roundNumberPipe.transform(cpt.balance));
                finalArr.push('$' + roundNumberPipe.transform(cpt.to_be_billed));
                finalArr.push('$' + roundNumberPipe.transform(cpt.current));
                finalArr.push('$' + roundNumberPipe.transform(cpt['30+']));
                finalArr.push('$' + roundNumberPipe.transform(cpt['60+']));
                finalArr.push('$' + roundNumberPipe.transform(cpt['90+']));
                cptCount++;
                return finalArr.join(separator);
              }).join('\n');
              finalArr = [];
              finalArr.push('Cell: ' + phoneNumberPipe.transform(patient.cell));
              finalArr.push('');
              finalArr.push('Home: ' + phoneNumberPipe.transform(patient.home));
              finalArr.push('');
              finalArr.push('Work: ' + phoneNumberPipe.transform(patient.work));
              finalArr.push('');
              finalArr.push('');
              finalArr.push('Unapplied: $' + roundNumberPipe.transform(patient.unapplied));
              finalArr.push('');
              finalArr.push('');
              finalArr.push('Total');
              finalArr.push('$' + roundNumberPipe.transform(patient.patient_total_to_be_billed));
              finalArr.push('$' + roundNumberPipe.transform(patient.patient_total_current));
              finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_30+']));
              finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_60+']));
              finalArr.push('$' + roundNumberPipe.transform(patient['patient_total_90+']));
              return procedureList + '\n' +  finalArr.join(separator);
            }).join('\n');
              finalArr = [];
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('');
              finalArr.push('Total For Provider ' + parent['name']);
              finalArr.push('$' + roundNumberPipe.transform(parent['total_to_be_billed']));
              finalArr.push('$' + roundNumberPipe.transform(parent['total_current']));
              finalArr.push('$' + roundNumberPipe.transform(parent['total_30+']));
              finalArr.push('$' + roundNumberPipe.transform(parent['total_60+']));
              finalArr.push('$' + roundNumberPipe.transform(parent['total_90+']));
              return patientList + '\n' +  finalArr.join(separator);
          }).join('\n')
          let locArr = [];
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('');
          locArr.push('Total For Location ' + location['name']);
          locArr.push('$' + roundNumberPipe.transform(location['total_to_be_billed']));
          locArr.push('$' + roundNumberPipe.transform(location['total_current']));
          locArr.push('$' + roundNumberPipe.transform(location['total_30+']));
          locArr.push('$' + roundNumberPipe.transform(location['total_60+']));
          locArr.push('$' + roundNumberPipe.transform(location['total_90+']));
          return locationList + '\n' +  locArr.join(separator);
      }).join('\n') + '\n' + '\n' +
      'Summary' + '\n' +
      keys.join(separator) + '\n' +
      rows.map(parent=>{
        let providerCount = 0;
        return parent['provider'].map(provider=>{
          finalArr = [];
          providerCount==0?finalArr.push(parent['name']) : finalArr.push('');
          finalArr.push(provider['provider']);
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_balance']));
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_to_be_billed']));
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_current']));
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_30+']));
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_60+']));
          finalArr.push('$' + roundNumberPipe.transform(provider['provider_total_90+']));
          providerCount++;
          return finalArr.join(separator);
        }).join('\n');
      }).join('\n');
        finalArr = [];
        finalArr.push('');
        finalArr.push('Total');
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_balance']));
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_billed']));
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_current']));
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus30']));
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus60']));
        finalArr.push('$' + roundNumberPipe.transform(totalSummary['total_summary_plus90']));
        reportData = reportData + '\n' + finalArr.join(separator);
    }
  }else if(reportName=='plan-aging'){
    if(groupBy!='location,provider'){
      let finalArr = [];
      reportData = 
    "Plan Aging Report" + '\n' +  
    headerKeys.join(separator) + '\n' +
    rows.map(parent=>{
    return parent['plan'].map(plan=>{

      let patientList =  plan['patients'].map(patient=>{
        let cptCount = 0;
        let cptList =  patient['procedures'].map(cpt=>{
          finalArr = [];
          cptCount==0?finalArr.push(patient.Patient) : finalArr.push('');
          finalArr.push(patient.mrn);
          finalArr.push(cpt.provider);
          finalArr.push(cpt.location);
          finalArr.push(cpt.dos);
          finalArr.push(cpt.cpt);
          finalArr.push(patient.patient_primary);
          finalArr.push(patient.patient_secondary);
          finalArr.push(patient.last_billed);
          finalArr.push(datePipe.transform(patient.last_submitted_date,dtFormat));
          finalArr.push('$' + roundNumberPipe.transform(cpt.charge));
          finalArr.push('$' + roundNumberPipe.transform(cpt.balance));
          finalArr.push('$' + roundNumberPipe.transform(cpt.to_be_billed));
          finalArr.push('$' + roundNumberPipe.transform(cpt.current));
          finalArr.push('$' + roundNumberPipe.transform(cpt['30+']));
          finalArr.push('$' + roundNumberPipe.transform(cpt['60+']));
          finalArr.push('$' + roundNumberPipe.transform(cpt['90+']));
          cptCount++;
          return finalArr.join(separator);
        }).join('\n')
        let cptTotalArr = [];
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('');
        cptTotalArr.push('Total');
        cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_balance));
        cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_to_be_billed));
        cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_current));
        cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_30+']));
        cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_60+']));
        cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_90+']));
        return cptList + '\n' + cptTotalArr.join(separator);
      }).join('\n');
        let planTotalArr = [];
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('');
        planTotalArr.push('Total For Plan ' + plan.plan);
        planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_balance));
        planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_to_be_billed));
        planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_current));
        planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_30+']));
        planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_60+']));
        planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_90+']));
        return plan.plan + ' Office Phone '+ phoneNumberPipe.transform(plan.plan_work_no) +'\n'+patientList + '\n' + planTotalArr.join(separator);
      }).join('\n')
    }).join('\n') + '\n' + '\n' +
    'Summary' + '\n' +
    keys.join(separator) + '\n' +
    rows.map(parent=>{
      let planCount = 0;
    let planList =  parent['plan'].map(plan=>{
        finalArr = [];
        planCount==0?finalArr.push(parent['name']) : finalArr.push('');
        finalArr.push(plan['plan']);
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_balance']));
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_to_be_billed']));
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_current']));
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_30+']));
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_60+']));
        finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_90+']));
        planCount++;
        return finalArr.join(separator);
      }).join('\n');
      finalArr = [];
      finalArr.push('');
      finalArr.push('Total');
      finalArr.push('$' + roundNumberPipe.transform(parent['total_balance']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_to_be_billed']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_current']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_30+']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_60+']));
      finalArr.push('$' + roundNumberPipe.transform(parent['total_90+']));
      return planList + '\n' +  finalArr.join(separator);
    }).join('\n');
    }else if(groupBy=='location,provider'){
      let finalArr = [];
      reportData = 
    "Plan Aging Report" + '\n' +  
    headerKeys.join(separator) + '\n' +
    rows.map(parent=>{
     return parent['provider'].map(provider=>{
        return provider['plan'].map(plan=>{

        let patientList =  plan['patients'].map(patient=>{
          let cptCount = 0;
          let cptList =  patient['procedures'].map(cpt=>{
            finalArr = [];
            cptCount==0?finalArr.push(patient.Patient) : finalArr.push('');
            finalArr.push(patient.mrn);
            finalArr.push(cpt.provider);
            finalArr.push(cpt.location);
            finalArr.push(cpt.dos);
            finalArr.push(cpt.cpt);
            finalArr.push(patient.patient_primary);
            finalArr.push(patient.patient_secondary);
            finalArr.push(patient.last_billed);
            finalArr.push(datePipe.transform(patient.last_submitted_date,dtFormat));
            finalArr.push('$' + roundNumberPipe.transform(cpt.charge));
            finalArr.push('$' + roundNumberPipe.transform(cpt.balance));
            finalArr.push('$' + roundNumberPipe.transform(cpt.to_be_billed));
            finalArr.push('$' + roundNumberPipe.transform(cpt.current));
            finalArr.push('$' + roundNumberPipe.transform(cpt['30+']));
            finalArr.push('$' + roundNumberPipe.transform(cpt['60+']));
            finalArr.push('$' + roundNumberPipe.transform(cpt['90+']));
            cptCount++;
            return finalArr.join(separator);
          }).join('\n')
          let cptTotalArr = [];
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('');
          cptTotalArr.push('Total');
          cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_balance));
          cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_to_be_billed));
          cptTotalArr.push('$' + roundNumberPipe.transform(patient.patient_total_current));
          cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_30+']));
          cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_60+']));
          cptTotalArr.push('$' + roundNumberPipe.transform(patient['patient_total_90+']));
          return cptList + '\n' + cptTotalArr.join(separator);
        }).join('\n');
          let planTotalArr = [];
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('');
          planTotalArr.push('Total For Plan ' + plan.plan);
          planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_balance));
          planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_to_be_billed));
          planTotalArr.push('$' + roundNumberPipe.transform(plan.plan_total_current));
          planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_30+']));
          planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_60+']));
          planTotalArr.push('$' + roundNumberPipe.transform(plan['plan_total_90+']));
          return plan.plan + ' Office Phone '+ phoneNumberPipe.transform(plan.plan_work_no) +'\n'+patientList + '\n' + planTotalArr.join(separator);
        }).join('\n')
      }).join('\n')
    }).join('\n') + '\n' + '\n' +
    'Summary' + '\n' +
    keys.join(separator) + '\n' +
    rows.map(parent=>{  
     return parent['provider'].map(provider=>{  
      let planCount = 0;
      let planList =  provider['plan'].map(plan=>{
          finalArr = [];
          planCount==0?finalArr.push(parent['name']) : finalArr.push('');
          planCount==0?finalArr.push(provider['provider']) : finalArr.push('');
          finalArr.push(plan['plan']);
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_balance']));
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_to_be_billed']));
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_current']));
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_30+']));
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_60+']));
          finalArr.push('$' + roundNumberPipe.transform(plan['plan_total_90+']));
          planCount++;
          return finalArr.join(separator);
        }).join('\n');
        let totalProviderArr = [];
        totalProviderArr.push('');
        totalProviderArr.push('');
        totalProviderArr.push('Total For Provider');
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_balance']));
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_to_be_billed']));
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_current']));
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_30+']));
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_60+']));
        totalProviderArr.push('$' + roundNumberPipe.transform(provider['provider_total_90+']));

        let totalLocationArr = [];
        totalLocationArr.push('');
        totalLocationArr.push('');
        totalLocationArr.push('Total For Location');
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_balance']));
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_to_be_billed']));
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_current']));
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_30+']));
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_60+']));
        totalLocationArr.push('$' + roundNumberPipe.transform(parent['total_90+']));
        return planList + '\n' +  totalProviderArr.join(separator) + '\n' + totalLocationArr;
      }).join('\n');
    }).join('\n');
    }
  }
  

  const blob = new Blob([reportData], { type: 'text/csv;charset=utf-8;' });
  let navigator : any;
  if(navigator.msSaveBlob) { // IE 10+
    navigator.msSaveBlob(blob, filename);
  }else{
    const link = document.createElement('a');
    if (link.download !== undefined) {
      // Browsers that support HTML5 download attribute
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'report.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
/*****************************************************************************/

    private pinCodeResetStopWatchObs = new BehaviorSubject<boolean>(false);
    pinCodeResetStopWatchStatus = this.pinCodeResetStopWatchObs.asObservable();

    resetPinCodeStopWatchStatus(val){
      this.pinCodeResetStopWatchObs.next(val);
    }
  

    getBase64ImgToBlob(base64Img) {
      let binary = atob(base64Img.split(',')[1]);
      let array = [];
      for (let i = 0; i < binary.length; i++) {
          array.push(binary.charCodeAt(i));
      }
      return new Blob([new Uint8Array(array)], { type: 'image/jpg' });
    }
    filterNullValuesOfAdvanceSearch(data){
      Object.keys(data).forEach(e=>{
        if(!data[e] 
          || data[e] == null 
          || data[e] == undefined 
          || data[e] == "undefined--undefined"
          ){
          delete data[e];
        }
      });
      return data;
    }
    downloadFile(file,fileName = '',fileExt=''){
      let date = new Date();
      let url = window.URL.createObjectURL(file);
      let a = document.createElement('a');
      document.body.appendChild(a);
      a.setAttribute('style', 'display: none');
      a.href = url;
      let link = `${fileName} - ` + date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() ;
      if(fileExt){
        link = link + '.' + fileExt;
      }
      a.download = link;
      if(file && file['type'] == 'application/json'){
        let reader = new FileReader();
        reader.onload = (e: Event) => {
          const jRes = JSON.parse((<any>e.target).result);
          if(jRes && jRes['response']){
            if(jRes['response'].code == -2){
              this.toasterService.error("Session is expired.");
              this.forceLogout();
            }
          }else{
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
          }
        };
        reader.readAsText(file);
      }else{
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      }
    }
    convertMultiselectedLookupIntoCSVAdvanceSearch(fields,data){
      fields.forEach(e=>{
        if(e.type == 'multiselect'){
            data[e.name] =  Array.isArray(data[e.name]) ? data[e.name].join(",") : data[e.name];
        }else if(e.type == 'lookup' && e.api && e.api.multiple){
          let lookupSelectedValue = [];
          if(Array.isArray(data[e.name])){
              let lookupVal = data[e.name];
              for(let i=0;i<lookupVal.length;i++){
                if(lookupVal[i][e.model]){
                  lookupSelectedValue.push(lookupVal[i][e.model]);
                }
              }
              if(lookupSelectedValue.length>0){
                data[e.name] = lookupSelectedValue;
              }
          }
          data[e.name] =  Array.isArray(data[e.name]) ? data[e.name].join(",") : data[e.name];
        }
      });
    }
    private financialClassStatusSource = new BehaviorSubject<boolean>(false);
    financialClassStatusObs = this.financialClassStatusSource.asObservable();

    setFinancialClassModuleStatus(val){
      this.financialClassStatusSource.next(val);
    }
    private isAdminSubject = new BehaviorSubject<boolean>(false);
    isAdmin$ = this.isAdminSubject.asObservable();
    setIsAdminStatus(val){
      this.isAdminSubject.next(val);
    }

    private isPracticeAdminSubject = new BehaviorSubject<boolean>(false);
    isPracticeAdmin$ = this.isPracticeAdminSubject.asObservable();
    setIsPracticeAdminStatus(val){
      this.isPracticeAdminSubject.next(val);
    }
    private isServicingProviderEnabledSubject = new BehaviorSubject<any>(null);
    isServicingProviderEnabled$ = this.isServicingProviderEnabledSubject.asObservable();
    setServicingProviderEnabledStatus(val){
      this.isServicingProviderEnabledSubject.next(val);
    }

    private isESuperbillReviewSubject = new BehaviorSubject<boolean>(false);
    isESuperbillReview$ = this.isESuperbillReviewSubject.asObservable();
    setESuperbillReviewStatus(val){
      this.isESuperbillReviewSubject.next(val);
    }
    private currentPracticeSubject = new BehaviorSubject<Practice>(null);
    currentPractice$ = this.currentPracticeSubject.asObservable();
    setCurrentPractice(val){
      this.currentPracticeSubject.next(val);
    }
    private patientStatementSettingsSubject = new BehaviorSubject<any>(null);
    patientStatementSettings$ = this.patientStatementSettingsSubject.asObservable();
    setPatientStatementSettings(val){
      this.patientStatementSettingsSubject.next(val);
    }
    private currentEmergencyAccessSubject = new BehaviorSubject<Practice>(null);
    CurrentEmergencyAccess$ = this.currentEmergencyAccessSubject.asObservable();
    setCurrentEmergencyAccess(val){
      this.currentEmergencyAccessSubject.next(val);
    }
    FOUR_CORNERS_Excluded_Plan_Categories(){
      return "Blue Cross Blue Shield,Other,chip_medicaid,other_public_insurance_chip,other_public_including_non-medicaid_chip,other_public_including_covid-19_uninsured_program,private";
    }
    SMC_Excluded_Plan_Categories(){
      return "Blue Cross Blue Shield,Other,chip_medicaid,other_public_insurance_chip,other_public_including_non-medicaid_chip,other_public_including_covid-19_uninsured_program,private,medicare_advantage,medicaid_cmos";
    }
    public forceLogout(){
      this.cache.resetCache();
      localStorage.clear();
      //In case Token Expire. All opened models should
      //be closed before route to login
      if(this.modalService.hasOpenModals()){
        this.modalService.dismissAll();
      }
      this.router.navigate(['/login']);
    }

    private auditLogModuleStatusSource = new BehaviorSubject<boolean>(false);
    auditLogModuleStatusObs = this.auditLogModuleStatusSource.asObservable();

     setAuditLogModuleStatus(val){
        this.auditLogModuleStatusSource.next(val);
     }


     //Extracting Description from CPT Code 
    extractDescFromCPTWithDescription(cptCodeWithDescription){
      let cptCodeArr = cptCodeWithDescription.split('-');
      if(cptCodeArr[1]){
        var str : string = cptCodeArr[1];
        str = str.trim();
        if(cptCodeArr && cptCodeArr.length>2){
          str = '';
          for(let i=1;i<cptCodeArr.length;i++){
            str = str + cptCodeArr[i].trim();
            if(i != cptCodeArr.length-1){
              str = str + '-';
            }
          }
        }
         return str? str : '';
      }else{
        return cptCodeArr[0];
      }
     }
    private isAdmissionDischargeSubject = new BehaviorSubject<boolean>(false);
    isAdmissionDischargeUpdate$ = this.isAdmissionDischargeSubject.asObservable();
    setAdmissionDischargeStatus(val){
      this.isAdmissionDischargeSubject.next(val);
    }
    checkCodeInLabCodes(codeToCheck) {
      const codesArray = [
          "87661", "80185", "84165", "82247", "87522", "83970", "86787", "84445",
          "88175", "86200", "86334", "82805", "87210", "82947", "86480", "87510",
          "87491", "84591", "84155", "86677", "83615", "86225", "87529", "83735",
          "87624", "87631", "86689", "86039", "84075", "80048", "84550", "86706",
          "87591", "82530", "86146", "87582", "86803", "84460", "86141", "84702",
          "87635", "87430", "86147", "86769", "86703", "86900", "82962", "82330",
          "82043", "86800", "84154", "88141", "81599", "86901", "82728", "80184",
          "87086", "86376", "81256", "87449", "86695", "83020", "82746", "87088",
          "80061", "80076", "86790", "86593", "86696", "82533", "84146", "87480",
          "83036", "86704", "85045", "80375", "82553", "82670", "85027", "84436",
          "84443", "86708", "86140", "84484", "82550", "80156", "86038", "83690",
          "83013", "85660", "85246", "88174", "84479", "80183", "85652", "87536",
          "85025", "85730", "85245", "86005", "84144", "80177", "83540", "81015",
          "83655", "83550", "85247", "86753", "82672", "84132", "84425", "82248",
          "87389", "82042", "85240", "88150", "82627", "86003", "84207", "82607",
          "80053", "85014", "83030", "86328", "82157", "86008", "84703", "87532",
          "84481", "83026", "80051", "82785", "86765", "82977", "80323", "87660",
          "84153", "87045", "82652", "83516", "86735", "83525", "80307", "85610",
          "82306", "87046", "84402", "82608", "86762", "86694", "87340", "85379",
          "84403", "84156", "83520", "87636", "82378", "83001", "82150", "84270",
          "84450", "87799", "80069", "86709", "86301", "84100", "87070", "83002",
          "86592", "80197", "82397", "84630", "80164", "87177", "82272", "80074",
          "84439", "80180", "84590", "84275", "84520", "87209", "86431", "82570",
          "84480", "82610", "82180", "82379", "82565", "88142", "82274"
      ];
      return codesArray.includes(codeToCheck);
  }
  calculateAgeByDobWithoutYear(dob, now=null) {
    const dateOfBirth = new Date(dob);
    const currentDate = now? new Date(now) : new Date();

    const birthMonthDay = new Date(currentDate.getFullYear(), dateOfBirth.getMonth(), dateOfBirth.getDate());
    let age = currentDate.getFullYear() - dateOfBirth.getFullYear();

    if (currentDate < birthMonthDay) {
        age--;
    }

    return age;
}
generateYearsArray() {
  let years = [];
  let startYear:number = 1900;
  const currentYear = new Date().getFullYear();
  for (let year = currentYear; year >= startYear; year--) {
    years.push({label:year,value:year});
  }
  return years;
}
  private organizationSettings = new BehaviorSubject<any>(null);
  organizationSettings$ = this.organizationSettings.asObservable();

  setOrganizationSettingsObs(val){
    this.organizationSettings.next(val);
  }
  getOrganizationBaseURL(){
    let orgConfigs = localStorage.getItem("organization_configs");
    let practiceCode =  localStorage.getItem('practice_code') || '';
    console.log('practiceCode',practiceCode);
    let BASE_URL = environment.BASE_URL;
    if(practiceCode){
      if(orgConfigs){
        orgConfigs = JSON.parse(orgConfigs);
      }
      if (orgConfigs && Array.isArray(orgConfigs)) {
          const matchedOrg = orgConfigs.find(org => org.short_code.toLowerCase() === practiceCode.toLowerCase());
          if (matchedOrg) {
            BASE_URL = matchedOrg.api_url + '/'; 
          }
      }
    }
    return BASE_URL;
  }
  getOrganizationConfigs(){
    let orgConfigs = localStorage.getItem("organization_configs");
    let practiceCode =  localStorage.getItem('practice_code') || '';
    console.log('practiceCode',practiceCode);
    let configs = null;
    if(orgConfigs){
      orgConfigs = JSON.parse(orgConfigs);
    }
    if (orgConfigs && Array.isArray(orgConfigs)) {
        const matchedOrg = orgConfigs.find(org => org.short_code.toLowerCase() === practiceCode.toLowerCase());
        if (matchedOrg) {
          configs = matchedOrg;
        }
    }
    return configs;
  }
  isPaginationCounterEnabled(){
    let current_practice_id = localStorage.getItem('current_practice_id');
    if(current_practice_id == '102' || current_practice_id == '117' || current_practice_id == '1820' || current_practice_id == '1232' || current_practice_id == '1904'){
      return true;
    }else{
      return false;
    }
  }
  getCurrentMonthEnd() {
    const lastDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
    console.log("Last Day of Month:", lastDayOfMonth);
  
    const parsedDate = this.parseIfDate(lastDayOfMonth.toISOString().split('T')[0]);
    console.log("Parsed Date:", parsedDate);
  
    return this.convertDate(parsedDate);
  }
}
