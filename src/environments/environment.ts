// This file can be replaced during build by using the `fileReplacements` array.
// `ng build ---prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.


// Frontend Details for PMS 
// Dev 		https://pms-v2.carecinch.com/
// QA 			https://ethizo-qa.carecinch.com/
// Staging 	https://ethizo-staging.carecinch.com/

// Backend URLs
// DEV 		https://api-dev2.carecinch.com/
// QA 			https://api-qa.carecinch.com/
// Staging 	https://api-staging.carecinch.com/
// Production 	https://api.carecinch.com/


export const environment = {
  production: false,
  //API_HOST: 'https://api.carecinch.com/',
  //  BASE_URL: 'https://pms.carecinch.com/',
 //   BASE_URL:  'https://api-pms.carecinch.com/',
  BASE_URL:  'https://api-dev2.ethizo.com/',
  // BASE_URL:  'http://localhost/pms-api/',
  //BASE_URL: 'https://api-alpha.ethizo.com/',
  // BASE_URL:  'https://api-pms.carecinch.com/',
  //BASE_URL:  'https://api-bravo.carecinch.com/', //Bravol Base Url
  APP_URL:  'https://pms-v2.carecinch.com/',
  appName: 'EMRPMS',
  name :'local',
  version : '6.0.2',
  pinCodeWindowTimeOut : 1800000, //30 minutes
  ACUANT_SUBSCRIPTION_ID : 'f061aff8-54f5-4558-9e47-c1397521816e',
  versionCheckTimeOut : 60000,    // 6 seconds
  EHR_BASE_URL: 'https://ehr-dev2.ethizo.com/',
  pusher: {
    key: 'de929d2ab21b40f8b369',
    cluster: 'us3',
  }
};

export const pagination_setting = {
  page :  1 ,
  limit : 10 ,
  maxSize : 5,
  rotate : true,
  ellipses : false,
  boundaryLinks : true,
  currentPage:1,
  collectionSize:0,
  limit30:30,
  limit50:50,
  limit20:20
};
  



/*
 * In development mode, to ignore zone related error stack frames such as
 * `zone.run`, `zoneDelegate.invokeTask` for easier debugging, you can
 * import the following file, but please comment it out in production mode
 * because it will have performance impact when throw error
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
