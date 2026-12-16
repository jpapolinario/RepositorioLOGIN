import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './cadastro-usuario.component.html',
  styleUrl: './cadastro.component.css'
})
export class CadastroComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  mensagem = '';
  erro = '';

  private readonly senhaForteRegex =
    /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/;

  cadastroForm = this.fb.group({
    nome: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.pattern(this.senhaForteRegex)]]
  });

  campoInvalido(nomeCampo: 'nome' | 'email' | 'senha'): boolean {
    const campo = this.cadastroForm.get(nomeCampo);
    return !!(campo && campo.invalid && campo.touched);
  }

  temErro(nomeCampo: 'nome' | 'email' | 'senha', tipoErro: string): boolean {
    return !!this.cadastroForm.get(nomeCampo)?.hasError(tipoErro);
  }

  enviarCadastro(): void {
    this.mensagem = '';
    this.erro = '';

    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();
      return;
    }

    this.http
      .post(
        'http://localhost:8080/api/usuarios/cadastrar',
        this.cadastroForm.value,
        { responseType: 'text' }
      )
      .subscribe({
        next: (resposta) => {
          this.mensagem = resposta;
          this.cadastroForm.reset();
        },
        error: (err) => {
          this.erro = typeof err.error === 'string'
            ? err.error
            : 'Erro ao cadastrar usuário.'
        }
      });
  }
}
