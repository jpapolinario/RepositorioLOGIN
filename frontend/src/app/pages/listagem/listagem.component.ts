import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

export interface UsuarioItem {
  id: number;
  nome: string;
  email: string;
}

@Component({
  selector: 'app-listagem',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './listagem.component.html',
  styleUrl: './listagem.component.css'
})
export class ListagemComponent implements OnInit {
  usuarios: UsuarioItem[] = [];
  carregando = false;
  erro = '';
  mensagem = '';

  usuarioEditandoId: number | null = null;
  editForm = {
    nome: '',
    email: '',
    senha: ''
  }

  constructor(private http: HttpClient, private router: Router) { }

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.carregando = true;
    this.erro = '';

    this.http
      .get<UsuarioItem[]>('http://localhost:8080/api/usuarios')
      .subscribe({
        next: (dados) => {
          this.usuarios = dados;
          this.carregando = false;
        },
        error: () => {
          this.erro = 'Não foi possível carregar os usuários.';
          this.carregando = false;
        }
      });
  }

  iniciarEdicao(usuario: UsuarioItem): void {
    this.erro = '';
    this.mensagem = '';
    this.usuarioEditandoId = usuario.id;
    this.editForm = {
      nome: usuario.nome,
      email: usuario.email,
      senha: ''
    };
  }

  cancelarEdicao(): void {
    this.usuarioEditandoId = null;
    this.editForm = { nome: '', email: '', senha: '' };
  }

  salvarEdicao(): void {
    if (this.usuarioEditandoId === null) {
      return;
    }

    this.erro = '';
    this.mensagem = '';

    const payload: { nome: string; email: string; senha?: string } = {
      nome: this.editForm.nome.trim(),
      email: this.editForm.email.trim()
    };

    if (this.editForm.senha.trim()) {
      payload.senha = this.editForm.senha.trim();
    }

    this.http
      .put<UsuarioItem>(
        `http://localhost:8080/api/usuarios/${this.usuarioEditandoId}`, payload
      )
      .subscribe({
        next: (atualizado) => {
          this.usuarios = this.usuarios.map((u) =>
            u.id === atualizado.id ? atualizado : u
          );
          this.mensagem = 'Usuário atualizado com sucesso!';
          this.cancelarEdicao();
        },
        error: (err) => {
          this.erro = typeof err.error === 'string'
            ? err.error
            : 'Não foi possível atualizar o usuário.'
        }
      });
  }

  excluirUsuario(id: number): void {
    this.erro = '';

    this.http
      .delete(`http://localhost:8080/api/usuarios/${id}`, { responseType: 'text' })
      .subscribe({
        next: () => {
          this.usuarios = this.usuarios.filter((u) => u.id !== id);
        },
        error: (err) => {
          this.erro = typeof err.error === 'string'
            ? err.error
            : 'Não foi possível excluir o usuário.';
        }
      });
  }

  sair(): void {
    sessionStorage.removeItem('usuarioLogado');
    this.router.navigate(['/login']);
  }

}
