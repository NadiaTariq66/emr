import { Injectable } from '@angular/core';
import {  ActivatedRouteSnapshot, RouterStateSnapshot, CanLoad, Route, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoadGuard implements CanLoad {
  constructor(private router:Router){}
  canLoad(route:Route){
    let url = `/${route.path}`;
    if(localStorage.getItem('access_token')!=null){
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
  
} 
