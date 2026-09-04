import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../../../environments/environments";
import {ResetPassword} from "../models/reset-password";
import {Register} from "../models/register";
import {SignResult} from "../models/sign-result";
import {ForgetResult} from "../models/forget-result";
import {ResetResult} from "../models/reset-result";

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}api/auth`;

  constructor(private http: HttpClient) {}

  signup(credentials: Register): Observable<SignResult> {
    return this.http.post<SignResult>(`${this.baseUrl}/signup`, credentials);
  }

  signin(credentials: Register): Observable<SignResult> {
    return this.http.post<SignResult>(`${this.baseUrl}/signin`, credentials);
  }

  getMe(): Observable<SignResult> {
    return this.http.get<SignResult>(`${this.baseUrl}/me`);
  }

  forgotPassword(email: string): Observable<ForgetResult> {
    return this.http.post<ForgetResult>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(payload: ResetPassword): Observable<ResetResult> {
    return this.http.post<ResetResult>(`${this.baseUrl}/reset-password`, payload);
  }
}
