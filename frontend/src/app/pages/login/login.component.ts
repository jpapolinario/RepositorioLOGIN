import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  mensagem = '';
  erro = '';

  // Senha -> 1 maiúscula, 1 minúscula, 1 número, 1 caractere especial, mín 8 dígitos
  private senhaRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.pattern(this.senhaRegex)]]
    });
  }

  campoInvalido(nomeCampo: 'email' | 'senha'): boolean {
    const campo = this.loginForm.get(nomeCampo);
    return !!(campo && campo.invalid && campo.touched);
  }

  temErro(nomeCampo: 'email' | 'senha', tipoErro: string): boolean {
    return !!this.loginForm.get(nomeCampo)?.hasError(tipoErro);
  }

  fazerLogin(): void {
    this.mensagem = '';
    this.erro = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // marca todos os campos como "tocados"
      return;
    }

    this.http
      .post(
        'http://localhost:8080/api/usuarios/login',
        this.loginForm.value,
        { responseType: 'text' }
      )
      .subscribe({
        next: () => {
          sessionStorage.setItem('usuarioLogado', 'true');
          this.router.navigate(['/listagem']);
        },
        error: (err) => {
          this.erro = typeof err.error === 'string'
            ? err.error
            : 'E-mail ou senha inválidos.';
        }
      });
  }
}
