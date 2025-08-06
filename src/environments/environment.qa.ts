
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
  production: true,
  BASE_URL:  'https://api-dev2.ethizo.com/',   //QA For Now
  //BASE_URL:  'https://api-qa.carecinch.com/',   
  APP_URL:  'https://ethizo-qa.carecinch.com/',
  name : 'qa',
  appName: 'EMRPMS',
  version : '6.0.2',
  pinCodeWindowTimeOut : 1800000, //30 minutes
  ACUANT_SUBSCRIPTION_ID : 'f061aff8-54f5-4558-9e47-c1397521816e',
  versionCheckTimeOut : 60000,    // 30 seconds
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