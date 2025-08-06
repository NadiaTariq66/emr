declare const Pusher: any;
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ShareDataService } from './share-data/share-data.service';


@Injectable({
  providedIn: 'root'
})
export class PusherService {

  pusher: any;
  channel: any;
  constructor(private http: HttpClient,private shareData : ShareDataService) {
    let userData = localStorage.getItem('logged_user_data');
    let org_configs = this.shareData.getOrganizationConfigs();
    let pusherSet = environment.pusher;
    if(org_configs && org_configs['pusher_settings']){
      pusherSet =  org_configs['pusher_settings'];
    }
    this.pusher = new Pusher(pusherSet.key, {
      cluster: pusherSet.cluster,
      encrypted: true
    });
    if(userData && userData!='') {
      this.channel = this.pusher.subscribe(JSON.parse(userData)['uuid']);
    }
    
  }
}
