import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { Practice } from '../models/Practice';
import { ShareDataService, UserService } from '../services';

@Injectable({
  providedIn: 'root'
})


export class AuditLogGuard implements CanActivate {

  isAuditLogEnableSubscription;
  constructor(private shareData: ShareDataService, private router: Router,private userService : UserService,) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
      this.subscribeCurrentPractice();
     
      if(this.currentPractice){
        if(this.currentPractice['is_audit_log_enabled']){
          return true;
        }
        this.router.navigate(['/dashboard']);
        return false;
      }else{
        var paramObj = { params : {}};
        this.shareData.showHideLoader('show');
        return this.userService.getPracticeDetail(paramObj).pipe(map(res => {
          this.shareData.showHideLoader('hide');
          let response = res['response'];
          if(response && response['code'] == 0){
            if(response.data){
              let data = response.data;
              if(data['is_audit_log_enabled']){
                return true;
              }
              this.router.navigate(['/dashboard']);
              return false;
            }
          }
      }));
    }
      
  }

  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
    subscribeCurrentPractice(){
      this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
        this.currentPractice = currPractice;
      })
    }
}
