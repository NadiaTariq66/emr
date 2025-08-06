import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user/user.service';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { CommonService, PatientService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ChartOptions, ChartType, ChartDataSets } from 'chart.js';
import { Label, MultiDataSet, SingleDataSet } from 'ng2-charts';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { PerfectScrollbarConfigInterface, PerfectScrollbarDirective } from 'ngx-perfect-scrollbar';
import { FormBuilder } from '@angular/forms';
import { BillingService } from 'src/app/Billing/billing.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
})
export class UserDashboardComponent implements OnInit , OnDestroy {

  totalBillingCharge = [];
  Years = [];
  CollectedYear = 2020;
  PaymentAndChangesYear = 2020;
  MonthFullName = "";
  is_show_current_month = true;
  Current_Month_Revenue = "$0.00";
  KPI_Daily_Charges_Amount = "0.00";
  KPI_Daily_Payments_Amount = "0.00";
  KPI_Applied_Collected_Copay_Amount = '0.00';
  KPI_Unapplied_Collected_Copay_Amount = '0.00';
  KPI_Total_Collected_Copay_Amount = '0.00';
  KPI_Appointments_Number = "0";
  KPI_Applied_Advance_Payments_Amount = '0.00';
  KPI_Unapplied_Advance_Payments_Amount = '0.00';
  KPI_Total_Advance_Payments_Amount = '0.00';
  KPI_Total_Submitted_Claims_Number = "0";
  KPI_ERA_Received_Number = "0";
  KPI_Rejected_Claims_Number = "0";
  KPI_Draft_eSuperbill_Number = "0";
  KPI_Signed_eSuperbill_Number = "0";
  KPI_Uncharges_Appointments_Number = "0";
  KPI_Overdue_Claims_Number = "0";
  KPI_FCPR_NUMBER="0";
  KPI_AR_OBJECT:any;
  KPI_AR_DAYS="0";
  Filter_Title = "Daily";
  ProvidersAndLocations = [];
  filterForm = this.fb.group({
    provider_name : [''],
    location_id : [''],
    billing_provider_group_name: [null,[]],
    billing_provider_group_ids: ['',[]],
    npi : ['',[]],
    billing_tax_id : ['',[]]
  });
  is_dos_days="dos";
  locationList = [];
  current_practice = "";
  popupSettings:any = {view:'popup'};
  refreshDashboardFlag : string = '1';
  isEthizoBiller = false;
  addended_encounters_count = 0;
  review_notes_count = 0;
  KPI_FACESHEET_Number = 0;
  facesheetPatients = [];
  FilterSwitch: Array<boolean> = [];
  constructor(
    private userService : UserService , 
    private router : Router , 
    private shareData : ShareDataService,
    private toaster : ToastrService,
    public calenderService : NgbCalendar,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private commonService : CommonService,
    private route : ActivatedRoute,
    private billingService : BillingService,
    private patientService : PatientService,
    ) { 
    // this.router.routeReuseStrategy.shouldReuseRoute = function () {
    //   return false;
    // };
      
    
    // this.routeSubscription = this.router.events.subscribe((evt) => {
    //   if (evt instanceof NavigationEnd) {
    //     this.router.navigated = false;
    //     window.scrollTo(0, 0);


    //   }
    // });
  }
  public barChartOptions: ChartOptions = {
    responsive: true,
    tooltips: {
      mode: 'index',
      intersect: false,
      callbacks: {
        label: function(tooltipItems, data) {
          return data.datasets[tooltipItems.datasetIndex].label + ": $" + parseFloat(tooltipItems.yLabel.toString()).toFixed(2);
      }
      }
    },
    legend:{
      align:'start',
    },
    scales: {
      yAxes: [{
          ticks: {
              // Include a dollar sign in the ticks
              callback: function(value, index, values) {
                  return '$' + value;
              }
          }
      }]
  },
    hover: {
      mode: 'nearest',
      intersect: true
    },
    
  };
  
  public barChartLabels: Label[] = ['Jun 2019', 'July 2019', 'Aug 2019', 'Sep 2019', 'Oct 2019', 'Nov 2019', 'Dec 2019'];
  public barChartType: ChartType = 'bar';
  public barChartLegend = false;
  public barChartPlugins = [];
  isAnyDataForPaymentsAndCharges= false;
  public paymentVsChargeGraphData = [
    { data: [0,0,0,0,0,0,0], label: 'Payments'},
    { data: [0,0,0,0,0,0,0], label: 'Charges' }
  ];
  


