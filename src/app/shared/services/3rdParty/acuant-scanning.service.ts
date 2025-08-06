import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { api_params } from "../serviceUrls";
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AcuantService {

    constructor(private http:HttpClient) { 
        this.formatedResponseParams = new HttpParams();
        this.formatedResponseParams = this.formatedResponseParams.append('isformatedResponse', 'false');
    }
    AcuantConfigs = {
        acuant_acas_endpoint: "https://us.acas.acuant.net",
        acuant_assureid_endpoint: "https://us.assureid.acuant.net",
        acuant_frm_endpoint: "https://frm.acuant.net",
        acuant_id_endpoint: "https://services.assureid.net",
        acuant_id_password: "15^HQ7haLKO^tYsu",
        acuant_id_username: "acuant_user@ethizo.com",
        acuant_liveness_endpoint: "https://preview.passlive.acuant.net",
        acuant_med_endpoint: "https://medicscan.acuant.net",
        acuant_mediscan_endpoint: "https://medicscan.acuant.net/",
        acuant_ozone_endpoint: "https://ozone.acuant.net",
        acuant_passive_liveness_endpoint: "https://us.passlive.acuant.net",
        acuant_passive_password: "",
        acuant_passive_subscriptionId: "",
        acuant_passive_username: "",
        acuant_subscription_id : 'f061aff8-54f5-4558-9e47-c1397521816e'
    }
    formatedResponseParams: HttpParams;
    getBase64AuthToken(){
        return btoa(this.AcuantConfigs.acuant_id_username + ':' + this.AcuantConfigs.acuant_id_password);
    }
    createDocumentInstance() {
        let headers = new HttpHeaders({
        'Authorization': this.getBase64AuthToken(),
        'Content-Type': 'application/json',
        'Accept':'application/json' });
        let body = {
            "AuthenticationSensitivity": 0, 
            "ClassificationMode": 0, 
            "Device": {"HasContactlessChipReader": false,"HasMagneticStripeReader": false,"SerialNumber": "xxx", "Type": {"Manufacturer": "xxx", "Model": "xxx",  "SensorType": 0 } },
            "ImageCroppingExpectedSize": 0,
            "ImageCroppingMode": 3, 
            "ManualDocumentType": null, 
            "ProcessMode": 0, "SubscriptionId": this.AcuantConfigs.acuant_subscription_id 
        }
        return this.http.post(this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/Instance',body,{ headers: headers,params:this.formatedResponseParams});
    }
    uploadImageOnAcuantInstance(instanceID,blobData,imageSide=0) {
        let postImageURL = this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/'+ instanceID + '/Image?side='+imageSide+'&light=0&metrics=true';
        let headers = new HttpHeaders({
          'Authorization': this.getBase64AuthToken()
        });

        return this.http.post(postImageURL,blobData,{ headers: headers,params:this.formatedResponseParams});
    }
    getDocumentFromInstanceID(instanceID){
        let headers = new HttpHeaders({
            'Authorization': this.getBase64AuthToken(),
            'Content-Type': 'application/json',
            'Accept':'application/json' 
        });
        let apiURL = this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/'+ instanceID;
        return this.http.get(apiURL,{ headers: headers,params:this.formatedResponseParams});
    }
    getImageFromDocumentInstance(instanceID){
        let headers = new HttpHeaders({
            'Authorization': this.getBase64AuthToken(),
            'Content-Type': 'application/json',
            'Accept':'application/json' 
        });
        let apiURL = this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/'+ instanceID + '/Field/Image?key=Photo';
        return this.http.get(apiURL,{ headers: headers,params:this.formatedResponseParams,responseType:'blob'});
    }
    deleteInstance(instanceID) {
        let headers = new HttpHeaders({
          'Authorization': this.getBase64AuthToken()
        });
        return this.http.delete(this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/'+ instanceID,{ headers: headers,params:this.formatedResponseParams});
    }
    getImageQualityMetric(instanceId,side) {
        let headers = new HttpHeaders({
              'Authorization': 'Basic ' + this.getBase64AuthToken(),
              'Accept': 'application/json',
              'Content-Type': 'application/json', 
        });
        return this.http.get(this.AcuantConfigs.acuant_id_endpoint + '/AssureIDService/Document/'+ instanceId + '/Image/Metrics?side='+side+'&light=0',{ headers: headers,params:this.formatedResponseParams});
    }
    scanMedicalCardData(instanceId) {
        let headers = new HttpHeaders({
            'Authorization': 'Basic ' + this.getBase64AuthToken(),
            'Accept': 'application/json',
            'Content-Type': 'application/json' 
        });
        return this.http.get(this.AcuantConfigs.acuant_mediscan_endpoint + 'api/v1/MedicalCard?subscriptionId='+ this.AcuantConfigs.acuant_subscription_id + '&instanceId=' + instanceId,{ headers: headers,params:this.formatedResponseParams});
    }

}