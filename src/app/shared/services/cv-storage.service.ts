import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../../../environments/environments";

@Injectable({
  providedIn: 'root'
})
export class CvStorageService {
  private readonly baseUrl = `${environment.apiUrl}api`;

  constructor(private http: HttpClient) {}

  // --- CVs ---
  getCvs(): Observable<any> {
    return this.http.get(`${this.baseUrl}/cvs`);
  }

  getCvById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/cvs/${id}`);
  }

  getCvDownloadUrl(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/cvs/${id}/download`);
  }

  deleteCv(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/cvs/${id}`);
  }

  // --- Lettres ---
  getLetters(): Observable<any> {
    return this.http.get(`${this.baseUrl}/letters`);
  }

  getLetterById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/letters/${id}`);
  }

  getLetterDownloadUrl(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/letters/${id}/download`);
  }

  deleteLetter(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/letters/${id}`);
  }
}