     // Doughnut
  public doughnutChartOptions: ChartOptions = {
    responsive: true,
    cutoutPercentage: 60,
    tooltips: {
      callbacks: {
        label: function(tooltipItems, data) {
          return data.labels[tooltipItems.index] + ": $" + parseFloat(data.datasets[tooltipItems.datasetIndex].data[tooltipItems.index].toString()).toFixed(2);
      }
      }
    },
  
};
public doughnutChartLabels: Label[] = ['Jan 2019', 'Feb 2019', 'Mar 2019', 'Apr 2019','May 2019','Jun 2019', 'July 2019', 'Aug 2019', 'Sep 2019', 'Oct 2019', 'Nov 2019', 'Dec 2019'];
public collectedRevenueChartData = [];
public doughnutChartType: ChartType = 'pie';
public doughnutChartLegend = false;
isAnyDataForCollected=false;

public chargeChartLabels: Label[] = [];
public chargeChartData = [
  {
      fillColor: "rgba(220,220,220,0.5)", 
      strokeColor: "rgba(220,220,220,0.8)", 
      highlightFill: "rgba(220,220,220,0.75)",
      highlightStroke: "rgba(220,220,220,1)",
      data: []
  }
]
public chargeChartLegend = true;
public chargeChartOptions: ChartOptions = {
    responsive: true,
    legend:{
      position:'left',
      labels:{
        fontSize:10,
        boxWidth:10,
      }
    },
    plugins: {
      datalabels: {
          formatter: function(value, context) {
              return context.chart.data.labels[context.dataIndex];
          }
      }
  }
    
    // tooltips: {
    //   callbacks: {
    //     label: function(tooltipItems, data) {
    //       return data.labels[tooltipItems.index] + ": $" + parseFloat(data.datasets[tooltipItems.datasetIndex].data[tooltipItems.index].toString()).toFixed(2);
    //   }
    //   }
    // },
  
};
  

  resName = "detailed";
  page = '1';
  start = '0';
  limit = '1000';
  routeSubscription;
  currentLocationId;
  searchOptions = {
    url:'providers/patients_search.json',
    fields: [
    {label:'First Name',name:'fname',value:'',type:'text'},
    {label:'Last Name',name:'lname',value:'',type:'text'},
    {
      label:'Practice',
      name:'practice',
      value:'',
      type:'select',
      options:[
        {name:"p1",value:"p1",label:"Practice 1"},
        {name:"p2",value:"p2",label:"Practice 2"}
      ]
    },
    {
      label:'Location',
      name:'location',
      value:'',
      type:'select',
      options:[
        {name:"l1",value:"l1",label:"Location 1"},
        {name:"l2",value:"l2",label:"Location 2"}
      ]
    },
    {
      label:'AWV',
      name:'awv',
      value:'',
      type:'checkbox',
    }
  ]}

  dashboardListing;
  ccmListingSettings;
  totalPatientCount = 0;
  practiceFilterSubscription;
  useCache = false;
  cacheData = null;
  public GCRChartLegend = false;
  public GCRChartPlugins = [];
  public GCRChartOptions: ChartOptions = {
    responsive: true,
    tooltips: {
      mode: 'index',
      intersect: false,
      position: 'average',
      callbacks: {
        label: function(tooltipItems, data) {
          console.log('test',data);
          console.log('test1',tooltipItems);
          return data.datasets[tooltipItems.datasetIndex].label + ": %" + parseFloat(tooltipItems.yLabel.toString()).toFixed(2);
      }
      }
    },
    legend:{
      align:'start',
    },
    scales: {
      yAxes: [{
          ticks: {
              // Include a dollar sign in the ticks
              beginAtZero: true,
              min: 0,
              max: 100,
              stepSize: 10,
              callback: function(value, index, values) {
                  return '%' + value;
              }
          }
      }]
  },
    hover: {
      mode: 'nearest',
      intersect: true
    }
    
  };
  public FPCRChartLabels: Label[] = ['GCR vs NCR'];
  public FCPRChargesData = [
    { data: [0,0,0,0,0,0,0], label: 'GCR'},
    { data: [0,0,0,0,0,0,0], label: 'NCR' }
  ];
  refreshDashboardSubscription;
  ngOnDestroy(){
    if(this.routeSubscription){
      this.routeSubscription.unsubscribe();
    }
    if(this.practiceFilterSubscription){
      this.practiceFilterSubscription.unsubscribe();
    }
    if(this.refreshDashboardSubscription){
      this.refreshDashboardSubscription.unsubscribe();
    }
  }
  ngOnInit() {
    this.getNotesReviewsAndAddendumsCount();
    this.getYearsList();
    this.cacheData = localStorage.getItem('user-dashboard-cache');
    this.isEthizoBiller = localStorage.getItem('ethizo_biller')?JSON.parse(localStorage.getItem('ethizo_biller')) : false;
    if(this.cacheData){
      this.useCache = true;
      this.cacheData = JSON.parse(this.cacheData);
      this.CollectedYear = this.cacheData['Year'];
      this.Filter_Title = this.cacheData['Filter_Title'];
      this.ProvidersAndLocations = this.cacheData['ProvidersAndLocations'];
    }
    this.refreshDashboardSubscription = this.route.queryParamMap.subscribe(p=>{
      this.refreshDashboardFlag = p.get('refresh');
      if(this.refreshDashboardFlag == '0' || this.isEthizoBiller){
        this.shareData.changePracticeFilterStatus(false);
      }else{
        this.shareData.changePracticeFilterStatus(true);
      }
      this.practiceFilterSubscription = this.shareData.practiceFilterChange.subscribe(refreshDashboard=>{
          if(!localStorage.getItem('user-dashboard-cache')){
            this.resetDashboardFilters();
          }
          this.current_practice = localStorage.getItem('current_practice_id');
          //Atleast One Practice must exist to load the dashboard
          if(this.current_practice!='' && this.current_practice){
            this.getLocationUtility();
            // this.current_practice == '204' || this.current_practice == '449'
            if(refreshDashboard || !this.isEthizoBiller){
              this.getWidgetsData();
              this.getTaskList(1,false,true);
            }
            
          }
      });
    })
    
    
  }
  getToday(){
    return this.shareData.convertDate(this.calenderService.getToday());
  }

