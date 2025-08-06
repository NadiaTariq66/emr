import { Component, OnInit, OnDestroy } from '@angular/core';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-simple-layout',
  templateUrl: './simple-layout.component.html',
  styleUrls: ['./simple-layout.component.css']
})
export class SimpleLayoutComponent implements OnInit , OnDestroy {

  private loaderSubjectSubscription:any;
  loader:any = 'hide';
  
  constructor(
    private ShareData: ShareDataService ,
  ) { }

  ngOnInit() {
    this.loaderSubjectSubscription = this.ShareData.loaderSubject.subscribe(data=>{
      //console.log('Loader Subscription:',data);
      this.loader = data;
    });
  }
  ngOnDestroy(){
    if(this.loaderSubjectSubscription){
      this.loaderSubjectSubscription.unsubscribe();
    }
  }

}
