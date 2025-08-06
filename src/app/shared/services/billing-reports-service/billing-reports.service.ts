import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { PRACTICEIDs } from '../../enums/PracticeIDs';
import { api_params } from '../serviceUrls';
import { ShareDataService } from '../share-data/share-data.service';
@Injectable()
export class BillingReportsService {

  constructor(
    private shareData : ShareDataService,
    private calenderService : NgbCalendar,
    private http:HttpClient
    ) { }

  getPatientReportFilters(){
    let url = api_params.GET_PATIENT_AGING_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL',
        any_date_required:false,
        params:{
          cache : true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          

        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Patient Balance',
        fields:{
          min_balance:{name:'balance_from',label:'Min. Balance', type:'balance'},
          max_balance:{name:'balance_to',label:'Max. Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
      },
      {
        type:'combo',
        name:'dates',
        label:'Last Statement Date',
        fields:{
          from_date:{name:'last_statement_from',label:'Last Stmt. Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'last_statement_to',label:'Last Stmt. Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
          
        },
        is_Group_Required:true,
      },
      {
        type:'combo',
        name:'dates',
        label:'Last Payment Date',
        fields:{
          from_date:{name:'last_payment_from',label:'Last Payment From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'last_payment_to',label:'Last Payment To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,
      },
      { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {
        type:'multicheckbox',
        label:'Group By',
        name :'group_by',
        fields:[
          {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
          {name:'location_check',value:'',label:'Location', type:'checkbox'},
        ],
        events:{
          change:this.groupByReport
        }
      },
      {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
      {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
      { 
        label:'Region',
        name:'region_id',
        value:null,
        type:'lookup',
        options: [],
        model : 'id',
        lookupUrl:'GET_REGIONS_LIST_URL',
        any_date_required:false,
        params:{
            cache : true,
            is_ipms : true,
            referrer : 'pms',
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          sortByAdd : true
        }
        
      },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
      
  }
  getPlanReportFilters(){
    let url = api_params.GET_PLAN_AGING_REPORT;
    let fields = [
    { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all'
        },
        api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL',
        any_date_required:false,
        params:{
          cache : true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Plan Balance',
        fields:{
          min_balance:{name:'plan_balance_from',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'plan_balance_to',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
            required : false
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
            required : false
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,

      },
      { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      { 
        label:'Region',
        name:'region_id',
        value:null,
        type:'lookup',
        options: [],
        model : 'id',
        lookupUrl:'GET_REGIONS_LIST_URL',
        any_date_required:false,
        params:{
            cache : true,
            is_ipms : true,
            referrer : 'pms',
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          sortByAdd : true
        }
        
      },
      {
      type:'multicheckbox',
      label:'Group By',
      name :'group_by',
      fields:[
        {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
        {name:'location_check',value:'',label:'Location', type:'checkbox'},
        {name:'plan_check',value:'',label:'Plan', type:'checkbox'},
      ],events:{
        change:this.groupByReport
      }
    },
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    {
      type:'multicheckbox',
      label:'Group By Summary',
      name :'summary_group_by',
      hideField: true,
      fields:[
        {name:'plan_category',value:true,label:'Plan Category', type:'checkbox'},
      ],events:{
        change:this.groupByReport
      }
    },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getCPTAnalysisReportFilters(){

    let url = api_params.GET_CPT_ANALYSIS_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Billing Provider',
        name:'billing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'billing',
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        radio_label:{
          name:'plan_type',
          value:'Payment',
          fields :[
            {
              tooltip:'Payment Plan',
              label:'Pay. Plan',
              value:'Payment'
            },
            {
              tooltip:'Responsible Plan',
              label:'Res. Plan',
              value:'Responsible'
            },
            {
              tooltip:'Appointment Plan',
              label:'Appt. Plan',
              value:'Appointment'
            }
          ]
        },
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text',custom_grouping_class:'col-sm-1'},
      {
        type:'lookup',
        name:'priority',
        label:'Responsibility',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        custom_grouping_class:'col-sm-2',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
        type:'lookup',
        name:'plan_category_id',
        model : 'id',
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      {
        type:'combo',
        name:'balance',
        label:'Plan Balance',
        allow_negative:true,
        any_date_required:false,
        fields:{
          min_balance:{name:'plan_balance_from',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'plan_balance_to',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required :true

      },
      {
        type:'combo',
        name:'dates',
        label:'Payment Date(s)',
        fields:{
          from_date:{name:'payment_date_from',label:'Payment From',value : "", type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'payment_date_to',label:'Payment To',value : "", type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required :true

      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL',
        custom_grouping_class:'col-sm-2'
      },
      {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
      {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
      {
        type:'radio',
        label:'CPT(s)',
        name:'cpt_type',
        value:'',
        class:'col-sm-6',
        is_cpt_analysis:true,
        hidden_key_name:'cpt_values',
        fields:[
          {name:'cpt_type',value:'single',label:'Single CPT Code'},
          {name:'cpt_type',value:'list',label:'List of CPT Codes'},
          {name:'cpt_type',value:'range',label:'Range of CPT Codes'},
        ]
      },
      {
        type:'multicheckbox',
        label:'Group By',
        name :'group_by',
        class:'col-sm-4',
        fields:[
          {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
          {name:'location_check',value:false,label:'Location', type:'checkbox'},
          {name:'plan_check',value:false,label:'Payment Plan', type:'checkbox'},
          {name:'cpt_check',value:false,label:'CPT', type:'checkbox'},
        ],events:{
          change:this.groupByReport
        }
      },
      {
        type:'hidden',
        name:'cpt_values',
        value:''
      },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getChequeSummaryReportFilters(){

    let url = api_params.GET_CHEQUE_SUMMARY_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Insurance',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'text',
        name:'cheque_number',
        label:'Check Number',
      },
      {
        type:'combo',
        name:'dates',
        label:'Check Date',
        fields:{
          from_date:{name:'cheque_from',label:'Check Date From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : false
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'cheque_to',label:'Check Date To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : false
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,

      },
      {
        type:'combo',
        name:'dates',
        label:'Posted Date',
        fields:{
          from_date:{name:'posted_date_from',label:'Posted Date From', type:'datepicker',validators : {
            required : false
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'posted_date_to',label:'Posted Date To', type:'datepicker',disabled : true,validators : {
            required : false
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,

      },
      {
        type:'combo',
        name:'balance',
        label:'Check Amount',
        fields:{
          min_balance:{name:'cheque_amount_from',label:'Min. Check Amount', type:'balance'},
          max_balance:{name:'cheque_amount_to',label:'Max. Check Amount', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Posted Amount',
        fields:{
          min_balance:{name:'posted_amount_from',label:'Min. Posted Amount', type:'balance'},
          max_balance:{name:'posted_amount_to',label:'Max. Posted Amount', type:'balance',disabled : true}
        }
      },
      
      { 
        label:'Posted By',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      {
        type:'combo',
        name:'dates',
        label:'Entry Date',
        fields:{
          from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
            required : true
          },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
            required : true
          },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
      },
      {
        type: 'lookup',
        name: 'era_status',
        label: 'Check Status',
        options: [],
        lookupUrl: 'GET_UTILITIES_ERA_STATUS_URL',
        api : {
          excluded_items:'4,3'
         }
      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {
        type:'combo',
        name:'dates',
        label:'Deposit Date',
        fields:{
          from_date:{name:'deposit_date_from',label:'Deposit Date From', type:'datepicker',validators : {
            required : false
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'deposit_date_to',label:'Deposit Date To', type:'datepicker',disabled : true,validators : {
            required : false
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,

      },
      {label:'Description',name:'description',value:'',type:'text'},
      {name:'is_manual',value:false,label:'Manual', type:'checkbox',custom_grouping_class:'col-sm-1'},
      {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
      {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getDailyChargesReportFilters(){
 
    let url = api_params.GET_DAILY_CHARGES_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Claim Status',
        name:'claim_status_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        any_date_required:false,
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      
    {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
   },
   {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'cpt_dos_from',label:'Line Item DOS From',value : null, type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'cpt_dos_to',label:'Line Item DOS To',value : null, type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    {
      type:'multicheckbox',
      label:'Group By',
      name :'group_by',
      fields:[
        {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
        {name:'location_check',value:'',label:'Location', type:'checkbox'},
      ],events:{
        change:this.groupByReport
      }
    },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getDailyPaymentsReportFilters(){
    let url = api_params.GET_DAILY_PAYMENTS_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Charge User',
        name:'charge_user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Payment By',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items:'PA'
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'lookup',
      name:'payment_method',
      label:'Payment Method',
      options: [],
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      any_date_required:false,
      params:{
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Check Date',
      fields:{
        from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker'},
        to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },{label:'Check Number',name:'check_number',value:'',type:'text'},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    {
      type:'combo',
      name:'dates',
      label:'Deposit Date',
      fields:{
        from_date:{name:'deposit_date_from',label:'Deposit Date From', type:'datepicker',validators : {
          required : false
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'deposit_date_to',label:'Deposit Date To', type:'datepicker',disabled : true,validators : {
          required : false
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true,
    },
    {
      type:'multicheckbox',
      label:'Group By',
      name :'group_by',
      class:'col-sm-3',
      fields:[
        {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
        {name:'location_check',value:false,label:'Location', type:'checkbox'},
        {name:'plan_check',value:false,label:'Payment Plan', type:'checkbox'},
      ],events:{
        change:this.groupByReport
      }
    },
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getTotalAdjustmentReportFilters(){
    let url = api_params.GET_TOTAL_ADJUSTMENT_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Charge User',
        name:'charge_user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Payment By',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items:'PA'
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'lookup',
      name:'payment_method',
      label:'Payment Method',
      options: [],
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      any_date_required:false,
      params:{
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Check Date',
      fields:{
        from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker'},
        to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },{label:'Check Number',name:'check_number',value:'',type:'text'},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getCopayReportFilters(){

    let url = api_params.GET_COPAY_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'payment_method',
        label:'Payment Method',
        options: [],
        lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
        any_date_required:false,
        params:{
          cache:true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'Payment Date',
        fields:{
          from_date:{name:'payment_date_from',label:'Payment Date From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'payment_date_to',label:'Payment Date To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
        },
        is_Group_Required:true
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From', type:'datepicker'},
          to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true}
        },
        is_Group_Required:true
      },
      {
        type:'combo',
        name:'dates',
        label:'Appointment Date',
        fields:{
          from_date:{name:'appointment_date_from',label:'Appointment Date From', type:'datepicker'},
          to_date:{name:'appointment_date_to',label:'Appointment Date To', type:'datepicker',disabled : true}
        },
        is_Group_Required:true
      },{label:'Copay Paid',name:'copay_paid',value:'',type:'text'},
      {
        type:'combo',
        name:'balance',
        label:'Copay Paid',
        allow_negative:true,
        any_date_required:false,
        fields:{
          min_balance:{name:'copay_paid_min',label:'Min. Copay Paid', type:'balance'},
          max_balance:{name:'copay_paid_max',label:'Max. Copay Paid', type:'balance',disabled : true}
        }
      },
      {
        type:'select',
        name:'copay_status',
        label:'Copay Status',
        any_date_required:false,
        options:[
          {label:'Applied',value:'Applied'},
          {label:'Unapplied',value:'Unapplied'},
          {label:'Partially Applied)',value:'Partially Applied'}
        ]
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getRevenueByProviderReportFilters(){

    let url = api_params.GET_REVENUE_BY_PROVIDER_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Supervising Provider',
        name:'supervising_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'supervising',
          all : true,
          role : 1
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'select',
        name:'responsible_party',
        label:'Responsible Party',
        options:[
          {label:'Patient',value:'patient'},
          {label:'Insurance',value:'insurance'}
        ]
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true

      },{
        type:'combo',
        name:'dates',
        label:'Posting Date(s)',
        fields:{
          from_date:{name:'entry_date_from',label:'Posting Date From',type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'entry_date_to',label:'Posting Date To',type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true

      },
      {label:'CPT Code',name:'cpt_code',value:'',type:'text'},
      {
        type:'lookup',
        name:'place_of_service',
        label:'Place of Service',
        options: [],
        lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'lookup',
        name:'procedure_category_id',
        label:'Procedure Category',
        options: [],
        lookupUrl:'GET_CPT_TYPE_OF_SERVICE_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },{
        type:'combo',
        name:'dates',
        label:'Check Date(s)',
        fields:{
          from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
      {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
      {
        type:'multicheckbox',
        label:'Group By',
        name :'group_by',
        fields:[
          {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
          {name:'location_check',value:'',label:'Location', type:'checkbox'},
        ],
        events:{
          change:this.groupByReport
        }
      }
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getClaimLevelAgingReportFilters(){

    let url = api_params.GET_CLAIM_LEVEL_AGING_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      
    {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),        
      }
    },
    { 
      
      label:'Follow up Note Type',
      name:'note_type',
      type:'lookup',
      options: [],
      lookupUrl:'GET_UTILITIES_FOLLOW_UP_TYPES',
      any_date_required:false,
    },
    {label:'Follow up Aging',name:'follow_up_aging',value:'',type:'text'},
    {label:'Claim Number',name:'claim_number',value:'',type:'text'},
    { 
      label:'Claim Status',
      name:'claim_status_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
      any_date_required:false,
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
    },{
      type:'combo',
      name:'dates',
      label:'Submission Date(s)',
      fields:{
        from_date:{name:'submission_from',label:'Submission From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'submission_to',label:'Submission To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getProcedureLevelAgingReportFilters(){

    let url = api_params.GET_PROCEDURE_AGING_LEVEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      
    {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),        
      }
    },
    { 
      
      label:'Follow up Note Type',
      name:'note_type',
      type:'lookup',
      options: [],
      lookupUrl:'GET_UTILITIES_FOLLOW_UP_TYPES',
      any_date_required:false,
    },
    {label:'CPT Code',name:'cpt',value:'',type:'text'},
    {label:'Follow up Aging',name:'follow_up_aging',value:'',type:'text'},
    {label:'Claim Number',name:'claim_number',value:'',type:'text'},
    { 
      label:'Claim Status',
      name:'claim_status_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
      any_date_required:false,
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
    },{
      type:'combo',
      name:'dates',
      label:'Submission Date(s)',
      fields:{
        from_date:{name:'submission_from',label:'Submission From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'submission_to',label:'Submission To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getChargesVerificationReportFilters(){
 
    let url = api_params.GET_CHARGES_VERIFICATION_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
    {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',label:'Entry Date From', type:'datepicker'},
        to_date:{name:'entry_date_to',label:'Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    {
      type:'lookup',
      name:'billing_claim_status',
      label:'Charge Status',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
      api : {
        multiple : true,
      }
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
  ]
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getARAnalysisReportFilters(){
    let url = api_params.GET_AR_ANALYSIS_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Responsible Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      { 
        label:'Claim Status',
        name:'claim_status_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        any_date_required:false,
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },{
        type:'combo',
        name:'dates',
        label:'Submission Date(s)',
        fields:{
          from_date:{name:'submission_from',label:'Submission From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'submission_to',label:'Submission To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true

      },
      {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    
    },
    { 
      label:'Location',
      name:'location_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'LOCATION_LISTING_URL',
      any_date_required:false,
      params:{
        response : 'detailed',
        all : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true

      }
      
    },
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getPatientPaymentsReportFilters(){
    let url = api_params.GET_DAILY_PAYMENTS_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Servicing Provider',
        name:'servicing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Charge User',
        name:'charge_user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'lookup',
      name:'payment_method',
      label:'Payment Method',
      options: [],
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Check Date',
      fields:{
        from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker'},
        to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {label:'Check Number',name:'check_number',value:'',type:'text'},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    {
      type:'multicheckbox',
      label:'Group By',
      name :'group_by',
      fields:[
        {name:'provider_check',value:true,label:'Provider', type:'checkbox'},
        {name:'location_check',value:false,label:'Location', type:'checkbox'},
      ],events:{
        change:this.groupByReport
      }
    },
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    {
      name : 'pat_report',
      value : '1',
      type : 'hidden'
    }
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getPracticeSummaryReportFilters(){
    let url = api_params.GET_PRACTICE_SUMMARY_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Charge Entry Date',
      fields:{
        from_date:{name:'charge_entry_date_from',label:'Charge Entry Date From', type:'datepicker'},
        to_date:{name:'charge_entry_date_to',label:'Charge Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Entry Date',
      fields:{
        from_date:{name:'payment_entry_date_from',label:'Payment Entry Date From', type:'datepicker'},
        to_date:{name:'payment_entry_date_to',label:'Payment Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date(s)',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment From',value : "", type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment To',value : "", type:'datepicker',disabled : true}
      },
      is_Group_Required :true
    },
    {
      type:'combo',
      name:'dates',
      label:'Check Date',
      fields:{
        from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker'},
        to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getPatientDemographicsReportFilters(){

    let url = api_params.GET_PATIENT_DEMOGRAPHICS_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
      },
      {
        type:'select',
        name:'eligibility_status',
        label:'Eligibility Status',
        options:[
          {label:'All',value:null},
          {label:'Eligible',value:1},
          {label:'Not Eligible',value:0}
        ]
      },
     {
        type:'select',
        name:'patient_status',
        label:'Patient Status',
        child_name:'reason',
        child_disable_for_value:'1',
        value:null,
        options:[
          {label:'Active',value:'1'},
          {label:'Inactive',value:'0'},
        ],
      },
      { 
        label:'Inactive Reasons',
        name:'reason',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_INACTIVE_REASON_URL',
        api : {
          multiple : false,
          closeOnSelect : false,
          displayMoreTag : false,
          chooseAll : false,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      // {
      //   type:'checkbox',
      //   label:'Hospice',
      //   name :'isHospice',
      // },
      // {
      //   type:'checkbox',
      //   label:'CCM',
      //   name :'isCCM',
      // },
      // {
      //   type:'checkbox',
      //   label:'RPM',
      //   name :'isRPM',
      // },
      {
        type:'select',
        name:'ccm_status',
        label:'CCM Status',
        options:[
          {label:'All',value:null},
          {label:'Enrolled',value:'active'},
          {label:'not Enrolled',value:'inactive'},
        ]
      },
      {
        type:'select',
        name:'rpm_status',
        label:'RPM Status',
        options:[
          {label:'All',value:null},
          {label:'Enrolled',value:'active'},
          {label:'not Enrolled',value:'inactive'},
        ]
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
      {
        type:'combo',
        name:'dates',
        label:'Encounter Date',
        fields:{
          from_date:{name:'encounter_date_from',label:'Encounter Date From', type:'datepicker'},
          to_date:{name:'encounter_date_to',label:'Encounter Date To', type:'datepicker',disabled : true}
        },
        //is_Group_Required:true
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      { 
        label:'Region',
        name:'region_id',
        value:null,
        type:'lookup',
        options: [],
        model : 'id',
        lookupUrl:'GET_REGIONS_LIST_URL',
        any_date_required:false,
        params:{
            cache : true,
            is_ipms : true,
            referrer : 'pms',
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          sortByAdd : true
        }
        
      },
      {
        type:'checkbox',
        label:'Hospice',
        name :'isHospice',
        custom_grouping_class:'col-sm-1'
      },
      {
        type:'checkbox',
        label:'Only Self Pay',
        name :'self_pay',
        custom_grouping_class:'col-sm-2'
      },
      {
        type:'checkbox',
        label:'Only Discontinued Statements',
        name :'discontinue_statement',
        custom_grouping_class:'col-sm-2'
      },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getRevenueByFinancialClassReportFilters(){
    let url = api_params.GET_PRACTICE_COLLECTION_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      { 
        label:'Claim Filing Indicator',
        name:'claim_indicator',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INDICATOR_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Source of Payment Typology',
        name:'payment_typology_code',
        model:'code',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_PAYMENT_TYPOLOGIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Type' : 'Managed Care Plan Type',
        name:'sub_category',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_MCR_PLAN_TYPE_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'financial_clause',
        model : 'title',
        label: localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
        options: [],
        lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        }
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Charge Entry Date',
      fields:{
        from_date:{name:'charge_entry_date_from',label:'Charge Entry Date From', type:'datepicker'},
        to_date:{name:'charge_entry_date_to',label:'Charge Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Entry Date',
      fields:{
        from_date:{name:'payment_entry_date_from',label:'Payment Entry Date From', type:'datepicker'},
        to_date:{name:'payment_entry_date_to',label:'Payment Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date(s)',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment From',value : "", type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment To',value : "", type:'datepicker',disabled : true}
      },
      is_Group_Required :true
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {name:'is_detail',value:true,label:'Show Details', type:'checkbox',custom_grouping_class:'col-sm-1',events:{change:this.show_detail_summary_Report}},
    {name:'is_summary',value:true,label:'Show Summary', type:'checkbox',custom_grouping_class:'col-sm-2',events:{change:this.show_detail_summary_Report}},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getAgingByCPTCodesReportFilters(){

    let url = api_params.GET_AGING_BY_CPT_CODES_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Billing Provider',
        name:'billing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'billing',
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Responsible Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text',custom_grouping_class:'col-sm-1'},
      {
        type:'lookup',
        name:'priority',
        label:'Responsibility',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        custom_grouping_class:'col-sm-2',
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
        type:'lookup',
        name:'plan_category_id',
        model : 'id',
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Plan Balance',
        allow_negative:true,
        any_date_required:false,
        fields:{
          min_balance:{name:'plan_balance_from',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'plan_balance_to',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required :true

      },
      { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
      {
        type:'lookup',
        name:'financial_clause',
        model : 'title',
        label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
        options: [],
        lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        custom_grouping_class:'col-sm-2',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL',
        any_date_required:false,
        params:{
          cache : true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text',custom_grouping_class:'col-sm-1'},
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      { 
        label:'Region',
        name:'region_id',
        value:null,
        type:'lookup',
        options: [],
        model : 'id',
        lookupUrl:'GET_REGIONS_LIST_URL',
        any_date_required:false,
        params:{
            cache : true,
            is_ipms : true,
            referrer : 'pms',
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          sortByAdd : true
        }
        
      },
      {
        type:'radio',
        label:'CPT(s)',
        name:'cpt_type',
        value:'',
        class:'col-sm-6',
        is_cpt_analysis:true,
        hidden_key_name:'cpt_values',
        fields:[
          {name:'cpt_type',value:'single',label:'Single CPT Code'},
          {name:'cpt_type',value:'list',label:'List of CPT Codes'},
          {name:'cpt_type',value:'range',label:'Range of CPT Codes'},
        ]
      },
      {
        type:'hidden',
        name:'cpt_values',
        value:''
      },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getNetCollectionByFinancialClassReportFilters(){

    let url = api_params.GET_NET_COLLECTION_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),

        }
      },
      { 
        label:'Claim Filing Indicator',
        name:'claim_indicator',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INDICATOR_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Source of Payment Typology',
        name:'payment_typology_code',
        model:'code',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_PAYMENT_TYPOLOGIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Type' : 'Managed Care Plan Type',
        name:'sub_category',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_MCR_PLAN_TYPE_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'financial_clause',
        model : 'title',
        label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
        options: [],
        lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        }
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Charge Entry Date',
      fields:{
        from_date:{name:'charge_entry_date_from',label:'Charge Entry Date From', type:'datepicker'},
        to_date:{name:'charge_entry_date_to',label:'Charge Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Entry Date',
      fields:{
        from_date:{name:'payment_entry_date_from',label:'Payment Entry Date From', type:'datepicker'},
        to_date:{name:'payment_entry_date_to',label:'Payment Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date(s)',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment From',value : "", type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment To',value : "", type:'datepicker',disabled : true}
      },
      is_Group_Required :true
    }
  ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getChargesCountByFinancialClassReportFilters(){
    let url = api_params.GET_CHARGES_COUNT_BY_FC_REPORT;

    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
        name:'category',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
        }
      },
      { 
        label:'Claim Filing Indicator',
        name:'claim_indicator',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INDICATOR_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Source of Payment Typology',
        name:'payment_typology_code',
        model:'code',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_PAYMENT_TYPOLOGIES_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:localStorage.getItem('current_practice_id') == '165'? 'Type' : 'Managed Care Plan Type',
        name:'sub_category',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'GET_MCR_PLAN_TYPE_URL',
        any_date_required:false,
        params:{
          cache : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'financial_clause',
        model : 'title',
        label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
        options: [],
        lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        }
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
          required : true
        },defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
          required : true
        },defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Charge Entry Date',
      fields:{
        from_date:{name:'charge_entry_date_from',label:'Charge Entry Date From', type:'datepicker'},
        to_date:{name:'charge_entry_date_to',label:'Charge Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Entry Date',
      fields:{
        from_date:{name:'payment_entry_date_from',label:'Payment Entry Date From', type:'datepicker'},
        to_date:{name:'payment_entry_date_to',label:'Payment Entry Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date(s)',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment From',value : "", type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment To',value : "", type:'datepicker',disabled : true}
      },
      is_Group_Required :true
    },
  ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getPatientAdjustmentsReportFilters(){

    let url = api_params.GET_PATIENT_ADJUSTMENTS_REPORT;

    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Billing Provider',
        name:'billing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'billing',
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
     {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
  ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getTransactionReportFilters(){
    let url = api_params.GET_TRANSACTION_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Billing Provider',
        name:'billing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'billing',
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
     {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
    },
    {label:'Remark Code',name:'remark_code',value:'',type:'text'},
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;

  }
  getAgingByFinancialClassReportFilters(){
    let url = api_params.GET_AGING_BY_FC_REPORT;
    let fields = [
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Billing Provider',
        name:'billing_provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'billing',
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Responsible Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text',custom_grouping_class:'col-sm-1'},
      {
        type:'lookup',
        name:'priority',
        label:'Responsibility',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        custom_grouping_class:'col-sm-2',
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
        type:'lookup',
        name:'plan_category_id',
        model : 'id',
        label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
        options: [],
        lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),

        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Plan Balance',
        allow_negative:true,
        any_date_required:false,
        fields:{
          min_balance:{name:'plan_balance_from',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'plan_balance_to',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : null, type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : null, type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required :true

      },
      {
        type:'lookup',
        name:'financial_clause',
        model : 'title',
        label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
        options: [],
        lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL',
        any_date_required:false,
        params:{
          cache : true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      { label:'Aging Up To',name:'to_date',value : this.getToday(),type:'datepicker',validators : {required : true}},
      {
        type:'radio',
        label:'CPT(s)',
        name:'cpt_type',
        value:'',
        class:'col-sm-6',
        is_cpt_analysis:true,
        hidden_key_name:'cpt_values',
        fields:[
          {name:'cpt_type',value:'single',label:'Single CPT Code'},
          {name:'cpt_type',value:'list',label:'List of CPT Codes'},
          {name:'cpt_type',value:'range',label:'Range of CPT Codes'},
        ]
      }
      ,{
        type:'hidden',
        name:'cpt_values',
        value:''
      }
    ];
    let searchFormData = {
      url : url,
      fields : fields
    }
    return searchFormData;
  }
  getDailyCollectionReportFilters(){
    let url = api_params.GET_DAILY_COLLECTION_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'payment_type',
        label:'Payment Type',
        options:[],
        any_date_required:false,
        params:{
          cache:true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          isManualLookup : true,
          isManualLookupData : {
            data : [
              {name:'Copayment',option_id:'copayment'},
              {name:'Advance payment',option_id:'advance'},
            ]
          }
        }
      },
      {
        type:'lookup',
        name:'payment_method',
        label:'Payment Method',
        options: [],
        lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
        any_date_required:false,
        params:{
          cache:true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'lookup',
        name:'transaction_type',
        label:'Transaction Type',
        options:[],
        any_date_required:false,
        params:{
          cache:true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          isManualLookup : true,
          isManualLookupData : {
            data : [
              {name:'Manual',option_id:'manual'},
              {name:'Online',option_id:'online'},
              {name:'Swiped card',option_id:'swipecard'}
            ]
          }
        }
      },
     
      {
        type:'combo',
        name:'dates',
        label:'Payment Date(s)',
        fields:{
          from_date:{name:'payment_date_from',label:'Payment From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'payment_date_to',label:'Payment To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required :true

      },
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    ];
    let searchFormData = {
      url : url,
      fields : fields
    }
    return searchFormData;
  }
  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }
  getCurrentMonthEnd() {
    const lastDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
    console.log("Last Day of Month:", lastDayOfMonth);
  
    const parsedDate = this.shareData.parseIfDate(lastDayOfMonth.toISOString().split('T')[0]);
    console.log("Parsed Date:", parsedDate);
  
    return this.shareData.convertDate(parsedDate);
  }
  getToday(){
    return this.shareData.convertDate(this.calenderService.getToday());
  }
  getPrevMonth(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',1));
  }
  getPreviousYear(){
    var split_ = this.getToday().split('-');
    split_[0] = split_[0]-1;
    return split_.join('-');
  }
  groupByReport(item,event,form,options,ctrlName){
    let final_arr = [];
    let allUnchecked : boolean = true;
    for(let i=0;i<item.fields.length;i++){
      if(form.contains(item.fields[i].name) && form.controls[item.fields[i].name].value){
        allUnchecked = false;
        final_arr.push(replaceValue(item.fields[i].name));
      }
    }
    //If all checkbox's is false then we have to preselect
    //the last unchecked checkbox because at least one group_by
    //must be selected
    if(allUnchecked && form.contains(ctrlName)){
      form.controls[ctrlName].setValue(true);
      final_arr.push(replaceValue(ctrlName));
    }
    /******************************************************/

    for(let i=0;i<final_arr.length;i++){
      if(final_arr[i]=='location'){
        let newItem = final_arr[i];
        final_arr.splice(i,1);
        final_arr.unshift(newItem);

      }
    }
    let group_by_params = final_arr.join(',');
    form.controls[item.name].setValue(group_by_params);

    function replaceValue(name){
      if(name=="provider_check"){
        name = 'provider';
      }else if(name=="location_check"){
        name = 'location';
      }else if(name=="plan_check"){
        name = 'payment_by';
      }
      else if(name=="cpt_check"){
        name = 'cpt';
      }
      return name;
  
    }
  }
  show_detail_summary_Report(item, event, form, options, ctrlName) {
    const isDetail = form.get('is_detail').value;
    const isSummary = form.get('is_summary').value;
  
    // If both checkboxes are unchecked, revert the current one back to true
    //because at least one option must be selected
    if (!isDetail && !isSummary) {
      // Revert the value based on which control was just changed
      form.get(item.name).setValue(true, { emitEvent: false });
    }
  }

  getConsolidatedBillingReportFilters(){
    let url = api_params.GET_CONSOLIDATED_BILLING_EXCEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      {
        type:'lookup',
        name:'place_of_service',
        label:'Place of Service',
        options: [],
        lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,
        is_combo_required : true, // This will make sure the control will be required no matter if any other group combo val exist or not
        durationValidationInMonths : localStorage.getItem('current_practice_id') == PRACTICEIDs.IMPACT_HEALTH_PC? 12 : 6,
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
      {
        type:'select',
        name:'patient_status',
        label:'Patient Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Active',value:'true'},
          {label:'Inactive',value:'false'}
        ]
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      {
        type:'lookup',
        name:'billing_claim_status',
        label:'Claim Status',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        api : {
          multiple : true,
        }
      },
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {
        type:'combo',
        name:'dates',
        label:'Billing Charge Created Date(s)',
        fields:{
          from_date:{name:'billing_charge_created_from',label:'Billing Charge Created From', type:'datepicker'},
          to_date:{name:'billing_charge_created_to',label:'Billing Charge Created To', type:'datepicker',disabled : true}
        },
        is_Group_Required:true
      },
    ];
    let searchFormData = {
      url : url,
      fields : fields
    }
    return searchFormData;
  }

  getUserActivityReportFilters(){
    let url = api_params.GET_USER_ACTIVITY_EXCEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'User',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Charge User',
        name:'charge_user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Payment By',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
      type:'lookup',
      name:'priority',
      label:'Priority',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items:'PA'
      }
    }, {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'lookup',
      name:'payment_method',
      label:'Payment Method',
      options: [],
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      any_date_required:false,
      params:{
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {label:'CPT Code',name:'cpt_code',value:'',type:'text'},
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true

    },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Entry Date',
      fields:{
        from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'entry_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Billed Date',
      fields:{
        from_date:{name:'billed_date_from',label:'Billed Date From', type:'datepicker'},
        to_date:{name:'billed_date_to',label:'Billed Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Last Followup Date',
      fields:{
        from_date:{name:'last_followup_date_from',label:'Last Followup Date From', type:'datepicker'},
        to_date:{name:'last_followup_date_to',label:'Last Followup Date To', type:'datepicker',disabled : true}
      },
      is_Group_Required:true
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }

  getDOSAgingReportFilters(){
    let url = api_params.GET_DOS_AGING_EXCEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Insurance Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'Created Dates',
      fields:{
        from_date:{name:'created_from',label:'Created From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'created_to',label:'Created To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL',
        any_date_required:false,
        params:{
          cache : true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          

        }
    },
    {
      type:'select',
      name:'responsible',
      label:'Responsible Party',
      value:'',
      options:[
        {label:'Both',value:null},
        {label:'Patient',value:-1},
        {label:'Insurance',value:0}
      ]
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
      
    },
    {name:'include_self_pay',value:true,label:'Include Self Pay', type:'checkbox'},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }

  getCCMConsolidatedReportFilters(){
    let url = api_params.GET_CCM_CONSOLIDATED_EXCEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      {label:'MRN',name:'mrn',value:'',type:'text'},
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Visit Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      {
        type:'lookup',
        name:'place_of_service',
        label:'Place of Service',
        options: [],
        lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',label:'DOS From',value : this.getCurrentMonthStart(), type:'datepicker',validators : {
            required : true
          },defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',label:'DOS To',value : this.getCurrentMonthEnd(), type:'datepicker',disabled : true,validators : {
            required : true
          },defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true,
        is_combo_required : true
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
          
        }
      },
      {
      type:'lookup',
      name:'plan_category_id',
      model : 'id',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Plan Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : (localStorage.getItem('current_practice_id') == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
      {
        type:'select',
        name:'patient_status',
        label:'Patient Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Active',value:'true'},
          {label:'Inactive',value:'false'}
        ]
      },
      {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
      { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      
    ];
    let searchFormData = {
      url : url,
      fields : fields
    }
    return searchFormData;
  }

  getClaimSummaryReportFilters(){
    let url = api_params.GET_CLAIM_SUMMARY_EXCEL_REPORT;
    let fields = [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      { 
        label:'Provider',
        name:'rendering_provider',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
      { 
        label:'Plan',
        name:'payer',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
        params:{
          response:'detailed',
          self_pay_required: true,
          ipms:true,
          plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
        
      },
    { 
        label:'Location',
        name:'location',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
    },
    {
      type:'combo',
      name:'dates',
      label:'Submitted Date',
      fields:{
        from_date:{name:'submitted_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Submitted Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'submitted_date_to',value : this.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Submitted Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
        type:'lookup',
        name:'claim_status',
        label:'Claim Status',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        api : {
          multiple : true,
        }
    },
    {
      type:'lookup',
      name:'response_claim_status',
      label:'CLM Response Status',
      options: [],
      lookupUrl:'GET_ERA_CLAIM_RESPONSE_STATUS_URL'
    },
    { 
      label:'Submitted By',
      name:'submitted_by',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      any_date_required:false,
      params:{
        
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
        
    },
    { 
        label:'Billing Provider Group',
        name:'billing_provider_group_id',
        model:'id',
        value:null,
        type:'lookup',
        options: [],
        lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
        any_date_required:false,
        params:{
          provider_group_type : 'billing',
          all : true,
          sort : 'asc',
        },
    },
    {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
    {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getFPARFinancialReportFilters(){
    let url = api_params.GET_FPAR_FINANCIAL_REPORT_URL;
    let fields = [
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_from',value : this.getCurrentMonthStart(), validators : {
            required : true
          },label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'dos_to',value : this.getCurrentMonthEnd(),validators : {
            required : true
          },label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
        is_Group_Required:true
      },
    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
  getPatientActiveAdmissionReportFilters(){
    let url = api_params.GET_PATIENT_ACTIVE_ADMISSION_REPORT_URL;
    let fields = [
     { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        required:true,
        params:{
          response : 'detailed',
          all : true
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true

        }
        
      },
      { label:'Date',name:'date',type:'datepicker',validators : {required : true},value : this.getToday()},

    ];
    let searchFormData = {
        url : url,
        fields : fields
    }
    return searchFormData;
  }
}