  getYearsList(){
    this.Years = [];
    var date = new Date();
    this.CollectedYear = date.getFullYear();
    this.PaymentAndChangesYear = date.getFullYear();
    for (let index = 0; index <= 10; index++) {
       this.Years.push(date.getFullYear()-index);
    }

  }

  getWidgetsData(){

    // this.getChargesAndPaymentsData();
    this.getCollectionRevenueData();
    this.getDashboardKPIs();
  }
  
  getChargesAndPaymentsData(){
    var paramObj = {
    params : {
      year:this.PaymentAndChangesYear,
    }
  }
  this.userService.getChargesIntoPaymentsChart(paramObj).subscribe(res=>{
      if(res['response']['code']==0){
        this.barChartLabels = res['response'].data['Months'];
        this.paymentVsChargeGraphData[0].data = res['response'].data['Payments'];
        this.paymentVsChargeGraphData[1].data = res['response'].data['Charges'];

        // this.isAnyDataForPaymentsAndCharges = this.paymentVsChargeGraphData[0].data ? this.paymentVsChargeGraphData[0].data.reduce((a, b) => parseFloat(a.toString()) + parseFloat(b.toString()), 0)>0 ? true : false : false;
        // if(!this.isAnyDataForPaymentsAndCharges)
        //     this.isAnyDataForPaymentsAndCharges = this.paymentVsChargeGraphData[1].data ? this.paymentVsChargeGraphData[1].data.reduce((a, b) => parseFloat(a.toString()) + parseFloat(b.toString()), 0)>0 ? true : false : false;

        this.setCurrentMonthValues();

      } else if(res['response']['code']==-1){
        this.toaster.error(res['response']['msg']);
      }
    },err=>{
      console.log('DashvoardErr:',err);
      this.toaster.error(err.message);
    });



}

getCollectionRevenueData(){
  if(this.useCache && this.cacheData && this.cacheData['getCollectionRevenueData']){
    let res =  this.cacheData['getCollectionRevenueData'];
    if(res['response']['code']==0){
          
      this.doughnutChartLabels = res['response'].data['Months'];
      this.collectedRevenueChartData = res['response'].data['Payments'];
      this.isAnyDataForCollected = this.collectedRevenueChartData  ? this.collectedRevenueChartData.reduce((a, b) => parseFloat(a) + parseFloat(b), 0)>0 ? true : false : false;
      this.setCurrentMonthValues();

    }else if(res['response']['code']==-1){
      this.toaster.error(res['response']['msg']);
    }
  }else{
    var paramObj = {
      params : {
        Year:this.CollectedYear,
      }
    }
    this.shareData.showHideLoader('show');
    this.userService.getCollectionRevenueChart(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
        if(res['response']['code']==0){
          this.setDashboardCache('getCollectionRevenueData',res);
          this.doughnutChartLabels = res['response'].data['Months'];
          this.collectedRevenueChartData = res['response'].data['Payments'];
          this.isAnyDataForCollected = this.collectedRevenueChartData  ? this.collectedRevenueChartData.reduce((a, b) => parseFloat(a) + parseFloat(b), 0)>0 ? true : false : false;
          this.setCurrentMonthValues();
  
        }else if(res['response']['code']==-1){
          this.toaster.error(res['response']['msg']);
        }
      },err=>{
        console.log('DashvoardErr:',err);
        this.shareData.showHideLoader('hide');
        this.toaster.error(err.message);
      });
  }
  
}

