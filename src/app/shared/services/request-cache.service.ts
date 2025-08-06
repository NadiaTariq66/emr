import { Injectable, OnInit } from '@angular/core';
import { HttpRequest, HttpResponse } from '@angular/common/http';

const maxAge = 30000;

@Injectable({
  providedIn : 'root',
})
export class RequestCache  {

  cache:any;
  cacheStorage:any = {};

  initCache(){
    this.cache = new Map();
    this.cacheStorage = JSON.parse(localStorage.getItem('cacheStorage'));
    if(this.cacheStorage && this.cacheStorage != ''){
      Object.keys(this.cacheStorage).forEach((val) => {
        this.cache.set(val, this.cacheStorage[val]);
      });
    }else{
      this.cacheStorage = {}
    }
  }

  resetCache(){
    this.cache = new Map();
  }
  removeCacheItem(key){
    var deleted = this.cache.delete(key);
  }
  get(req: HttpRequest<any>): HttpResponse<any> | undefined {
    const url = req.urlWithParams;
    let cached = this.cache.get(url);
    if (!cached) {
        return undefined;
    }
    // const isExpired = cached.lastRead < (Date.now() - maxAge);
    // const expired = isExpired ? 'expired ' : '';
    return cached.response ? cached.response:cached;
  }

  put(req: HttpRequest<any>, response: HttpResponse<any>): void {
    const url = req.urlWithParams;
    const entry = { url, response, lastRead: Date.now() };
    this.cache.set(url, entry);
    this.cacheStorage[url] = entry;
    localStorage.setItem('cacheStorage', JSON.stringify(this.cacheStorage));
    // const expired = Date.now() - maxAge;
    // this.cache.forEach(expiredEntry => {
    //   if (expiredEntry.lastRead < expired) {
    //     this.cache.delete(expiredEntry.url);
    //   }
    // });
  }

  setLocalStorage(url, entry){
  
  }
}