import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private router: Router) { }
 
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
      let isAdmin  = JSON.parse(localStorage.getItem('is_admin'));
      let isPracticeAdmin  = JSON.parse(localStorage.getItem('is_practice_admin'));
      let current_practice_id  = localStorage.getItem('current_practice_id');
      let user_id  = localStorage.getItem('user_id');
  
      // if(((current_practice_id =='165') || ((current_practice_id =='1218') && (user_id == '99412' || user_id == '99424'))) && state.url.includes('batch/era-log')){
      //   return true;
      // }
      if(isAdmin || isPracticeAdmin){
        return true;
      }
      this.router.navigate(['/dashboard']);
      return false;
  }
}
