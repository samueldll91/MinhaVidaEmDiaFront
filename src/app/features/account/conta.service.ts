import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContaService {
  private readonly http = inject(HttpClient);

  // Apaga a conta e todos os dados. Pede a senha de novo, porque não tem volta.
  excluir(senha: string): Observable<void> {
    return this.http.post<void>('/api/conta/excluir', { senha });
  }
}