getDashboardKPIs(){
  if(this.useCache && this.cacheData && this.cacheData['getDashboardKPIs']){
    let res =  this.cacheData['getDashboardKPIs'];
    if(res['response']['code']==0){
      var data = res['response'].data;
      this.setKPIData(data);

    }else if(res['response']['code']==-1){
      this.toaster.error(res['response']['msg']);
    }
  }else{
    var paramObj = {
      params : {
        filter_key:this.Filter_Title.toLocaleLowerCase(),
        provider_id:this.ProvidersAndLocations.filter(p=>p.type=='provider').length>0?this.ProvidersAndLocations.filter(p=>p.type=='provider').map(p=>p.id).join(',') :'',
        location_id:this.ProvidersAndLocations.filter(p=>p.type=='location').length>0?this.ProvidersAndLocations.filter(p=>p.type=='location').map(p=>p.id).join(',') :'',
        billing_provider_group_id:this.ProvidersAndLocations.filter(p=>p.type=='billing_provider_group').length>0?this.ProvidersAndLocations.filter(p=>p.type=='billing_provider_group').map(p=>p.id).join(',') :'',
        npi:this.ProvidersAndLocations.filter(p=>p.type=='npi').length>0?this.ProvidersAndLocations.filter(p=>p.type=='npi').map(p=>p.id).join(',') :'',
        billing_taxt_id:this.ProvidersAndLocations.filter(p=>p.type=='billing_tax_id').length>0?this.ProvidersAndLocations.filter(p=>p.type=='billing_tax_id').map(p=>p.id).join(',') :''
      }
    }
    this.showKpiModuleLoader=true;
    this.totalPatientCount = 0;
    this.userService.getPMSDashboardKPIs(paramObj).subscribe(res=>{
  
        if(res['response']['code']==0){
          this.setDashboardCache('getDashboardKPIs',res);
          var data = res['response'].data;
          this.setKPIData(data);
          
        }else if(res['response']['code']==-1){
          this.toaster.error(res['response']['msg']);
        }
        this.showKpiModuleLoader=false;
      },err=>{
        console.log('DashvoardErr:',err);
        this.showKpiModuleLoader=false;
        this.toaster.error(err.message);
    });
  }
 

}
resetFilterForm(){
  this.filterForm.reset();
  this.SelectedProvidersAndLocations(null);
}


