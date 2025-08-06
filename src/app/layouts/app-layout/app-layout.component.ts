import { Component, OnInit, OnDestroy, ViewChild, ElementRef, OnChanges, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { NgbTooltipConfig, NgbDropdownConfig, NgbModal } from '../../../../node_modules/@ng-bootstrap/ng-bootstrap';
import { Observable, of,interval, Subject, Subscription} from 'rxjs';
import { debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { CommonService } from '../../shared/services/common/common.service';
import { Patient } from '../../shared/models/Patient';
import { ShareDataService } from '../../shared/services/share-data/share-data.service';
import { Practice } from '../../shared/models/Practice';
import { PatientService, SettingService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { RequestCache } from 'src/app/shared/services/request-cache.service';
import { NgSelectComponent } from '@ng-select/ng-select';
import { environment } from 'src/environments/environment';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { OnlinePaymentService } from 'src/app/shared/components/online-payment/online-pay.service';
import { AcuantService } from 'src/app/shared/services/3rdParty/acuant-scanning.service';
import { BillingService } from 'src/app/Billing/billing.service';
import { ThemeService } from 'src/app/shared/services/theme.service';

@Component({
  selector: 'app-app-layout',
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.css',],
  providers: [NgbTooltipConfig , NgbDropdownConfig]
})
export class AppLayoutComponent implements OnInit, OnDestroy , OnChanges {
  @ViewChild("loaderWrapper") private loaderWrapper: ElementRef<any>;
  @ViewChild("pinCodeVerification") private pinCodeVerificationPopupRef: ElementRef<any>;
  @ViewChild('billingEnabledPracticePopup') billingEnabledPracticePopupRef : ElementRef<any>;
  @ViewChild('userHoldClaimStatusPopup') userHoldClaimStatusPopup : ElementRef<any>;
  @ViewChild('twoFAAuthPopup') twoFAAuthPopup : ElementRef<any>;

  constructor(
    private authService : AuthService, 
    public router : Router ,
    private tooltipConfig: NgbTooltipConfig , 
    private commonService : CommonService,
    private ShareData: ShareDataService , 
    private dpConfig : NgbDropdownConfig,
    private patientService : PatientService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private cache : RequestCache,
    private modalService : NgbModal,
    private onlinePaymentService : OnlinePaymentService,
    private acuantScanService : AcuantService,
    private billingService : BillingService,
    private renderer: Renderer2,
    private themeService: ThemeService
    ) {
      this.tooltipConfig.placement='right';
      this.tooltipConfig.container='body';
      this.navItemsCollapsed['setting'] = true;
      this.navItemsCollapsed['patient'] = true;
      this.dpConfig.autoClose = true;
    // this.navItemsCollapsed.push({setting : true});
    // this.navItemsCollapsed.push({patient : true});
  }
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  isAdmin = false;
  isPracticeAdmin = false;
  isShowProfileSetup = true;
  token=localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  imageBaseUrl = this.ShareData.getOrganizationBaseURL() + api_params.GET_ATTACHMENT_URL+'?token='+this.token+'&tz='+this.tzOffset;
  is_dental_active : boolean = false;
  permissions : any = {};
  is_institutional_active : boolean = false;
  isFinancialClassActive : boolean = false;
  isServicingProviderEnabled : boolean = false;
  isAuditLogEnabled : boolean = false;
  isEthizoBiller = false;
  isPatientRestrictedSubscription : Subscription;
  isPatientRestricted:any;
  ngOnInit() {
    let lastPinCodeWindowStatus = localStorage.getItem('is_pin_code_window_show');
    if(!lastPinCodeWindowStatus || lastPinCodeWindowStatus=='0'){
      this.setPinCodeInterval(environment.pinCodeWindowTimeOut);
      // this.subscribePinCodeWindow();
      this.subscribeResetStopWatchEvent();
    }else if(lastPinCodeWindowStatus=='1'){
      this.setPinCodeInterval(1000);
      this.subscribePinCodeWindow();
    }
    
    console.log(this.imageBaseUrl);

    this.isAdmin  = localStorage.getItem('is_admin')? JSON.parse(localStorage.getItem('is_admin')) : false;
    this.isEthizoBiller  = localStorage.getItem('ethizo_biller')? JSON.parse(localStorage.getItem('ethizo_biller')) : false;
    var title = localStorage.getItem('login_user_type_title') ? localStorage.getItem('login_user_type_title').toLowerCase() : '';
    // this.isShowProfileSetup = (title.indexOf('administrator')>=0) ? false : true;

    this.loadPatientSearch();
    this.loaderWrapper.nativeElement.hidden = true;
    this.activePatientSubscription = this.ShareData.activeNavItemsSubject.subscribe(data=>{
      // console.log('add patient ----- data', data);
      this.activePatients = data;
    });
    this.isPatientRestrictedSubscription = this.ShareData.CurrentEmergencyAccess$.subscribe(val=>{
      if (this.router.url.indexOf('/profile/') > -1){
        this.isPatientRestricted = val;
      }else{
        this.isPatientRestricted = false;
      }
    })
    this.sidebarSubscription = this.ShareData.currentSidebar.subscribe(res=>{
      this.toggle = res['toggleStatus'];
      this.sidebarToggleFlag = res['toggleStatus'];
      this.showNavItem = res['currNavigation'];
    });
    this.loaderSubjectSubscription = this.ShareData.loaderSubject.subscribe(data=>{
      if(data == 'show'){
        this.loaderWrapper.nativeElement.hidden = false;
      }else{
        this.loaderWrapper.nativeElement.hidden = true;
      }
    });
    this.locationSubscription = this.ShareData.currentLocationStatus.subscribe(status=>{
      if(status==true){
        this.loadLocationListing();
      }
    });
    this.username = localStorage.getItem('fname') +' '+ localStorage.getItem('lname') ;
    this.actorId = localStorage.getItem('user_id');
   // this.practiceId = localStorage.getItem('current_practice_id');
    this.currentPracticeId  = localStorage.getItem('current_practice_id');

    
    this.currentLocationId = localStorage.getItem('current_location_id');
    this.user_id = localStorage.getItem('user_id');
    //If Browser is Refreshed and any location is selcted in navbar
    //Then that must be remail selected not refreshed thats why below code commented
    // this.currentLocationId='';
    // localStorage.setItem('current_location_id',this.currentLocationId);
    /****************************************************************/
    this.loadingPracticeListing();
    this.subscribePracticeUpdate();
    this.getUserPermissions();
    if(this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE || this.IS_ETHIZO_PRACTICE){
      this.getUserBaseStyling();
    }else{
      this.renderer.removeClass(document.body, 'ui-client-theme');
    }
    this.getUserDetails();
    this.loadClaimNoPatientSearch();
    this.syncPracticeOnTabChange();
    this.getAdminBillingSetting().then((res)=>{
      if(res){
        let is_hold_claim_exist=localStorage.getItem('is_hold_claim_exist');
        if(!is_hold_claim_exist){
          this.getUserHoldClaims();
        }
      }
    })
    // if(environment.name == 'production' && this.currentPracticeId == '165'){
    //   this.renderer.addClass(document.body, 'client-theme');
    // }else{
    //   this.renderer.removeClass(document.body, 'client-theme');
    // }
  }
  syncPracticeOnTabChange(){
    document.addEventListener("visibilitychange", (event) => {
     if (document.visibilityState == "visible") {
        let localPracticeId = localStorage.getItem('current_practice_id');
        if (localPracticeId && this.currentPracticeId && (this.currentPracticeId !== localPracticeId)) {
          location.reload();
        }
    }
   });
  }
  subscribePracticeUpdate(){
    this.practiceUpdateSubscription = this.ShareData.refreshPractice$.subscribe(status=>{
      if(status.status==true){
        this.loadingPracticeListing(status.navigateTo);
      }
    });
  }
  ngOnDestroy(){
    
    if(this.activePatientSubscription){
      this.activePatientSubscription.unsubscribe();
    }
    this.sidebarSubscription.unsubscribe();
    if(this.loaderSubjectSubscription){
      this.loaderSubjectSubscription.unsubscribe();
    }
    if(this.locationSubscription){
      this.locationSubscription.unsubscribe();
    }
    if(this.practiceUpdateSubscription){
      this.practiceUpdateSubscription.unsubscribe();
    }
    if(this.isPatientRestrictedSubscription){
      this.isPatientRestrictedSubscription.unsubscribe();
    }
    this.unSubscribeResetStopWatchEvent();
    this.unsubscribePinCodeWindow();
  }
  ngOnChanges(changes){
  }
  /***********************************************
   Patient Search on NAVBAR
   ***********************************************/
  patients$: Observable<any[]>;
  patientLookup$ = new Subject<string>();
  patientLoading = false;
  openDropdown : boolean = false;
  private loadPatientSearch() {
        
    this.patients$ =  this.patientLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getPatientList(term)
      )
     ) 
  }
  onBlurPatient(selectRef : NgSelectComponent){

    this.openDropdown = false;
    this.patientLookup$.next(null);
    // this.key = '';
    selectRef.filterValue = null;
  }
  getPatientList(key){
    // console.log('key:',key);
    if(key){
      if(key.length>=3){
        // console.log('Key:',key);
        this.patientLoading = true

        var paramObj = {
          params:{
          keyword : key,
          filter: 'ccm_practice_patient',

        }}
        var result = this.patientService.getpatientListing(paramObj);
        return result.pipe(map(res=>{
          this.patientLoading = false;
          var data = res['response']['data'];
          if(data){
            if(data.length>0){
              this.openDropdown = true;
            }
          }
          return res['response']['data']
        }))
      }else{
        return of([]);
      }
    }else{
      return of([]);
    }
  }
  onSelectPatient(selectRef : NgSelectComponent,patient){
    this.patientLookup$.next('');
    if(patient && patient.pid){
      this.ShareData.setLocalData('patient-load-from','patient-search-Lookup');
      this.router.navigate(['patient',patient.pid,'profile']);
      selectRef.clearModel();
      this.openDropdown = false;


    }
  }

/*************************************************** */






  username : String;
  sidebarToggleFlag :boolean = false;
  toggle : boolean = false;
  public settingCollapsed = true;
  public patientCollapsed = true;
  public onHoverSidebar = false;
  // public searchKey:String = null;
  navItemsCollapsed = new Array();
  showNavItem = "";
  actorId;
  //practiceId;
  patientList : Array<Patient> = [];
  activePatients : any;
  currentPatient:String = '';
  showActivePatients:boolean = false;
  sidebarSubscription;
  locationSubscription;
  // patientsSearchLoader: boolean = false;
  private activePatientSubscription:any;
  private loaderSubjectSubscription:any;
  loader:any;
  practiceList : Array<Practice> = [];
  locationList : Array<Location> = [];
  currentLocationId;
  currentPracticeId;
  user_id;
  practiceUpdateSubscription : Subscription = null;
  resName = "list";
  page = '1';
  start = '0';
  limit = '1000';
  logout(){
    this.cache.resetCache();
    localStorage.clear();
    this.ShareData.resetActiveItems();
    this.unSubscribeResetStopWatchEvent();
    this.authService.logoutUser().subscribe(res=>{
      this.router.navigate(['/login']);
    });

  }

  setNavItem(){
    var url = this.router.url;
    // var url = this.router.url.split('/');
    if(url.indexOf('setting')>-1 && url.indexOf('profile')>-1){
      this.showNavItem = 'setting_profile';
    }else if(url.indexOf('setting')>-1 && url.indexOf('code-setup/procedures')>-1){
      this.showNavItem = 'setting_code_setup_procedures';
    }else if(url.indexOf('setting')>-1 && url.indexOf('code-setup')>-1){
      this.showNavItem = 'setting_code_setup';
    }else if(url.indexOf('setting')>-1 && url.indexOf('payment-setup/fee-schedules')>-1){
      this.showNavItem = 'setting_payment_setup_fee';
    }else if(url.indexOf('setting')>-1 && url.indexOf('payment-setup')>-1){
      this.showNavItem = 'setting_payment_setup';
    }else if(url.indexOf('setting')>-1 && url.indexOf('application-setup/practice-invoices')>-1){		
      this.showNavItem = 'setting_application_setup_practice_invoices';
    }else if(url.indexOf('setting')>-1 && url.indexOf('application-setup')>-1){
      this.showNavItem = 'setting_application_setup';
    }else if(url.indexOf('setting')>-1 && url.indexOf('insurance-setup')>-1){
      this.showNavItem = 'setting_insurance_setup';
    }else if(url.indexOf('setting')>-1 && url.indexOf('file-maintainance')>-1){
      this.showNavItem = 'setting_file_maintainance';
    }else if(url.indexOf('patient')>-1  && url.indexOf('summary')>-1 ){
      this.showNavItem = 'patient';
    }else if(url.indexOf('patient')>-1  && url.indexOf('profile')>-1 ){
      this.showNavItem = 'patient_profile';
    }else if(url.indexOf('setting')>-1 && url.indexOf('ub-04-setup')>-1){
      this.showNavItem = 'setting_ub_04_setup';
    }else if(url.indexOf('patient')>-1  && url.indexOf('billing')>-1 ){
      this.showNavItem = 'patient_billing';
    }else if(url.indexOf('patient')>-1  && url.indexOf('clinical')>-1 ){
      this.showNavItem = 'patient_clinical';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('charges')>-1 ){
      this.showNavItem = 'billing_charges';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('esuperbills')>-1 ){
      this.showNavItem = 'billing_esuperbills';
    }
    else if(url.indexOf('/billing/')>-1  && (url.indexOf('electronic-claims')>-1)){		
      this.showNavItem = 'billing_electronic_claims';
          
    }
    else if(url.indexOf('/billing/')>-1  && (url.indexOf('paper-claims')>-1)){		
      this.showNavItem = 'billing_paper_claims';
          
    }
    else if(url.indexOf('/billing/')>-1  && (url.indexOf('era')>-1)){		
      this.showNavItem = 'billing_era';
    }
    else if(url.indexOf('/billing/')>-1  && (url.indexOf('denied-claims')>-1)){		
      this.showNavItem = 'billing_denied_claims';
    }
   else if(url.indexOf('/billing/')>-1  && ((url.indexOf('electronic-claims')>-1) 
         || (url.indexOf('claim-submission-log')>-1) 
         || (url.indexOf('rejected-claims')>-1)
         || (url.indexOf('accepted-claims')>-1)
         || (url.indexOf('hold-claims')>-1)
         || (url.indexOf('overpayment-claims')>-1)
         || (url.indexOf('rebill-required-claims')>-1)
         || (url.indexOf('missing-responses-claims')>-1) 
         || (url.indexOf('payment-overdue-claims')>-1) 
    )){		
      this.showNavItem = 'billing_electronic_claims';		
    }
    else if(url.indexOf('/billing/')>-1  && ((url.indexOf('paper-claims')>-1) 
         || (url.indexOf('paper-submission-log')>-1)
    )){		
      this.showNavItem = 'billing_paper_claims';		
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('paper-submission-log')>-1 ){
      this.showNavItem = 'billing_paper-submission-log';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('uncharged-appointments')>-1 ){
      this.showNavItem = 'billing_uncharged-appointments';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('patient-payments')>-1 ){
      this.showNavItem = 'billing_patient-payments';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('payment-batch')>-1 ){
      this.showNavItem = 'billing_payment-batches';
    }else if(url.indexOf('batch')>-1  && url.indexOf('referrals')>-1 ){
      this.showNavItem = 'batch_referrals';
    }else if(url.indexOf('batch')>-1  && url.indexOf('advance-payments')>-1 ){
      this.showNavItem = 'batch_advance-payments';
    }else if(url.indexOf('batch')>-1  && url.indexOf('era-log')>-1 ){
      this.showNavItem = 'batch_era-log';
    }else if(url.indexOf('batch')>-1  && url.indexOf('clearing-house-report')>-1 ){
      this.showNavItem = 'batch_clearing-house-report';
    }else if(url.indexOf('batch')>-1  && url.indexOf('online-payment-logs')>-1 ){
      this.showNavItem = 'batch_online-payment-logs';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('claim-submission-log')>-1 ){
      this.showNavItem = 'billing_claim-submission-log';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('bulk-write-offs')>-1 ){
      this.showNavItem = 'billing_bulk-write-offs';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('rejected-claims')>-1 ){
      this.showNavItem = 'billing_rejected-claims';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('accepted-claims')>-1 ){
      this.showNavItem = 'billing_accepted-claims';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('rebill-required-claims')>-1 ){
      this.showNavItem = 'billing_rebill-required-claims';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('missing-responses-claims')>-1 ){
      this.showNavItem = 'billing_missing-responses-claims';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('payment-overdue-claims')>-1 ){
      this.showNavItem = 'billing_payment-overdue-claims';
    }else if(url.indexOf('/billing/')>-1  && url.indexOf('patient-statements')>-1 ){
      this.showNavItem = 'billing_patient_statements';
    }else if(url.indexOf('/report/')>-1  && url.indexOf('billing-reports')>-1 ){
      this.showNavItem = 'bill_reports';
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('patient-reports')>-1 ){
      this.showNavItem = 'report_patient_reports';
    }
    else if(url.indexOf('/report/')>-1  && ((url.indexOf('patient-reports')>-1) 
      || (url.indexOf('patient-aging-report')>-1) 
      || (url.indexOf('patient-payments-report')>-1)
      || (url.indexOf('copay-report')>-1)
      || (url.indexOf('demographics-report')>-1) 
    )){		
      this.showNavItem = 'report_patient_reports';		
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('ar-reports')>-1 ){
      this.showNavItem = 'report_ar_reports';
    }
    else if(url.indexOf('/report/')>-1  && ((url.indexOf('ar-reports')>-1) 
      || (url.indexOf('plan-aging-report')>-1) 
      || (url.indexOf('ar-analysis-report')>-1)
      || (url.indexOf('cpt-analysis-report')>-1) 
      || (url.indexOf('claim-level-aging')>-1) 
      || (url.indexOf('procedure-level-aging')>-1) 
    )){		
      this.showNavItem = 'report_ar_reports';		
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('charges-reports')>-1 ){
      this.showNavItem = 'report_charges_reports';
    }
    else if(url.indexOf('/report/')>-1  && ((url.indexOf('charges-reports')>-1) 
      || (url.indexOf('daily-charges-report')>-1) 
      || (url.indexOf('charges-verification-report')>-1)
    )){		
      this.showNavItem = 'report_charges_reports';		
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('insurance-reports')>-1 ){
      this.showNavItem = 'report_insurance_reports';
    }
    else if(url.indexOf('/report/')>-1  && ((url.indexOf('insurance-reports')>-1) 
      || (url.indexOf('insurance-payments-report')>-1) 
      || (url.indexOf('revenue-by-provider')>-1)
      || (url.indexOf('check-summary-report')>-1)
      || (url.indexOf('total-adjustment-report')>-1)
    )){		
      this.showNavItem = 'report_insurance_reports';		
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('financial-class-reports')>-1 ){
      this.showNavItem = 'report_financial_class_reports';
    }
    else if(url.indexOf('/billing/')>-1  && (url.indexOf('fee-schedules')>-1)){		
      this.showNavItem = 'billing_fee_schedule';
    }
    else if(url.indexOf('/billing/')>-1  && url.indexOf('encounters')>-1 ){
      this.showNavItem = 'billing_encounters';
    }
    else if(url.indexOf('/report/')>-1  && url.indexOf('claim-submission-reports')>-1 ){
      this.showNavItem = 'report_claim_submission_reports';
    }
    else if(url.indexOf('batch')>-1  && url.indexOf('patients-insurance-coverage')>-1 ){
      this.showNavItem = 'batch_patients_insurance_coverage';
    }
  }
  //Open Sidebar with button click  
  siderbarToggle(){
    this.sidebarToggleFlag = !this.sidebarToggleFlag;
    this.toggle = !this.toggle;
    this.ShareData.setSidebarVal({ toggleStatus : this.toggle , currNavigation: this.showNavItem });
    if(!this.toggle){
      this.showNavItem="";
    }else{
      this.setNavItem();
    }
    this.ShareData.setSidebarStatus(this.toggle);
  }
  displayPatient(){
    // Display Patient listing if no patient is loaded
    if(this.activePatients.currentPatientId && this.activePatients.currentPatientId!=""){
      this.treeCollapsed('patient')
    }else{
      this.treeCollapsed('');
      this.router.navigate(['/patients/list']);
    }
  }

  opensidebar(){
    //this.patientCollapsed = true;
    if(!this.toggle){
      this.sidebarToggleFlag=true;
      this.onHoverSidebar=true; 
      this.setNavItem();

    }
    
  }
  closesidebar(){
    //this.patientCollapsed = true;
    if(this.toggle){
      this.sidebarToggleFlag=true; 
    }else{
      this.sidebarToggleFlag=false; 
      this.showNavItem = "";
    }
    this.onHoverSidebar=false; 
  }
  treeCollapsed(itemName, event?,parent=''){
    if(event){
      event.stopPropagation();
    }
    //Close Event of tree structure
    if( this.showNavItem!="" && this.showNavItem==itemName ){
      if(itemName.split('_').length>1){
        //This is for 3rd level tree structure incase
        //if 3rd level is closed then 2nd level should remail open
        if(parent!=''){
          this.showNavItem = parent;

        }else{
          this.showNavItem = itemName.split('_')[0];
        }
      }else{
        this.showNavItem="";
      } 
    }else{
      //For 2nd level of Tree 
      // 2nd level can be used from the same parent or two different parents
      // console.log('showNavItem Length:',this.showNavItem.split('_').length);
      // console.log('itemName Length:',itemName.split('_').length);
      if(this.showNavItem.split('_').length>1 && itemName.split('_').length==1){

        //Parent collapse it's 2nd level. Close the whole tree
        if(this.showNavItem.split('_')[0]==itemName){
          this.showNavItem = "";
        }else{
          this.showNavItem=itemName;
        }
      }else{
        this.showNavItem=itemName;
      } 
    }
    if(this.toggle){
      //console.log('before toggle');
      this.ShareData.setSidebarVal({ toggleStatus : this.toggle , currNavigation: this.showNavItem });
      //console.log('Tree:',this.toggle ,this.showNavItem);
    }
  }
  
  dashboardTreeHandler(){
    //console.log('Dashboard handler');
    this.treeCollapsed('dashboard');
    this.router.navigate(['/dashboard']);
  }

  practiceLoader = false;
  loadingPracticeListing(navigateTo = ''){
    this.is_dental_active = false;
    this.is_institutional_active = false;
    this.isFinancialClassActive = false;
    this.isServicingProviderEnabled = false;
    this.practiceLoader = true;
    let paramObj = {params : {}};
    if(!this.isAdmin){
      paramObj.params = {
        'page' :this.page,
        'start' : this.start,
        'limit' : this.limit,
        'user_id' :localStorage.getItem('user_id'),
        'response' : this.resName,
        'is_billing' : true,
     }
    }else{
      paramObj.params = {
        'is_billing' : true,
     }
    }
    this.ShareData.showHideLoader('show');
    this.commonService.getPracticeListing(paramObj).subscribe(res=>{
      if(res['response']['code']==0){
        this.ShareData.showHideLoader('hide');

        let practiceArr = res['response']['data']['practices'];
        let isBilledPractices = [];
        if(practiceArr && practiceArr.length>0){
          isBilledPractices = practiceArr.filter(function(practice){
            return (practice.is_billing == true && practice['is_billing_disable'] == false);
          });
        }
        console.log('Billed Practices:',isBilledPractices);
        this.practiceList = isBilledPractices;
        let current_practice = localStorage.getItem('current_practice_id');
        if(current_practice=='' || !current_practice){
          if(this.practiceList.length>0){
            this.currentPracticeId = this.practiceList[0].id;
            localStorage.setItem('current_practice_id',this.currentPracticeId);
            localStorage.setItem('default_practice_id',this.currentPracticeId);
            this.ShareData.changePracticeFilterStatus(true);

            this.ShareData.setScanInsuranceCardStatus(this.practiceList[0].is_scan_insurance_card_enabled);
            if(this.practiceList[0].is_scan_insurance_card_enabled == true) {
              this.loadAcuantSDK();
            }
            // if(environment.name == 'production' && this.currentPracticeId == '165'){
            //   this.renderer.addClass(document.body, 'client-theme');
            // }else{
            //   this.renderer.removeClass(document.body, 'client-theme');
            // }
          }
        }
        this.ShareData.showHideLoader('show');

        let currPracticeExist = false;
        this.practiceList.forEach(practice=>{
          this.locationList[practice.id] = practice.locations;

          // For current Practice update is_dental status w.r.t that practice
          // and emit for whole application
          if(this.currentPracticeId==practice.id){
            currPracticeExist = true;
            this.ShareData.setDentalModuleStatus(practice['is_dental']);
            this.is_dental_active = practice['is_dental'];
            this.ShareData.setScanInsuranceCardStatus(practice['is_scan_insurance_card_enabled']);
            this.ShareData.setInstitutionalModuleStatus(practice['is_institutional']);
            this.is_institutional_active = practice['is_institutional'];
            this.isFinancialClassActive = practice['is_financial_class'];
            this.isServicingProviderEnabled = practice['is_servicing_provider'];
            this.ShareData.setFinancialClassModuleStatus(this.isFinancialClassActive);
            this.ShareData.setServicingProviderEnabledStatus(this.isServicingProviderEnabled);
            this.isAuditLogEnabled = practice['is_audit_log_enabled'];
            this.ShareData.setAuditLogModuleStatus(this.isAuditLogEnabled);
            if(practice['is_scan_insurance_card_enabled'] == true) {
              this.loadAcuantSDK();
            }

            localStorage.setItem('current_practice_name',practice.name);
            if(navigateTo){
              this.router.navigate([navigateTo]);
            }
            this.ShareData.setCurrentPractice(practice);
          }
        });
        this.ShareData.showHideLoader('hide');
        if(!currPracticeExist){
          if(this.practiceList.length>0){
            this.currentPracticeId = this.practiceList[0].id;
            localStorage.setItem('current_practice_id',this.currentPracticeId);
            localStorage.setItem('default_practice_id',this.currentPracticeId);
            this.ShareData.changePracticeFilterStatus(true);

            this.ShareData.setScanInsuranceCardStatus(this.practiceList[0].is_scan_insurance_card_enabled);
            if(this.practiceList[0].is_scan_insurance_card_enabled == true) {
              this.loadAcuantSDK();
            }
            // if(environment.name == 'production' && this.currentPracticeId == '165'){
            //   this.renderer.addClass(document.body, 'client-theme');
            // }else{
            //   this.renderer.removeClass(document.body, 'client-theme');
            // }
            localStorage.setItem('current_practice_name',this.practiceList[0].name);
            this.getPaymentGatewayConfiguration();

            if(navigateTo){
              this.router.navigate([navigateTo]);
            }
          }else{
            // this.toasterService.error('Billing is not enabled for any practice. Please contact system administrator.');
            this.modalService.open(this.billingEnabledPracticePopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
              if(res=='ok'){
                this.logout();
                return;
              }
            });
            
          }
        }else{
          this.getPaymentGatewayConfiguration();
        }
        this.getPracticeConfiguration();

      }else if(res['response']['code']==-1){
        this.toasterService.error(res['response']['msg']);
      }
      this.practiceLoader = false;
    },err=>{
      this.ShareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      this.practiceLoader = false;
      console.log('PracListingErr:',err);

    });

  }

  loadLocationListing(){
    var params= {params : {response : 'list'}};
    this.settingService.getLocationListing(params).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        var practiceID = localStorage.getItem('current_practice_id');
        this.locationList[practiceID] = response.data;
        //Pre Selection of Ist Location
        this.setLocation();

      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  addNewPatient(){
    var obj = {'redirect-url' : this.router.url};
    this.ShareData.setLocalData('add-patient',obj);
    this.router.navigate(['user/add-patient'], { queryParams: { mode: 'add' } });
  }
  changePractice(practiceID){
    //console.log('change Practice:',practiceID);
    this.currentLocationId = '';
    localStorage.removeItem('user-dashboard-cache');
    localStorage.setItem('current_location_id','');
    localStorage.setItem('current_location_name','');
    localStorage.setItem('discardAllReusedRoutes','1');
    let practiceIdx = this.practiceList.findIndex(p=>p.id == this.currentPracticeId);
    if(practiceIdx>-1){
      localStorage.setItem('current_practice_name',this.practiceList[practiceIdx].name);
    }else{
      localStorage.setItem('current_practice_name','');
    }
    if(this.router.url=='/user'){
      localStorage.setItem('current_practice_id',this.currentPracticeId);
      this.clearCache();
      this.ShareData.changePracticeFilterStatus(false);
    }else{
     // console.log('change Practice:',practiceID);
      localStorage.setItem('current_practice_id',this.currentPracticeId);
      this.clearCache();
      this.ShareData.changePracticeFilterStatus(false);
      this.router.navigate(['/user'],{queryParams:{refresh : 0}});
    }

    //On Change Practice update is_dental status w.r.t that practice
    // and emit for whole application
    for(let i=0;i<this.practiceList.length;i++){
      if(this.practiceList[i]['id']==this.currentPracticeId){
        this.ShareData.setDentalModuleStatus(this.practiceList[i]['is_dental']);
        this.is_dental_active = this.practiceList[i]['is_dental'];
        this.ShareData.setScanInsuranceCardStatus(this.practiceList[i]['is_scan_insurance_card_enabled']);
        this.ShareData.setInstitutionalModuleStatus(this.practiceList[i]['is_institutional']);
        this.is_institutional_active = this.practiceList[i]['is_institutional'];
        this.isFinancialClassActive = this.practiceList[i]['is_financial_class'];
        this.isServicingProviderEnabled = this.practiceList[i]['is_servicing_provider'];
        this.ShareData.setFinancialClassModuleStatus(this.isFinancialClassActive);
        this.ShareData.setServicingProviderEnabledStatus(this.isServicingProviderEnabled);
        this.isAuditLogEnabled = this.practiceList[i]['is_audit_log_enabled'];
        this.ShareData.setAuditLogModuleStatus(this.isAuditLogEnabled);
        this.ShareData.setCurrentPractice(this.practiceList[i]);
        
        if(this.practiceList[i]['is_scan_insurance_card_enabled'] == true) {
          this.loadAcuantSDK();
        }
        // if(environment.name == 'production' && this.currentPracticeId == '165'){
        //   this.renderer.addClass(document.body, 'client-theme');
        // }else{
        //   this.renderer.removeClass(document.body, 'client-theme');
        // }

        if(this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE || this.IS_ETHIZO_PRACTICE){
            this.getUserBaseStyling();
        }else{
          this.renderer.removeClass(document.body, 'ui-client-theme');
        }
        break;
      }
    }

    this.getPaymentGatewayConfiguration();
    this.setPermissionSettingsOnPracticeChange();
    this.getPracticeConfiguration();
    this.getAdminBillingSetting().then(()=>{
      let is_hold_claim_exist=localStorage.getItem('is_hold_claim_exist');
      if(!is_hold_claim_exist){
        this.getUserHoldClaims();
      }
    })
  }
  changeLocation(locationID){
    let locationFound : boolean = false;
    localStorage.removeItem('user-dashboard-cache');
    if(this.currentLocationId && this.currentLocationId!=''){
      for(let i=0;i<this.locationList[this.currentPracticeId]['length'];i++){
        if(this.currentLocationId==this.locationList[this.currentPracticeId][i]['id']){
          localStorage.setItem('current_location_name',this.locationList[this.currentPracticeId][i]['name']);
          locationFound = true;
          break;
        }
      }
    }
    //current_location_name is required/used for patient-listing search
    if(!locationFound){
      localStorage.setItem('current_location_name','');
    }
    
    localStorage.setItem('current_location_id',this.currentLocationId);
    if(this.router.url=='/user'){
      this.ShareData.changePracticeFilterStatus(false);
    }else{
      this.ShareData.changePracticeFilterStatus(false);
      this.router.navigate(['/user']);
    }
    this.getPaymentGatewayConfiguration();
  }
  isPaymentGatewayConfigured : boolean = false;
  getPaymentGatewayConfiguration(){
    let paramObj = {
        practice_id : this.currentPracticeId,
        location_id : this.currentLocationId?this.currentLocationId : '0'
    }
    this.isPaymentGatewayConfigured = false;
    this.onlinePaymentService.getPaymentGatewayConfigurations(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        this.ShareData.setPaymentGatewayConfiguration(response.data);
        if(response.data && response.data['omni_web_token']){
          this.isPaymentGatewayConfigured = true;
        }
      }else if(response.code==-1){
        this.toasterService.error(response['msg']);
        this.ShareData.setPaymentGatewayConfiguration(null);
      }
    },err=>{
      this.toasterService.error(err['message']);
      this.ShareData.setPaymentGatewayConfiguration(null);
    })

  }
  setLocation(){
    
    let curr_location = localStorage.getItem('current_location_id');
    if(curr_location && curr_location!=''){
      if(this.locationList[this.currentPracticeId]){
        let locationExist : boolean = false;
        for(let i=0;i<this.locationList[this.currentPracticeId]['length'];i++){
          if(curr_location==this.locationList[this.currentPracticeId][i].id){
            locationExist = true;
            break;
          }
        }
        if(!locationExist){
          this.currentLocationId = ''
          localStorage.setItem('current_location_id',this.currentLocationId);
          localStorage.setItem('current_location_name','');
        }

      }else{
        this.currentLocationId = ''
        localStorage.setItem('current_location_id',this.currentLocationId);
        localStorage.setItem('current_location_name','');
      }
    }

    // if(this.locationList[this.currentPracticeId]){
    //   if(this.locationList[this.currentPracticeId][0]){
    //     this.currentLocationId = this.locationList[this.currentPracticeId][0].id
    //     localStorage.setItem('current_location_id',this.currentLocationId);

    //   }
    // }
  }
  clearCache(){
    this.ShareData.resetActiveItems();
    localStorage.removeItem('discardRoutes');
    localStorage.removeItem('pid');
    localStorage.removeItem('cacheStorage');
    this.cache.resetCache();
  }


  /***************************************************************
   ********************* PIN CODE WINDOW ************************
   **************************************************************/
  pinCodeResetStopWatchStatusSubscription : Subscription= null;
  subscribeResetStopWatchEvent(){
    this.pinCodeResetStopWatchStatusSubscription = this.ShareData.pinCodeResetStopWatchStatus.subscribe(reset=>{
      if(reset){
        this.resetPinCodeSubscription();
      }
    });
  }
  unSubscribeResetStopWatchEvent(){
    if(this.pinCodeResetStopWatchStatusSubscription){
      this.pinCodeResetStopWatchStatusSubscription.unsubscribe();
    }
  } 
  pin_code_window_interval_time;
  pinCodeSubscription;
  pinCodeWinRef;
  setPinCodeInterval(timeout){
    this.pin_code_window_interval_time = interval(timeout);
  }

  subscribePinCodeWindow(){
    this.pinCodeSubscription = this.pin_code_window_interval_time.subscribe(time=>{
      let token = localStorage.getItem('access_token');
      if(token && token!=''){
        this.openPinCodePopup();
        this.unsubscribePinCodeWindow();
        this.unSubscribeResetStopWatchEvent();
      }
    });
  }
  openPinCodePopup(){
    //If token is valid then open the pincode window
    //otherwise logout.
    this.authService.verifyAccessToken().subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        localStorage.setItem('is_pin_code_window_show','1');
        this.pinCodeWinRef = this.modalService.open(this.pinCodeVerificationPopupRef,{size:'lg', windowClass:'pinCodeVerification', backdropClass:'code-verification-backdrop'});
      }else if(response.code==-2){
        this.logout();
      }
    });
    
  }
  resetPinCodeSubscription(){
    this.unsubscribePinCodeWindow();
    this.subscribePinCodeWindow();
  }
  unsubscribePinCodeWindow(){
    if(this.pinCodeSubscription){
      this.pinCodeSubscription.unsubscribe();
    }
  }
  pinCodeSubmittedStatus(status){
    if(status=='login'){
      this.pinCodeWinRef.close();
      localStorage.setItem('is_pin_code_window_show','0');
      this.setPinCodeInterval(environment.pinCodeWindowTimeOut);
      this.subscribeResetStopWatchEvent();
      this.resetPinCodeSubscription();
    }else if(status=='logout'){
      this.pinCodeWinRef.close();
      localStorage.setItem('is_pin_code_window_show','0');
      this.unSubscribeResetStopWatchEvent();
      this.unsubscribePinCodeWindow();
    }
  }
  is_billing_settings_enabled = 0;
  getUserPermissions() {
    this.permissions = this.ShareData.getCurrentPermissions();
    if(!this.permissions){
      var paramObj = {
        params:{
          is_ipms : 1,
        }
      }
      this.ShareData.showHideLoader('show');
      this.commonService.getUserPermissions(paramObj).subscribe(res=>{
        this.ShareData.showHideLoader('hide');
        if(res['response']['code']==0){
          this.permissions = res['response']['data'];
          this.ShareData.setUserPermissions(this.permissions);
          if(this.permissions && this.permissions['settings'] && this.permissions['settings']['billing_settings']){
            this.is_billing_settings_enabled = this.permissions['settings']['billing_settings']['view']? this.permissions['settings']['billing_settings']['view'] : 0;
          }
          if(environment.name == 'qa' || environment.name == 'local'){
            this.is_billing_settings_enabled = 1;
          }
        }
      },err=>{
        this.ShareData.showHideLoader('hide');
        this.toasterService.error(err.message);
        console.log('UserPermissionsErr:',err);
      });

    }
  }
  loadAcuantSDK() {
    const sdk = document.createElement("script");
    sdk.src = environment.APP_URL + "AcuantJavascriptWebSdk.min.js";
    sdk.async = true;
    document.body.appendChild(sdk);
    
    window['onAcuantSdkLoaded'] = function(){
      console.log('onAcuantSdkLoaded');
       this.initAcuant();
    }.bind(this);
  }

  initAcuant() {
    console.log('Inside init function');
    window["AcuantJavascriptWebSdk"].initialize(this.acuantScanService.getBase64AuthToken(), this.acuantScanService.AcuantConfigs.acuant_id_endpoint, {
      onSuccess: function () {
        console.log("intialize succeded");
      },
      onFail: function () {
        console.log("intialize failed");
      }
    });
 }

 get IsNewReportsAvailable(){
   var allow_to_practices = ['260', '342','67','320','120','319'];
   return allow_to_practices.indexOf(this.currentPracticeId)>=0;
 }

 get IsOkmad(){
  return this.currentPracticeId !='320' ? true : (this.currentPracticeId == '320' ? this.user_id == '4232' : false);
  //Sohrab user id = 4232
 }

 openEHR(){
  let organization = localStorage.getItem('practice_code');
  // let user_id = localStorage.getItem("user_id");
  // let loggedInUser = localStorage.getItem("logged_user_data")? JSON.parse(localStorage.getItem("logged_user_data")) : null;
  // let uuid = (loggedInUser && loggedInUser['uuid'])? loggedInUser['uuid'] : '';
  let url = `${environment.EHR_BASE_URL}index.php#/?token=${this.token}&practice_id=${this.currentPracticeId}&organization=${organization}`;
  window.open(url,'_blank');
 }
 setPermissionSettingsOnPracticeChange() {
  this.is_billing_settings_enabled = 0;
  this.ShareData.setUserPermissions(null);
  this.getUserPermissions();
}

  /******************************************************************/
  getUserDetails(){
    let paramObj = {
      params : {
        user_id : this.user_id
      }
    }
    if(this.user_id){
      this.ShareData.showHideLoader('show');
      this.isAdmin = false;
      this.isPracticeAdmin = false;
      this.isEthizoBiller = false;
      this.settingService.getUserPracticeDetails(paramObj).subscribe(res=>{
        let response = res['response'];
        this.ShareData.showHideLoader('hide');
        if(response.code == 0){
          this.isAdmin = response.data['is_admin']?response.data['is_admin'] : false;
          this.isPracticeAdmin = response.data['is_practice_admin']?response.data['is_practice_admin'] : false;
          this.isEthizoBiller = response.data['ethizo_biller']?response.data['ethizo_biller'] : false;
          if(response['data'] && !response['data']['two_factor_auth_enabled'] && environment.name == 'production'){
            this.open2FAPopup(this.twoFAAuthPopup);
          } 
        }else{
          this.toasterService.error(response.msg);
        }
        this.ShareData.setIsAdminStatus(this.isAdmin);
        this.ShareData.setIsPracticeAdminStatus(this.isPracticeAdmin);
      },err=>{
        this.toasterService.error(err.error.message);
        this.ShareData.showHideLoader('hide');
      });
    }
  }
  /***********************************************
   Patient Search with Claim No on NAVBAR
   ***********************************************/
   claimNoPatients$: Observable<any[]>;
   claimNoPatientLookup$ = new Subject<string>();
   claimNoPatientLoading = false;
   claimNoOpenDropdown : boolean = false;
   private loadClaimNoPatientSearch() {
         
     this.claimNoPatients$ =  this.claimNoPatientLookup$.pipe(
       debounceTime(200),
       distinctUntilChanged(),
       switchMap(
         term=>
         this.getClaimNoPatientList(term)
       )
      ) 
   }
   onClaimNoBlurPatient(selectRef : NgSelectComponent){
 
     this.claimNoOpenDropdown = false;
     this.claimNoPatientLookup$.next(null);
     selectRef.filterValue = null;
   }
   getClaimNoPatientList(key){
     if(key){
       if(key.length>=3){
         this.claimNoPatientLoading = true
         var paramObj = {
           params:{
           keyword : key,
           filter: 'ccm_practice_patient',
         }}
         var result = this.patientService.getPatientLWithClaimNoSearch(paramObj);
         return result.pipe(map(res=>{
           this.claimNoPatientLoading = false;
           var data = res['response']['data'];
           if(data){
             if(data.length>0){
               this.claimNoOpenDropdown = true;
             }
           }
           return res['response']['data']
         }))
       }else{
         return of([]);
       }
     }else{
       return of([]);
     }
   }
   onClaimNoSelectPatient(selectRef : NgSelectComponent,patient){
    this.claimNoPatientLookup$.next('');
    if(patient && patient.pid && patient.billing_charge_id){
      this.ShareData.setLocalData('patient-load-from','patient-search-Lookup');
      if(patient.appointment_type_id == '2')
        this.router.navigate(['/patient/'+ patient.pid +'/billing/edit-charge'], { queryParams: { id: patient.billing_charge_id, isDental: true } });
      else if(patient.appointment_type_id == '4')
         this.router.navigate(['/patient/'+ patient.pid +'/billing/edit-institutional-charge'], { queryParams: { id: patient.billing_charge_id } });
      else
        this.router.navigate(['/patient/'+ patient.pid +'/billing/edit-charge'], { queryParams: { id: patient.billing_charge_id } });
        selectRef.clearModel();
        this.claimNoOpenDropdown = false;
    }
  }
 /*************************************************** */
 getPracticeConfiguration(){
  var params= {params : {}};
  this.commonService.getPracticeConfiguration(params).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      let is_pcc = response.data && response.data.PCC ? response.data.PCC : false;
      localStorage.setItem('is_pcc',is_pcc);
    }else if(response.code==-1){
      this.toasterService.error(response.msg);
    }else if(response.code==1){
      this.toasterService.info(response.msg);
    }
  },err=>{
    this.toasterService.error(err.message);
  });
}
userHoldClaims:boolean=false;
getUserHoldClaims(){
  let selfObj = this;
  var paramObj = {params : {}}
  this.billingService.getUserHoldClaimsData(paramObj).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      selfObj.userHoldClaims = response.data && response.data.is_assigned_claims==true?response.data.is_assigned_claims:false;
    }
    if(selfObj.userHoldClaims ){
      selfObj.modalService.open(selfObj.userHoldClaimStatusPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false})
    }
    localStorage.setItem('is_hold_claim_exist','true');
  },err=>{
    this.toasterService.error(err.message);
  });
}
/*************************************************** */
getAdminBillingSetting(){
  var params= {params : {}};
  return new Promise((resolve, reject) => {
    this.settingService.getBillingSettings(params).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){    
        if(response.data){
          this.ShareData.setAdminBillingSettingConfiguration(response.data);
          resolve(true);
        }else{
          this.ShareData.setAdminBillingSettingConfiguration(null);
          resolve(false);
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
        this.ShareData.setAdminBillingSettingConfiguration(null);
        resolve(response.msg);
      }else if(response.code==1){
        this.toasterService.info(response.msg);
        this.ShareData.setAdminBillingSettingConfiguration(null);
        resolve(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.ShareData.setAdminBillingSettingConfiguration(null);
      resolve(err.message);
    });
  })
}
getUserBaseStyling(){
  var paramObj = {params: { practice_id: this.currentPracticeId }}
  this.settingService.getUiCustomizationSettings(paramObj).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      if (response.data && !Array.isArray(response.data) && Object.keys(response.data).length > 0) {
        if(!response.data.default_theme_settings){
          this.renderer.addClass(document.body, 'ui-client-theme');
          this.themeService.injectClientThemeVariables(response.data);
        }else{
          this.renderer.removeClass(document.body, 'ui-client-theme');
        }
      } else {
        this.renderer.removeClass(document.body, 'ui-client-theme');
      }
      
    }
  },err=>{
    this.toasterService.error(err.message);
  });
}
get IS_SMC_PRACTICE(){
  if(((environment.name == 'production') && this.currentPracticeId=='165')){
    return true;
  }else{
    return false;
  }
}

  get IS_BANGALI_PRACTICE(){
    if(((environment.name == 'qa' || environment.name == 'local') && this.currentPracticeId=='102')){
      return true;
    }else{
      return false;
    }
  }
  get IS_ETHIZO_PRACTICE(){
    if(((environment.name == 'production') && this.currentPracticeId=='111')){
      return true;
    }else{
      return false;
    }
  }
  display2FAForm = false;
  enable2FABtnClicked = new Date();
  current_two_fa_step = '';
  open2FAPopup(popupRef){
    this.display2FAForm = false;
    this.modalService.open(popupRef).result.then(res=>{
      console.log(this.router.url);
      if(this.router.url == '/setting/application-setup/security'){
        this.router.navigate(['/user']);
      } 
    });
  }
  enable2FA(){
    this.enable2FABtnClicked = new Date();
    this.display2FAForm = true;
  }
  two_fa_form_step_count(evt){
    this.current_two_fa_step = evt;
  }
}

