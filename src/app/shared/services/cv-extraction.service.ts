import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../../../environments/environments";
import {ExtractedCv} from "../models/extracted-cv";

@Injectable({
  providedIn: 'root'
})
export class CvExtractionService {
  private readonly baseUrl = `${environment.apiUrl}api/extract-cv`;

  constructor(private http: HttpClient) {}

  extractCv(file: File, language?: string): Observable<ExtractedCv> {
    const formData = new FormData();
    formData.append('file', file);
    if (language) {
      formData.append('language', language);
    }
    return this.http.post<ExtractedCv>(this.baseUrl, formData);
  }
}