setCurrentMonthValues(){
  const date = new Date();
  const month = date.toLocaleString('default', { month: 'long' });
  this.MonthFullName = month;
  this.Current_Month_Revenue = "$" + this.collectedRevenueChartData[date.getMonth()];
}

  getDailyChargeData(){
      var paramObj = {
      params : {
        year:this.PaymentAndChangesYear,
      }
    }
    this.userService.getDailyChargeData(paramObj).subscribe(res=>{
     
        if(res['response']['code']==0){

          this.barChartLabels = res['response'].data['Months'];
          this.paymentVsChargeGraphData[0].data = res['response'].data['Payments'];
          this.paymentVsChargeGraphData[1].data = res['response'].data['Charges'];
          this.setCurrentMonthValues();

        } else if(res['response']['code']==-1){
          this.toaster.error(res['response']['msg']);
        }
      },err=>{
        console.log('DashvoardErr:',err);
        this.toaster.error(err.message);
      });



  }
  getDailyPaymentData(){
    var paramObj = {
      params : {
        group_by:'provider',
        created_date_charge: this.getToday()
      }
    }
    this.userService.getDailyPaymentData(paramObj).subscribe(res=>{
        if(res['response']['code']==0){

          var providerData =   res['response'].data['Provider'];

          var totalPaymentAmount  = 0; 
          var PaymentNumber  = [];
          var Procedures  = [];

          if(providerData) {

            providerData.forEach(element => {
              element.BillingChargeProcedures.forEach(chargeData => {
    
                if(PaymentNumber.indexOf(chargeData.Billing_Charge_Id)<0)
                PaymentNumber.push(chargeData.Billing_Charge_Id);
    
                if(Procedures.indexOf(chargeData.Procedure_Id)<0)
                {
                  Procedures.push(chargeData.Procedure_Id);
                  totalPaymentAmount += parseFloat(chargeData.Total_Charge);
                }
    
              });
             
           });
          }
          console.log('Total Payment Amount : '+ totalPaymentAmount.toFixed(2));
            console.log('Total Payment Numbers : '+ PaymentNumber.length);
    
        }else if(res['response']['code']==-1){
          this.toaster.error(res['response']['msg']);
        }
      },err=>{
        console.log('DashvoardErr:',err);
        this.toaster.error(err.message);
      });

  
  }
  

  loadingCCMData(){
    this.currentLocationId = localStorage.getItem('current_location_id');
    var paramObj = {
      params : {
        dynamic : '1'
      }
    }
    if(this.currentLocationId && this.currentLocationId!=''){
      paramObj.params['location_id'] = this.currentLocationId;

    }
    this.userService.getDashboard(paramObj).subscribe(res=>{
      if(res['response']['code']==0){
        this.dashboardListing = res['response']['data'];
        //Old API Response
        // this.dashboardListing.forEach(element => {
        //   if(element.key=='ccm'){
        //     this.ccmListingSettings = element.data;
        //     for(let i=0; i<this.ccmListingSettings.length;i++){
        //       if(this.ccmListingSettings[i].title=="practice_patient"){
        //         this.totalPatientCount =this.ccmListingSettings[i].count;
        //         break;
        //       }
        //     }
        //   }
        // });

          if(this.dashboardListing.key=='ccm'){
            this.ccmListingSettings = this.dashboardListing.data;
            for(let i=0; i<this.ccmListingSettings.length;i++){
              if(this.ccmListingSettings[i].title=="practice_patient"){
                this.totalPatientCount =this.ccmListingSettings[i].count;
                break;
              }
            }
          }
      }else if(res['response']['code']==-1){
        this.toaster.error(res['response']['msg']);
      }
    },err=>{
      console.log('DashvoardErr:',err);
      this.toaster.error(err.message);
    });

  }
  showCcmPatients(key){
    this.router.navigate(['patients/list'],{queryParams:{'filter':key}});
  }
  loadPatients(ccmObj){
    if(ccmObj.count!=0){
      var obj = {filter : ccmObj.search_params};
      this.shareData.setLocalData('patient-list',obj);
      this.router.navigate(['patients/list']);
    }

  }
  /***********************************************************************
                            DASHBOARD TASKS MODULE
   **********************************************************************/
  taskList : Array<any> = []
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  showTaskModuleLoader : boolean = false;
  showKpiModuleLoader : boolean = false;
  taskModalRef;
  selectedTaskID : string = '';
  taskPaginateLimit = 30;
  taskCurrPage = 1;
  taskTotalPageCount = 1;
  @ViewChild(PerfectScrollbarDirective,{read: PerfectScrollbarDirective}) perfectScrollbarDirectiveRef?: PerfectScrollbarDirective;

  
  getTaskList(currPage = 1,concat = false,getFreshData = false){
    if(this.useCache && !getFreshData && this.cacheData && this.cacheData['getTaskList']){
      let res =  this.cacheData['getTaskList'];

      this.selectedTaskID = this.cacheData['selectedTaskID'];
      this.taskPaginateLimit = this.cacheData['taskPaginateLimit'];
      this.taskCurrPage = this.cacheData['taskCurrPage'];
      this.taskTotalPageCount = this.cacheData['taskTotalPageCount'];

      if(res['response']['code']==0){
        this.taskList = [];
        this.taskList = res['response'].data;
  
      }else if(res['response']['code']==-1){
        this.toaster.error(res['response']['msg']);
      }
    }else{
      this.taskCurrPage = currPage;
      let paramObj = {
        params : {
          user_id : localStorage.getItem('user_id'),
          dynamic : '1',
          limit : this.taskPaginateLimit,
          page : this.taskCurrPage,
          status : 'pending',
        }
      }
      this.showTaskModuleLoader = true;
      this.userService.getTaskList(paramObj).subscribe(res=>{
        let response = res['response'];
        if(response.code==0){
          if(concat){
            let taskRes = response.data;
            this.taskList = [...this.taskList,...taskRes];
          }else{
            this.taskList = [];
            this.taskList = response.data;
          }
          if(response['meta']){
            this.taskTotalPageCount = response['meta']['pageCount'];
          }
          if(response.data){
            response.data = this.taskList;
          }
          this.setDashboardCache('getTaskList',res);
        }else if(response.code==-1){
          this.taskCurrPage = this.taskCurrPage - 1;
          // this.toaster.error(response.msg);
        }
        this.showTaskModuleLoader = false;
      },err=>{
        this.showTaskModuleLoader = false;
        this.toaster.error(err.message);
      });
    }
  }
  openAddTaskPopup(popupRef,taskID = ''){
    this.selectedTaskID = taskID;
    this.taskModalRef = this.modalService.open(popupRef,{size:'lg'});
  }
  taskAdded(evt){
    if(evt){
      this.taskModalRef.close();
      this.useCache = false;
      this.getTaskList(1);
    }
  }
  onScrollEnd(evt){
    if(evt && evt.target && evt.target.scrollTop!=0 && this.taskCurrPage<=this.taskTotalPageCount){
    }
  }
  loadMoreTasks(){
    this.useCache = false;
    this.getTaskList((this.taskCurrPage+1),true)

  }

  OnYearChange(event){
    this.useCache = false;
    if(event == 'colected_revenue')
      this.getCollectionRevenueData();

    const date = new Date();
    const year = date.getFullYear()
    if(year == this.CollectedYear)
       this.is_show_current_month = true;
    else
       this.is_show_current_month = false;

 }

 getLocationUtility(){
  var paramObj = {params : {
    response: 'list',
  }}
  this.commonService.getLocationListing(paramObj).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      this.locationList = response.data;
    }else{
    this.toaster.error(response.msg);

    }
  },err=>{
    this.toaster.error(err.message);
  });
}

openProviderLocationFilter(popupRef)
{
  this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'}).result.then(() => { 
    localStorage.removeItem("billing_provider_group_filter");
    //on close
  },()=>{
     //on dismiss
    localStorage.removeItem("billing_provider_group_filter");
  });
}


