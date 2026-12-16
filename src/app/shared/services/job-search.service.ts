import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../../../environments/environments";
import {Context} from "../models/context";
import {SearchJob} from "../models/search-job";
import {ApplyJob} from "../models/apply-job";

@Injectable({
  providedIn: 'root'
})
export class JobSearchService {
  private readonly baseUrl = `${environment.apiUrl}api/jobs`;
  private readonly dashboardJobsUrl = `${environment.apiUrl}api/dashboard/jobs`;

  constructor(private http: HttpClient) {}

  getDashboardJobs(limit = 20, offset = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset));
    return this.http.get(this.dashboardJobsUrl, { params });
  }

  getContext(payload: Context): Observable<any> {
    return this.http.post(`${this.baseUrl}/context`, payload);
  }

  searchJobs(searchParams: SearchJob): Observable<any> {
    return this.http.post(`${this.baseUrl}/search`, searchParams);
  }

  getSources(): Observable<any> {
    return this.http.get(`${this.baseUrl}/sources`);
  }

  getJobById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  applyToJob(id: string, payload?: ApplyJob): Observable<any> {
    return this.http.post(`${this.baseUrl}/${id}/apply`, payload || {});
  }

  getApplications(): Observable<any> {
    return this.http.get(`${this.baseUrl}/applications`);
  }

  getApplicationById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/applications/${id}`);
  }

  // --- Favoris ---
  saveFavorite(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/save`, {});
  }

  removeFavorite(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/save`);
  }

  getSavedJobs(): Observable<any> {
    return this.http.get(`${this.baseUrl}/saved`);
  }
}
