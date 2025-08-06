import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../serviceUrls";
import { map } from '../../../../../node_modules/rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class CommonService {

  constructor(private http:HttpClient) { }
  

  //To create dynamic demographics form
  getDemographicsForm(obj:any = {}){
    return this.http.get(api_params.GET_DEMOGRAPHICS_FORM_URL,obj);
  }

  
  getCcmMetaList(obj){
    return this.http.get(api_params.GET_CCM_META_LIST , obj);
  }
  getPracticeListing(obj){
    return this.http.get(api_params.PRACTICE_LISTING_URL , obj);
  }
  getLocationListing(obj){
    return this.http.get(api_params.LOCATION_LISTING_URL , obj);
  }
  getServiceCategoryListing(obj){
    return this.http.get(api_params.SERVICE_CATEGORY_LISTING_URL , obj);
  }
  getIdiologies(obj:any = {}){
    return this.http.get(api_params.GET_IDIOLOGY_URL,obj);
  }
  //specialities
  getAllSpecialities(obj:any = {}){
    return this.http.get(api_params.GET_SPECIALITIES_URL , obj);
  }
  getUserSpecialities(data, searching:boolean = false){
    if(searching){
      return this.http.get(api_params.GET_USER_SPECIALITIES_URL , data).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(api_params.GET_USER_SPECIALITIES_URL , data);
    }
  }
  updateSpecialities(obj){
    return this.http.post(api_params.UPDATE_SELECTED_SPECIALITIES_URL , obj);
  }
  getStateList(obj:any = {}){
    return this.http.get(api_params.GET_STATES_LIST_URL,obj);
  }
  getCountryStateList(obj:any = {}){
    return this.http.get(api_params.GET_COUNTRY_STATES_LIST_URL,obj);
  }
  getUserInvitationDetails(obj){
    return this.http.get(api_params.GET_INVITATION_DETAILS_URL,obj);
  }
  updatePracticeProfile(obj){
    return this.http.post(api_params.UPDATE_PRACTICE_PROFILE_URL , obj);
  }
  updateInvitationData(obj){
    return this.http.post(api_params.UPDATE_INVITE_DATA_URL , obj);
  }
  getCityFromZip(obj){
    return this.http.get(api_params.GET_CITY_FROM_ZIP,obj);
  }
  getUserPermissions(obj){
    return this.http.get(api_params.GET_USER_PERMISSIONS_URL,obj);
  }
  getCountiesFromZipCityState(obj) {
    return this.http.get(api_params.GET_COUNTY_FROM_ZIP_CITY_STATE,obj);
  }
  getPracticeConfiguration(obj){
    return this.http.get(api_params.GET_PRACTICE_CONFIGURATION_URL , obj);
  }
}
