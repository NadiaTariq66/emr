import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../../services/serviceUrls";
import { map } from 'rxjs/operators';



@Injectable({
  providedIn: 'root',
})
export class PatientService {

  constructor(private http:HttpClient) { }
  private unsavedForms : Array<object>=[];

  getpatientListing(obj,return_array = false){
    if(return_array){
      return this.http.get(api_params.GET_SEARCH_PATIENTS_URL , obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(api_params.GET_SEARCH_PATIENTS_URL,obj);
    }
  }
  updatePatientData(obj){
    return this.http.post(api_params.UPDATE_PATIENT_DATA_URL,obj);

  }
  getPatientSummary(obj){
    return this.http.get(api_params.GET_PATIENT_SUMMARY , obj);
  }
  getPatientFollowUpNoteForTooltip(obj){
    return this.http.get(api_params.GET_PATIENT_FOLLOW_UP_NOTES_FOR_TOOLTIP_URL , obj);
  }
  DeletePatientAlert(obj){
    return this.http.post(api_params.GET_PATIENT_ALERT_DELETE_URL , obj);
}
  getDemographicsData(obj){
    return this.http.get(api_params.GET_DEMOGRAPHICS_DATA_URL , obj);
  }
  getProviderListing(obj){
    return this.http.get(api_params.GET_PROVIDERS_LISTING_URL , obj);

  }
  getReferringProviderListing(obj){
    return this.http.get(api_params.GET_REFERRING_PROVIDERS_LOOKUP_URL , obj);

  }
 
  saveDemograhics(obj){
    return this.http.post(api_params.SAVE_DEMOGRAPHICS_URL , obj);
  }

  markInactivePatient(obj){
    return this.http.post(api_params.PATIENT_INACTIVATE_URL , obj);

  }
  markActivePatient(obj){
    return this.http.post(api_params.PATIENT_ACTIVATE_URL , obj);
    
  }
  searchPatientIfExist(obj){
    return this.http.post(api_params.SEARCH_PATIENT_IFEXIST_URL , obj);
  }
  addPatient(obj){
    return this.http.post(api_params.ADD_PATIENT_URL , obj);
  }
  addPatientPortalAccess(obj){
    return this.http.post(api_params.ADD_PATIENT_PORTAL_ACCESS, obj);
  }
  createNewUserForPatient(obj){
    return this.http.post(api_params.CREATE_NEW_USER_FOR_PATIENT,obj);
  }
  validateMobileNumber(obj){
    return this.http.get(api_params.VALIDATE_MOBILE_NUMBER_URL , obj);
  }
  
  // This will maintain the Forms statuses which have some unsaved changes 
  setUnsavedFormStatus(obj){
    var count = 0;
    for(let i = 0 ; i < this.unsavedForms.length ; i++){
      if( this.unsavedForms[i]['form'] == obj.form){
        count++;
        break;
      }
    }
    if(count==0){
      this.unsavedForms.push(obj);
    }
  }
  getUnsavedFormStatus(){
    return this.unsavedForms;
  }

  // Insurance Module Services
    getInsuranceListing(obj){
      return this.http.get(api_params.GET_INSURANCE_LISTING , obj);
    }
    getInsuranceData(obj){
      return this.http.get(api_params.GET_INSURANCE_DATA_URL , obj);
    }
    getInsuranceTypes(obj = {}){
      return this.http.get(api_params.GET_INSURANCE_TYPES_URL,obj);
    }
    saveInsurance(obj){
      return this.http.post(api_params.SAVE_INSURANCE_URL , obj);
    }
    savePatientSelfPay(obj){
      return this.http.post(api_params.PATIENT_SELF_PAY_URL , obj);
    }
    getCompaniesList(obj){
      return this.http.get(api_params.GET_INSURANCE_COMPANIES_URL , obj);
    }
    uploadAttachment(obj,queryParams = {}){
      return this.http.post(api_params.UPLOAD_ATTACHMENT_URL , obj,queryParams);
    }
    getEligibilityHistoryList(obj){
      return this.http.get(api_params.GET_ELIGIBILITY_HISTORIES_URL , obj);
    }
    getEligibilityHistory(obj){
      return this.http.get(api_params.GET_ELIGIBILITY_HISTORY_URL , obj);
    }
    checkEligibility(obj){
      return this.http.get(api_params.CHECK_ELIGIBILITY_HISTORY_URL , obj);
    }
    getPlanListLookup(obj){
      return this.http.get(api_params.INSURANCE_LOOKUP_URL , obj);
    }
    savePlanAddress(obj){
      return this.http.post(api_params.SAVE_PLAN_ADDRESS , obj);
    }
    getPlanAddressList(obj){
      return this.http.get(api_params.GET_PLAN_ADDRESS_LOOKUP_URL , obj);
    }
    getPlanAddress(obj){
      return this.http.get(api_params.GET_PLAN_ADDRESS_URL , obj);
    }
    savePreviousAddress(obj){
      return this.http.post(api_params.SAVE_PREVIOUS_ADDRESS , obj);
    }
    deletePreviousAddress(obj){
      return this.http.post(api_params.DELETE_PREVIOUS_ADDRESS , obj);
    }
    getPreviousAddressList(obj){
      return this.http.get(api_params.GET_PREVIOUS_ADDRESS_LIST , obj);
    }
    getInsuranceLookup(obj){
      return this.http.get(api_params.GET_INSURANCE_LOOKUP_URL , obj);
    }
    getPatientEsuperBillAndChargesCount(obj){
      return this.http.get(api_params.GET_ESUPERBILL_AND_CHARGES_COUNT_URL , obj);
    }
    getPatientAdmissionDateList(obj){
      return this.http.get(api_params.GET_PATIENT_ADMISSION_DATE_URL , obj);
    }
    getAdmissionSettings(obj){
      return this.http.get(api_params.GET_PATIENT_ADMISSION_SETTINGS_URL , obj);
    }
    saveAdmission(obj){
      return this.http.post(api_params.SAVE_PATIENT_ADMISSIONS_URL , obj);
    }
    getPatientsInsurancesList(obj){
      return this.http.get(api_params.GET_PATIENTS_INSURANCES_LISTING_URL , obj);
    }
    updatePatientsInsuranceStatus(obj){
      return this.http.get(api_params.UPDATE_PATIENTS_INSURANCES_STATUS_URL , obj);
    }
    uplaoadPatientDocuments(obj){
      return this.http.post(api_params.UPLOAD_PATIENT_DOCUMENTS_URL,obj);
    }
    getPatientDocuments(obj){
      return this.http.get(api_params.GET_PATIENT_DOCUMENTS_URL,obj);
    }
    getPatientSelfPayStatus(obj){
      return this.http.get(api_params.GET_PATIENT_SELF_PAY_STATUS,obj);
    }
    getSocialHistory(obj){
      return this.http.get(api_params.GET_DEMOGRAPHICS_SOCIAL_HSITORY_URL,obj);
    }
    getPatientLWithClaimNoSearch(obj,return_array = false){
      if(return_array){
        return this.http.get(api_params.GET_CLAIM_NO_SEARCH_PATIENTS_URL , obj).pipe(
          map(response => response['response']['data'])
        );
      }else{
        return this.http.get(api_params.GET_CLAIM_NO_SEARCH_PATIENTS_URL,obj);
      }
    }
    savePatientOtherDates(obj){
      return this.http.post(api_params.SAVE_PATIENTS_OTHER_DATES_URL,obj);
    }
    getPatientOtherDates(obj){
      return this.http.get(api_params.GET_PATIENTS_OTHER_DATES_URL,obj);
    }
    markFamilyplanningOnly(obj){
      return this.http.post(api_params.MARK_FAMILY_PLANNING_ONLY_URL,obj);
    }
    getPccInsurances(obj){
      return this.http.get(api_params.GET_PCC_INSURANCES_URL , obj);
    }
    deletePatientInsurance(obj){
      return this.http.get(api_params.DELETE_PATIENTS_INSURANCE_URL,obj);
    }
    getFacesheetPatients(obj){
      return this.http.get(api_params.GET_FACESHEET_PATIENTS_URL , obj);
    }
    getEmergencyAccessMetaData(obj){
      return this.http.get(api_params.GET_EMERGENCY_ACCESS_META_DATA_URL , obj);
    }
    saveEmergencyAccessMetaData(obj){
      return this.http.post(api_params.SAVE_EMERGENCY_ACCESS_DATA_URL , obj);
    }
    getConsentCategoryData(obj){
      return this.http.get(api_params.GET_CONSENT_CATEGORY_URL , obj);
    }
    savePatientAcoProgram(obj){
      return this.http.post(api_params.SAVE_PATIENT_ACO_PROGRAM_URL , obj);
    }
    updatePatientAcoStatus(obj){
      return this.http.post(api_params.UPDATE_PATIENT_ACO_STATUS_URL , obj);
    }
    getPatientDocCategories(obj){
      return this.http.get(api_params.GET_PATIENT_DOCUMENTS_CATEGORIES_URL , obj);
    }
    deletePatientDocument(obj){
      return this.http.post(api_params.DELETE_PATIENT_DOCUMENTS_URL , obj);
    }
}
