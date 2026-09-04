import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../../../environments/environments";
import {GenerateCv} from "../models/generate-cv";
import {GenerateLetter} from "../models/generate-letter";
import {GenerateCvResponse} from "../models/generate-cv-response";
import {GenerateLetterResponse} from "../models/generate-letter-response";

@Injectable({
  providedIn: 'root'
})
export class CvGeneratorService {
  private readonly baseUrl = `${environment.apiUrl}api`;

  constructor(private http: HttpClient) {}

  generateCv(payload: GenerateCv): Observable<GenerateCvResponse> {
    return this.http.post<GenerateCvResponse>(`${this.baseUrl}/generate-cv`, payload);
  }

  optimizeCv(payload: GenerateCv): Observable<any> {
    return this.http.post(`${this.baseUrl}/optimize-existing-cv`, payload);
  }

  generateLetter(payload: GenerateLetter): Observable<GenerateLetterResponse> {
    return this.http.post<GenerateLetterResponse>(`${this.baseUrl}/generate-letter`, payload);
  }
}
