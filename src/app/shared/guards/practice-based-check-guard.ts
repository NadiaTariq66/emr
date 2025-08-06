import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PracticeBasedCheckGuard implements CanActivate {
  constructor(private router: Router) { }
 
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
      let current_practice_id  = localStorage.getItem('current_practice_id');
      if((current_practice_id =='108' || current_practice_id =='165' || current_practice_id =='387') && state.url.includes('file-maintainance')){
        return true;
      }
      this.router.navigate(['/dashboard']);
      return false;
  }
}
