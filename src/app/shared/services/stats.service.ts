import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../environments/environments";

@Injectable({
  providedIn: 'root'
})
export class StatsService {

  private readonly baseUrl = `${environment.apiUrl}api/`;

  constructor(
    private http: HttpClient
  ) {}

  getDashboardStats() {
    return this.http.get(this.baseUrl + 'dashboard');
  }
}
