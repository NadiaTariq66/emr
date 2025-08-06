import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ShareDataService } from '../services';

@Injectable({
  providedIn: 'root'
})


export class InstitutionalGuard implements CanActivate {

  isInstitutionalEnableSubscription;
  isInstitutional=false;
  constructor(private shareData: ShareDataService, private router: Router) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
      this.subscribeInstitutionalPracticeStatus();
      if(this.isInstitutional){
        return true;
      }
      this.router.navigate(['/dashboard']);
      return false;
  }

  subscribeInstitutionalPracticeStatus(){
    this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
      this.isInstitutional = institutionalStatus;
    });
  }
}
