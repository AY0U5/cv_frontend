import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';

export interface SearchProfile {
  target_titles?: string[];
  skills?: string[];
  languages?: string[];
  locations?: string[];
  employment_types?: string[];
  sectors?: string[];
  excluded_keywords?: string[];
  excluded_companies?: string[];
  preferred_companies?: string[];
  remote_preference?: string | null;
  experience_level?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  currency?: string | null;
  extra?: Record<string, any>;
  additional_info?: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly baseUrl = `${environment.apiUrl}api/profile`;

  constructor(private http: HttpClient) {}

  getProfile(): Observable<SearchProfile> {
    return this.http.get<SearchProfile>(this.baseUrl);
  }

  /** PUT is upsert — creates or updates the profile in a single call */
  saveProfile(profile: SearchProfile): Observable<SearchProfile> {
    return this.http.put<SearchProfile>(this.baseUrl, profile);
  }

  deleteProfile(): Observable<void> {
    return this.http.delete<void>(this.baseUrl);
  }
}
