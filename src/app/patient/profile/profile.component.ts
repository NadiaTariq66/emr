import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit, OnDestroy {
  public profileTab = 'demographics';
  paramSubscription;
  constructor(public router: Router, private route : ActivatedRoute) { }

  ngOnInit() {
    //this.pid = this.localStore.get('pid');
    //this.pid = localStorage.getItem('pid');
    this.paramSubscription = this.route.parent.params.subscribe(param=>{
      this.pid = param.id;

    });
     this.modeParamSubscription = this.route.queryParamMap.subscribe(param=>{
      this.modeParam = param.get('mode');
     })
  }
  ngOnDestroy(){
    this.modeParamSubscription.unsubscribe();
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
  }
  pid : string;
  modeParam : string;
  modeParamSubscription;



}
