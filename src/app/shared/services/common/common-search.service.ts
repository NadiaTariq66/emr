import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../../services/serviceUrls";
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CommonSearchService {
  constructor(private http:HttpClient) { }
  searchItem(obj,httpRequest='GET'){
    let searchUrl = obj.url !==''?obj.url:api_params.PATIENT_SEARCH_URL;
    if(httpRequest=='GET'){
      return this.http.get(searchUrl ,{params:obj.params});
    }else if(httpRequest=='POST'){
      return this.http.post(searchUrl ,obj.params);
    }
  }
  getLookupList(obj){
    return this.http.get(api_params[obj.url] ,{params:obj.params});
  }
}
