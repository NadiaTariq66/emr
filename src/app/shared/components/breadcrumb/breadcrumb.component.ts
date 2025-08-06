import { Component, Output,EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter,map } from 'rxjs/operators';
import { ShareDataService } from '../../services/share-data/share-data.service';

@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent implements OnDestroy {
  breadcrumbs: Array<Object>;
  paramSubscription;
  routeSubscription;
  modeParamSubscription;
  qParams = {queryParams:{}};
  modeParam;
  pid = "";
 // @Output() sendBreadCrumbsArr: EventEmitter<any> =   new EventEmitter();
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sharedService : ShareDataService
  ) {
    this.paramSubscription = this.route.params.subscribe(param=>{
      this.pid = param.id;
      
    });
    this.modeParamSubscription = this.route.queryParamMap.subscribe(param=>{
      this.modeParam = param.get('mode');
      this.qParams = {queryParams:{}};
      if(param && param.keys){
        for(let i=0;i<param.keys.length;i++){
          this.qParams.queryParams[param.keys[i]] = param.get(param.keys[i]);
        }
      }
     })
    this.routeSubscription = this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event) => {
      this.breadcrumbs = [];
      let currentRoute = this.route.root,
      url = '';
      do {
        const childrenRoutes = currentRoute.children;
        currentRoute = null;
        childrenRoutes.forEach(route => {
          if (route.snapshot && route.outlet === 'primary') {
            const routeSnapshot = route.snapshot;
            url += '/' + routeSnapshot.url.map(segment => segment.path).join('/');

            if(url.indexOf('patient/')>0){
              var patientID = url.split('patient/');
              if(patientID[1]){
                var id : string = patientID[1];
                var newID = id.split('/');
                if(isNaN(parseInt(newID[0]))){
                  this.pid = "";

                }else{
                  this.pid = newID[0];

                }
              }
            }else{
              this.pid = "";
            }
            this.breadcrumbs.push({
              label: route.snapshot.data,
              url:   url
            });
            currentRoute = route;
          }
        });
      } while (currentRoute);
    //  console.log('BARR:',this.breadcrumbs , this.pid , event);
     var lastUrl : string = event['url'];
     lastUrl = lastUrl.split('?')[0];
     if(this.pid!=""&&this.pid){
      let activePatient = {
        breadCrumbs:this.breadcrumbs,
        pid: this.pid,
        lastVisitedUrl:lastUrl,
        queryParams : this.qParams

      }
      // console.log('Reset Bread crumbs:',activePatient);
      this.sharedService.resetBreadCrumbs(activePatient, true);
     }else{
      // console.log('bc:',this.breadcrumbs);
      // console.log('current bc:',currentRoute);
      // console.log('event bc:',event);
      let activeTab = {
        breadCrumbs:this.breadcrumbs,
        key: this.breadcrumbs[0]['label']['title'] ,
        lastVisitedUrl:lastUrl,
        queryParams : this.qParams

      }
      // console.log('Reset Bread crumbs Tab:',activeTab);

      this.sharedService.resetBreadCrumbs(activeTab);

     }
     
      //this.sendBreadCrumbsArr.emit(this.breadcrumbs);
    });
  }
  ngOnDestroy(){
    this.routeSubscription.unsubscribe();
    this.paramSubscription.unsubscribe();
    this.modeParamSubscription.unsubscribe();

  }
}
