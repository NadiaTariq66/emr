import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-admission',
  templateUrl: './admission.component.html',
  styleUrls: ['./admission.component.css']
})
export class AdmissionComponent implements OnInit {
 public profileTab = 'demographics';
  paramSubscription;
  constructor(public router: Router, private route : ActivatedRoute) { }

  ngOnInit() {
    //this.pid = this.localStore.get('pid');
    //this.pid = localStorage.getItem('pid');
    this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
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
