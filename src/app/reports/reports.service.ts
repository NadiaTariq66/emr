import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
// import { api_params } from "../../services/serviceUrls";
import { map } from 'rxjs/operators';
import { api_params } from 'src/app/shared';


@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  constructor(private http:HttpClient) { }
  
  getPatientAgingReport(obj){
    return this.http.get(api_params.GET_PATIENT_AGING_REPORT , obj);
  }
  getPlanAgingReport(obj){
    return this.http.get(api_params.GET_PLAN_AGING_REPORT,obj);
  }
  getPlanAgingExcelReport(obj){
    return this.http.get(api_params.GET_PLAN_AGING_EXCEL_REPORT,obj);
  }
}