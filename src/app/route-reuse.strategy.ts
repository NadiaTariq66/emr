import { ActivatedRouteSnapshot, RouteReuseStrategy, DetachedRouteHandle } from '@angular/router';
import * as _ from 'underscore';
export class CustomReuseStrategy implements RouteReuseStrategy {
  routesToCache: string[] = ['demographics', 'insurance',
  'professional/clean','professional/incomplete','professional/claim-files',
  'dental/clean','dental/incomplete','dental/claim-files',
  'clean','incomplete','claim-files',
  'patient-statements/pending','patient-statements/upload','patient-statements/submitted',
  'missing-responses-claims/dental','missing-responses-claims/professional',
  'rebill-required-claims/dental','rebill-required-claims/professional','rebill-required-claims/institutional',
  // 'denied-claims/dental','denied-claims/professional',
  'statements/pending', 'statements/upload', 'statements/submitted'];
  storedRouteHandles = new Map<string, DetachedRouteHandle>();
  resetRoutes:boolean = false;
  discardRoutes:any = [];
  
  // Decides if the route should be stored
  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    let bool:boolean = false;
    if(this.resetRoutes){
      this.storedRouteHandles = new Map<string, DetachedRouteHandle>();
      this.discardRoutes = <any>[];
    }else{
      let urlToDetach = this.getFromRoot(route);
      // console.log("urlToDetach",urlToDetach);
      if(this.routesToCache.indexOf(route.data["key"]) > -1){
        bool = true;
        let item = localStorage.getItem('discardRoutes');
        let discardAllCachesRoutes = localStorage.getItem('discardAllReusedRoutes');

        if(item!=''){
          this.discardRoutes = JSON.parse(item);

        }
        if(discardAllCachesRoutes && discardAllCachesRoutes == '1'){
          bool = false;
          this.discardAllReusedRoutes();
        }else if(this.discardRoutes){
          this.discardRoutes.forEach((obj,key) => {
            if(obj && obj.pid && obj.url){

            }else {
              if(urlToDetach.indexOf(obj) > -1){
                bool = false;
                this.discardRoutes.splice(key,1);
                if(this.discardRoutes==''){
                  this.discardRoutes = [];
                }
                localStorage.setItem('discardRoutes',JSON.stringify(this.discardRoutes));
              }
              this.storedRouteHandles.forEach((val,url) => {
                if(url.indexOf(obj) > -1){
                  this.storedRouteHandles.delete(url);
                }
              });
            }
            
          });
        }
      }
      bool = this.routesToCache.indexOf(route.data["key"]) > -1 && bool;
    }
    // console.log("this.discardRoutes -- detach --",bool," this.discardRoutes",this.discardRoutes, 'handles', this.storedRouteHandles);
    return bool;
  }

  //Store the information for the route we're destructing
  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle)
  : void {
     this.storedRouteHandles.set(this.getFromRoot(route), handle);
  }

  //Return true if we have a stored route object for the next route
  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    let url = this.getFromRoot(route);
    let should = this.storedRouteHandles.has(url);
    



    let item = localStorage.getItem('discardRoutes');
    let discardAllCachesRoutes = localStorage.getItem('discardAllReusedRoutes');
    if(discardAllCachesRoutes && discardAllCachesRoutes == '1'){
      should = false;
      this.discardAllReusedRoutes();
    }else if(item!=''){
      if(should){
        this.discardRoutes = JSON.parse(item);
        if(this.discardRoutes){
          for(let i in this.discardRoutes){
            console.log('Diss:',i,this.discardRoutes);
          }
          this.discardRoutes.forEach((obj,key) => {
            if(obj && obj.pid && obj.url){

            }else {
              if(url.indexOf(obj) > -1){
                this.discardRoutes.splice(key,1);
                if(this.discardRoutes==''){
                  this.discardRoutes = [];
                }
                localStorage.setItem('discardRoutes',JSON.stringify(this.discardRoutes));
              }
              this.storedRouteHandles.forEach((val,newUrl) => {
                if(newUrl.indexOf(obj) > -1){
                  this.storedRouteHandles.delete(newUrl);
                  should= false;
                }
              });
            }
            
          });
        }
      }
    }
    return should;
  }

  //If we returned true in shouldAttach(), now return the actual route data for restoration
  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle {
    let url = this.getFromRoot(route);
    if(url == '' || url == 'login'){
      this.resetRoutes = true;
    }else{
      this.resetRoutes = false;
      return this.storedRouteHandles.get(url);
    }
  }

  //Reuse the route if we're going to and from the same route
  shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    if(future.queryParams && future.queryParams.discard){
      this.resetRoutes = true;
    }else{
      this.resetRoutes = false;
    }
    return future.routeConfig === curr.routeConfig && future.params.id == curr.params.id;
  }
  private getFromRoot(route: ActivatedRouteSnapshot) {
    var id;
    const path = _.chain(route.pathFromRoot).map((child: ActivatedRouteSnapshot) => {
      if(child.params.id){
        id = child.params.id;
      }
      return !_.isNull(child.routeConfig) ? child.routeConfig.path : null;
    }).compact().join('/').value();
    let finalPath = path.replace(":id",id);
    return finalPath;
  }
  discardAllReusedRoutes(){
    this.storedRouteHandles.clear();
    this.discardRoutes = [];
    localStorage.removeItem('discardRoutes');
    localStorage.removeItem('discardAllReusedRoutes');
  }
}

