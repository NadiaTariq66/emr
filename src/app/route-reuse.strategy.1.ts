import { ActivatedRouteSnapshot, RouteReuseStrategy, DetachedRouteHandle } from '@angular/router';
import * as _ from 'underscore';
import { ConstantPool } from '@angular/compiler/src/constant_pool';

export class CustomReuseStrategy implements RouteReuseStrategy {
  routesToCache: string[] = ['demographics', 'insurance'];
  storedRouteHandles = new Map<string, DetachedRouteHandle>();
  discardPrevious:boolean = false;

  // Decides if the route should be stored
  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    console.log("storage detach", localStorage.getItem('routes'));
    let bool:boolean;
     bool = this.routesToCache.indexOf(route.data["key"]) > -1;
    console.log("reuse should detach ---- ",route,this.getFromRoot(route),'params',route);
     return bool;
  }

  //Store the information for the route we're destructing
  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle)
  : void {
     this.storedRouteHandles.set(this.getFromRoot(route), handle);
    console.log("reuse store ---- ",this.getFromRoot(route),'params',route.queryParamMap.get('pid'));
  }

  //Return true if we have a stored route object for the next route
  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    console.log("reuse should attach ---- ",this.getFromRoot(route),'params',route.queryParamMap.get('pid'));
    let url = this.getFromRoot(route);
    let should = this.storedRouteHandles.has(url);
     return should;
  }

  //If we returned true in shouldAttach(), now return the actual route data for restoration
  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle {
    let url = this.getFromRoot(route);
     let handle = this.storedRouteHandles.get(url);
    console.log("reuse retrieve ---- ",this.getFromRoot(route),'params',route);
     return handle;
  }

  //Reuse the route if we're going to and from the same route
  shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    // console.log("reuse should reuse ---- future",future.queryParams,'this.storedRouteHandles',this.storedRouteHandles);
    if(future.queryParams && future.queryParams.discard){
      this.discardPrevious = true;
    }else{
      this.discardPrevious = false;
    }
    console.log("future -- this.discardPrevious -----",this.discardPrevious,'params', future.queryParams,"this.storedRouteHandles",this.storedRouteHandles);
    // this.storedRouteHandles.forEach((value: boolean, key: string) => {
    //   console.log('handle ---------------------------------------- ',key, value);
    // });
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
}