SelectedProvidersAndLocations($event)
{
  console.log("evebnt:",$event)
  var providers = this.filterForm.controls['provider_name'].value;
  var locations = this.filterForm.controls['location_id'].value;
  var proGroup = this.filterForm.controls['billing_provider_group_name'].value;
  var proGroupNPI = this.filterForm.controls['npi'].value;
  var proGroupTaxtID = this.filterForm.controls['billing_tax_id'].value;

  this.ProvidersAndLocations = [];
  if(locations && locations.length>0){
    locations.forEach(element => {
      this.ProvidersAndLocations.push({
        title:element.name,
        id:element.id,
        type:'location',
        object:element,
      });
    });
  }
  
  if(providers && providers.length>0){
      providers.forEach(element => {
        this.ProvidersAndLocations.push({
          title:element['User'].name,
          id:element['User'].id,
          type:'provider',
          object:element,
        });
      });
    }
    if(Array.isArray(proGroup) && proGroup.length>0){
      proGroup.forEach(element => {
        this.ProvidersAndLocations.push({
          title:element.name,
          id:element.id,
          type:'billing_provider_group',
          object:element,
        });
      });
    }else if(!Array.isArray(proGroup) && proGroup){
      this.ProvidersAndLocations.push({
        title:proGroup.name,
        id:proGroup.id,
        type:'billing_provider_group',
        object:proGroup,
      });
    }
    if(proGroupNPI){
      this.ProvidersAndLocations.push({
        title:proGroupNPI,
        id:proGroupNPI,
        type:'npi',
        object:proGroupNPI,
      });
    }
    if(proGroupTaxtID){
      this.ProvidersAndLocations.push({
        title:proGroupTaxtID,
        id:proGroupTaxtID,
        type:'billing_tax_id',
        object:proGroupTaxtID,
      });
    }
  this.useCache = false;
  this.getDashboardKPIs();
}

remove(obj){
  this.ProvidersAndLocations = this.ProvidersAndLocations.filter(p=>p!==obj);
  this.filterForm.controls.location_id.setValue(this.ProvidersAndLocations.filter(p=>p.type=='location').length>0?this.ProvidersAndLocations.filter(p=>p.type=='location').map(p=>p.object) :[]);
  this.filterForm.controls.provider_name.setValue(this.ProvidersAndLocations.filter(p=>p.type=='provider').length>0?this.ProvidersAndLocations.filter(p=>p.type=='provider').map(p=>p.object) :[]);
  this.filterForm.controls.billing_provider_group_name.setValue(this.ProvidersAndLocations.filter(p=>p.type=='billing_provider_group').length>0?this.ProvidersAndLocations.filter(p=>p.type=='billing_provider_group').map(p=>p.object) :[]);
  this.filterForm.controls.npi.setValue(this.ProvidersAndLocations.filter(p=>p.type=='npi').length>0?this.ProvidersAndLocations.filter(p=>p.type=='npi').map(p=>p.object) :[]);
  this.filterForm.controls.billing_tax_id.setValue(this.ProvidersAndLocations.filter(p=>p.type=='billing_tax_id').length>0?this.ProvidersAndLocations.filter(p=>p.type=='billing_tax_id').map(p=>p.object) :[]);
  this.getDashboardKPIs();
}

openRejectedClaimsPopup(popupRef){

  if(parseInt(this.KPI_Rejected_Claims_Number)>0){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' }).result.then(() => { 
      //on close
    },()=>{
       //on dismiss
    });
  }
  
}

