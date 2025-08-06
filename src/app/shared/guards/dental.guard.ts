import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ShareDataService } from '../services';

@Injectable({
  providedIn: 'root'
})


export class DentalGuard implements CanActivate {

  isdentalEnableSubscription;
  isDental=false;
  constructor(private shareData: ShareDataService, private router: Router) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
      this.subscribeDentalPracticeStatus();
      if(this.isDental){
        return true;
      }
      this.router.navigate(['/dashboard']);
      return false;
  }

  subscribeDentalPracticeStatus(){
    if(!this.isdentalEnableSubscription){
        this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
          this.isDental = dentalStatus;
        });
    }
  }
}
