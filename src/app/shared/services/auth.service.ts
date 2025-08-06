import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../services/serviceUrls";


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http:HttpClient) { }

  loginUser(obj,qParams){
    return this.http.post(api_params.LOGIN_HOST_URL , obj,qParams);
  }
  logoutUser(){
    return this.http.get(api_params.LOGOUT_HOST_URL);
  }
  changePassword(obj){
    return this.http.post(api_params.CHANGE_PASSWORD_URL , obj);
  }
  verifyAccessToken(){
    return this.http.get(api_params.TOKEN_VERIFICATION_URL);
  }

  getUserProfile(obj){
    return this.http.get(api_params.GET_PROFILE_URL, obj);
  }
  resend2FAOTP(obj){
    return this.http.post(api_params.RESEND_TWO_FA_AUTH_URL,obj)
  }
  getOrganizationSettings(obj){
    return this.http.get(api_params.ORGANIZATION_SETTINGS_URL,obj)
  }
}