openUnchargedAppointmentPopup(popupRef){

  if(parseInt(this.KPI_Uncharges_Appointments_Number)>0){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' }).result.then(() => { 
      //on close
    },()=>{
       //on dismiss
    });
  }
  
}
refreshDashboard(){
  this.resetDashboardFilters();
  this.getWidgetsData();
  this.getTaskList();
  this.getNotesReviewsAndAddendumsCount();
}
resetDashboardFilters(){
  this.useCache = false;
  this.filterForm.reset();
  this.Filter_Title = "Daily";
  this.ProvidersAndLocations = [];
  this.getYearsList();

  this.selectedTaskID = '';
  this.taskPaginateLimit = 30;
  this.taskCurrPage = 1;
  this.taskTotalPageCount = 1;
}
  setDashboardCache(key,res){
    let dashboardCache : any = localStorage.getItem('user-dashboard-cache');
    if(dashboardCache){
      dashboardCache = JSON.parse(dashboardCache);
    }else{
      dashboardCache = {};
    }
    dashboardCache[key] = res;
    dashboardCache['Year'] = this.CollectedYear;
    dashboardCache['Filter_Title'] = this.Filter_Title;
    dashboardCache['ProvidersAndLocations'] = this.ProvidersAndLocations;

    dashboardCache['selectedTaskID'] = this.selectedTaskID;
    dashboardCache['taskPaginateLimit'] = this.taskPaginateLimit;
    dashboardCache['taskCurrPage'] = this.taskCurrPage;
    dashboardCache['taskTotalPageCount'] = this.taskTotalPageCount;
    localStorage.setItem('user-dashboard-cache',JSON.stringify(dashboardCache));
  }
  setKPIData(data){
    if(this.Filter_Title.toLocaleLowerCase()=='daily'){
      this.barChartLabels = [data['charges_into_payments']['CurrentDay']];
      this.paymentVsChargeGraphData[0].data = [data['charges_into_payments']['Payments']];
      this.paymentVsChargeGraphData[1].data = [data['charges_into_payments']['Charges']];
    }
    else if(this.Filter_Title.toLocaleLowerCase()=='weekly'){
      this.barChartLabels = data['charges_into_payments']['WeekDays'];
      this.paymentVsChargeGraphData[0].data = data['charges_into_payments']['Payments'];
      this.paymentVsChargeGraphData[1].data = data['charges_into_payments']['Charges'];
    }
    else if(this.Filter_Title.toLocaleLowerCase()=='monthly'){
      this.barChartLabels = [data['charges_into_payments']['CurrentMonth']];
      this.paymentVsChargeGraphData[0].data = [data['charges_into_payments']['Payments']];
      this.paymentVsChargeGraphData[1].data = [data['charges_into_payments']['Charges']];
    }
    else if(this.Filter_Title.toLocaleLowerCase()=='yearly'){
      this.barChartLabels = data['charges_into_payments']['Months'];
      this.paymentVsChargeGraphData[0].data = data['charges_into_payments']['Payments'];
      this.paymentVsChargeGraphData[1].data = data['charges_into_payments']['Charges'];
    }

    // this.isAnyDataForPaymentsAndCharges = this.paymentVsChargeGraphData[0].data ? this.paymentVsChargeGraphData[0].data.reduce((a, b) => parseFloat(a.toString()) + parseFloat(b.toString()), 0)>0 ? true : false : false;
    // if(!this.isAnyDataForPaymentsAndCharges)
    //     this.isAnyDataForPaymentsAndCharges = this.paymentVsChargeGraphData[1].data ? this.paymentVsChargeGraphData[1].data.reduce((a, b) => parseFloat(a.toString()) + parseFloat(b.toString()), 0)>0 ? true : false : false;

    this.KPI_Daily_Charges_Amount = data['charges']['no_of_charges'];
    this.KPI_Daily_Payments_Amount =  data['payments']['no_of_payments'];
    this.KPI_Applied_Collected_Copay_Amount = data['collected_copay']['applied_collected_copay'] ? data['collected_copay']['applied_collected_copay'] : '0.00';
    this.KPI_Unapplied_Collected_Copay_Amount = data['collected_copay']['unapplied_collected_copay'] ? data['collected_copay']['unapplied_collected_copay'] : '0.00';
    this.KPI_Total_Collected_Copay_Amount = parseFloat((parseFloat(this.KPI_Applied_Collected_Copay_Amount) + parseFloat(this.KPI_Unapplied_Collected_Copay_Amount)).toString()).toFixed(2);
    this.KPI_Appointments_Number = data['appointments']['no_of_appointments'];
    this.KPI_Applied_Advance_Payments_Amount = data['advance_payments']['applied_advance_payments'] ? data['advance_payments']['applied_advance_payments'] : '0.00';
    this.KPI_Unapplied_Advance_Payments_Amount = data['advance_payments']['unapplied_advance_payments'] ? data['advance_payments']['unapplied_advance_payments'] : '0.00';
    this.KPI_Total_Advance_Payments_Amount = parseFloat((parseFloat(this.KPI_Applied_Advance_Payments_Amount) + parseFloat(this.KPI_Unapplied_Advance_Payments_Amount)).toString()).toFixed(2);
    this.KPI_Total_Submitted_Claims_Number = data['claim_submitted']['no_of_claim_submitted'];
    this.KPI_ERA_Received_Number = data['no_of_era_received']['no_of_era_received'];
    this.KPI_Rejected_Claims_Number = data['rejected_claim']['no_of_rejected_claim'];
    this.KPI_Draft_eSuperbill_Number = data['draft_eSuperbill']['no_of_draft_esuperbill'];
    this.KPI_Signed_eSuperbill_Number = data['signed_eSuperbill']['no_of_signed_esuperbill'];
    this.KPI_Uncharges_Appointments_Number = data['uncharged_appointments']['no_of_uncharged_appointments'];
    this.KPI_Overdue_Claims_Number = data['payment_overdue_claim']['payment_overdue_claims'];
    this.KPI_FCPR_NUMBER=data['FPCR'];
    this.KPI_AR_OBJECT=data['AR'];
    this.KPI_AR_DAYS=this.is_dos_days=="dos"?this.KPI_AR_OBJECT['ar_dos_days'].ar_dos_days:this.KPI_AR_OBJECT['ar_submitted_days'].ar_submitted_days;
    if(data && data['total_patient_count']){
      this.totalPatientCount = data['total_patient_count']['total_patient_count'];
    }

    if(data['billing_charge_status']){
      this.chargeChartLabels = data['billing_charge_status'].status?data['billing_charge_status'].status:[];
      // this.chargeChartData = data['billing_charge_status'].charges_count;
      this.chargeChartData =  [
        {
            fillColor: "rgba(220,220,220,0.5)", 
            strokeColor: "rgba(220,220,220,0.8)", 
            highlightFill: "rgba(220,220,220,0.75)",
            highlightStroke: "rgba(220,220,220,1)",
            data: data['billing_charge_status'].charges_count?data['billing_charge_status'].charges_count:[]
        }
    ]

    }
    
    this.FCPRChargesData[0].data=[data['GCR']];
    this.FCPRChargesData[1].data=[data['NCR']];
    this.KPI_FACESHEET_Number = data['total_facesheet_patients'];
  }

  onReportFilterChange(){
    this.useCache = false;
    this.getDashboardKPIs();
  }
  changePaymentDueRadio(evt){
    if(evt.target.value=='submitted'){
      this.KPI_AR_DAYS=this.KPI_AR_OBJECT['ar_submitted_days'].ar_submitted_days;
    }else{
      this.KPI_AR_DAYS=this.KPI_AR_OBJECT['ar_dos_days'].ar_dos_days;
    }
  }
  openAddendedEncounters(){
    this.router.navigate(['/billing/addended-encounters']);
  }

  /*******************************************************************************
        ADDENDUMS LIST MODULE
   *******************************************************************************/
  getNotesReviewsAndAddendumsCount(){
      let paramObj = {
        params : {
          user_id : localStorage.getItem('user_id'),
        }
      }
      // let start_d = this.form.start_date.value;
      // let addendum_after = this.form.addendum_after.value;
      // let loc_id = localStorage.getItem('current_location_id');
      // if(start_d){
      //   let startDate = this.shareData.convertDate(start_d);
      //   paramObj.params['start_date'] = startDate;
      // }
      // if(loc_id){
      //   paramObj.params['location_id'] = loc_id;
      // }
      // if(addendum_after){
      //   paramObj.params['addendum_after'] = 1;
      // }
      this.addended_encounters_count = 0;
      this.review_notes_count = 0;
      this.userService.getNotesReviewsAndAddendumsCount(paramObj).subscribe(res=>{
        let response = res['response'];
        if(response.code== 200 || response.code == 0){
          let list = response.data;
          for(let i=0;i<list.length;i++){
            if(list[i]['title'].toLocaleLowerCase().indexOf("addended encounters")>-1){
              this.addended_encounters_count = list[i]['count'];
            }
            if(list[i]['title'].toLocaleLowerCase().indexOf("review notes")>-1){
              this.review_notes_count = list[i]['count'];
            }
          }
        }else if(response.code==-1){
          this.toaster.error(response.msg);
        }
      },err=>{
        this.toaster.error(err.message);
      });
  }
  
  openFacesheetAlertsPopup(popupRef){

    if(this.KPI_FACESHEET_Number>0){
      this.searchFacesheetPatients();
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' }).result.then(() => { 
        //on close
        this.KPI_FACESHEET_Number = this.facesheetPatients.filter(obj => obj.active).length;
        let res =  this.cacheData['getDashboardKPIs'];
        if(res['response']['code']==0){
          res['response'].data['total_facesheet_patients'] = this.KPI_FACESHEET_Number;
          this.setDashboardCache('getDashboardKPIs',res);
        }
        this.facesheetPatients = [];
      },()=>{
         //on dismiss
         this.facesheetPatients = [];
      });
    }
    
  }
  searchFacesheetPatients(currPage = 1){
    this.FilterSwitch = [];
    var paramObj = {
      params : {
      }
    }
   
    this.shareData.showHideLoader('show');
    this.patientService.getFacesheetPatients(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          this.facesheetPatients = response.data['active'];
          for(let i=0; i<this.facesheetPatients.length;i++){
            if(this.facesheetPatients[i].active){
              this.FilterSwitch.push(true);
            }else if(!this.facesheetPatients[i].active){
              this.FilterSwitch.push(false);
            }
          }
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toaster.error(err.message);
    });
  }
  onToggleChange(facesheetAlert,evt){
    var obj = {
          id : facesheetAlert.id,
          pid : facesheetAlert.pid,
        }
    if(evt.checked){
      obj['status']=1;
      facesheetAlert.active = true;
    }else{
      obj['status']=0;
      facesheetAlert.active = false;
    }
  
     this.shareData.showHideLoader('show');
      this.patientService.DeletePatientAlert(obj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){ 
          this.toaster.success(response.msg);
        }else{
          this.toaster.error(response.msg);
        }
      },err=>{
        this.toaster.error(err.message);
        this.shareData.showHideLoader('hide');
      });
  }
  
  openProviderNotes(){
   this.router.navigate(['/billing/provider-notes']);
  }
  selectedItem(evt){
    let billing_provider_group_filter = localStorage.getItem("billing_provider_group_filter");
    billing_provider_group_filter = billing_provider_group_filter? JSON.parse(billing_provider_group_filter) : {};
    if(billing_provider_group_filter['val'] != evt['val']){
      localStorage.setItem("billing_provider_group_filter",JSON.stringify(evt));
      // this.SelectedProvidersAndLocations(evt);
    }

  }
}
