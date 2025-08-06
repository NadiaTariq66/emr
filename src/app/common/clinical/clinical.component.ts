import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-clinical',
  templateUrl: './clinical.component.html',
  styleUrls: ['./clinical.component.css']
})
export class ClinicalComponent implements OnInit {

  pid : string;
  modeParam : string;
  modeParamSubscription;

  constructor(
    public router: Router,
    private route : ActivatedRoute , 
  ) { }

  ngOnInit() {

    this.pid = localStorage.getItem('pid');
    this.modeParamSubscription = this.route.queryParamMap.subscribe(param=>{
     this.modeParam = param.get('mode');
    });
  }

  ngOnDestroy(){
    if(this.modeParamSubscription)
         this.modeParamSubscription.unsubscribe();
  }


}
