import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

export interface UsuarioItem {
  id: number;
  nome: string;
  email: string;
  dataNascimento?: string | null;
  idade?: number | null;
  cpf?: string | null;
  sexo?: string | null;
  estadoCivil?: string | null;
  conjuge?: string | null;
  cep?: string | null;
  cidade?: string | null;
  estado?: string | null;
  endereco?: string | null;
  temNumero?: boolean | null;
  numeroCasa?: string | null;
  complemento?: string | null;
}

@Component({
  selector: 'app-listagem',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './listagem.component.html',
  styleUrl: './listagem.component.css'
})
export class ListagemComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  private readonly apiUrl = 'http://localhost:8080/api/usuarios';

  usuarios: UsuarioItem[] = [];
  usuarioSelecionado: UsuarioItem | null = null;
  editando = false;
  salvandoEdicao = false;
  carregando = false;
  erro = '';
  mensagem = '';

  private snapshotEdicao: Record<string, unknown> = {};

  edicaoForm = this.fb.group({
    nomeCompleto: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    dataNascimento: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}\/\d{4}$/)]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
    sexo: ['', [Validators.required]],
    estadoCivil: ['', [Validators.required]],
    conjuge: [''],
    cep: ['', [Validators.required, Validators.pattern(/^\d{5}-\d{3}$/)]],
    cidade: ['', [Validators.required]],
    estado: ['', [Validators.required]],
    endereco: ['', [Validators.required]],
    temNumero: [false],
    numeroCasa: [''],
    complemento: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.carregarUsuarios();

    this.edicaoForm.get('estadoCivil')?.valueChanges.subscribe((estadoCivil) => {
      this.aplicarValidacaoConjuge(estadoCivil ?? '');
    });

    this.edicaoForm.get('temNumero')?.valueChanges.subscribe((temNumero) => {
      this.aplicarValidacaoNumeroCasa(Boolean(temNumero));
    });
  }

  get ehCasadoEdicao(): boolean {
    const valor = (this.edicaoForm.get('estadoCivil')?.value ?? '').toLowerCase();
    return valor.includes('casad');
  }

  get casaTemNumeroEdicao(): boolean {
    return Boolean(this.edicaoForm.get('temNumero')?.value);
  }

  carregarUsuarios(): void {
    this.carregando = true;
    this.erro = '';

    this.http.get<UsuarioItem[]>(this.apiUrl).subscribe({
      next: (dados) => {
        this.usuarios = dados;
        this.carregando = false;

        if (this.usuarioSelecionado) {
          this.usuarioSelecionado =
            dados.find((u) => u.id === this.usuarioSelecionado?.id) ?? null;
        }
      },
      error: (err) => {
        this.erro =
          typeof err.error === 'string'
            ? err.error
            : 'Não foi possível carregar os usuários.';
        this.carregando = false;
      }
    });
  }

  abrirDetalhes(usuario: UsuarioItem): void {
    this.usuarioSelecionado = usuario;
    this.editando = false;
    this.mensagem = '';
    this.erro = '';
  }

  fecharDetalhes(): void {
    this.usuarioSelecionado = null;
    this.editando = false;
    this.salvandoEdicao = false;
    this.mensagem = '';
    this.erro = '';
  }

  iniciarEdicao(): void {
    if (!this.usuarioSelecionado) return;
    const u = this.usuarioSelecionado;

    this.mensagem = '';
    this.erro = '';
    this.editando = true;

    const temNumero = Boolean(u.temNumero);

    this.edicaoForm.reset({
      nomeCompleto: u.nome ?? '',
      email: u.email ?? '',
      dataNascimento: this.formatarDataParaInput(u.dataNascimento),
      cpf: this.formatarCpf(u.cpf),
      sexo: u.sexo ?? '',
      estadoCivil: u.estadoCivil ?? '',
      conjuge: u.conjuge ?? '',
      cep: this.formatarCep(u.cep),
      cidade: u.cidade ?? '',
      estado: u.estado ?? '',
      endereco: u.endereco ?? '',
      temNumero,
      numeroCasa: temNumero ? (u.numeroCasa ?? '') : '',
      complemento: u.complemento ?? ''
    });

    this.aplicarValidacaoConjuge(u.estadoCivil ?? '');
    this.aplicarValidacaoNumeroCasa(temNumero);

    this.snapshotEdicao = {
      nomeCompleto: (u.nome ?? '').trim(),
      email: (u.email ?? '').trim(),
      dataNascimento: (u.dataNascimento ?? '').split('T')[0],
      cpf: this.apenasDigitos(u.cpf ?? ''),
      sexo: (u.sexo ?? '').trim(),
      estadoCivil: (u.estadoCivil ?? '').trim(),
      conjuge: (u.conjuge ?? '').trim(),
      cep: this.apenasDigitos(u.cep ?? ''),
      cidade: (u.cidade ?? '').trim(),
      estado: (u.estado ?? '').trim(),
      endereco: (u.endereco ?? '').trim(),
      temNumero,
      numeroCasa: temNumero ? (u.numeroCasa ?? '').trim() : '',
      complemento: (u.complemento ?? '').trim()
    };
  }

  cancelarEdicao(): void {
    this.editando = false;
    this.erro = '';
  }

  salvarEdicaoParcial(): void {
    if (!this.usuarioSelecionado) return;

    this.erro = '';
    this.mensagem = '';

    if (this.edicaoForm.invalid) {
      this.edicaoForm.markAllAsTouched();
      return;
    }

    const raw = this.edicaoForm.getRawValue();
    const temNumero = Boolean(raw.temNumero);
    const dataIso = this.converterDataParaIso(raw.dataNascimento ?? '');
    const cpfLimpo = this.apenasDigitos(raw.cpf ?? '');
    const cepLimpo = this.apenasDigitos(raw.cep ?? '');
    const conjugeTrim = this.ehCasadoEdicao ? (raw.conjuge ?? '').trim() : '';
    const numeroCasaTrim = temNumero ? (raw.numeroCasa ?? '').trim() : '';

    const atual: Record<string, unknown> = {
      nomeCompleto: (raw.nomeCompleto ?? '').trim(),
      email: (raw.email ?? '').trim(),
      dataNascimento: dataIso,
      cpf: cpfLimpo,
      sexo: (raw.sexo ?? '').trim(),
      estadoCivil: (raw.estadoCivil ?? '').trim(),
      conjuge: conjugeTrim,
      cep: cepLimpo,
      cidade: (raw.cidade ?? '').trim(),
      estado: (raw.estado ?? '').trim(),
      endereco: (raw.endereco ?? '').trim(),
      temNumero,
      numeroCasa: numeroCasaTrim,
      complemento: (raw.complemento ?? '').trim()
    };

    const payload: Record<string, unknown> = {};
    for (const chave of Object.keys(atual)) {
      if (atual[chave] !== this.snapshotEdicao[chave]) {
        payload[chave] = atual[chave];
      }
    }

    if ('estadoCivil' in payload && !this.ehCasadoEdicao) {
      payload['conjuge'] = null;
    }
    if ('temNumero' in payload && !temNumero) {
      payload['numeroCasa'] = null;
    }

    if (Object.keys(payload).length === 0) {
      this.mensagem = 'Nenhuma alteração detectada.';
      this.editando = false;
      return;
    }

    this.salvandoEdicao = true;

    this.http
      .put<UsuarioItem>(`${this.apiUrl}/${this.usuarioSelecionado.id}`, payload)
      .subscribe({
        next: (atualizado) => {
          this.salvandoEdicao = false;
          this.editando = false;
          this.usuarioSelecionado = atualizado;
          this.mensagem = 'Usuário atualizado com sucesso.';
          this.carregarUsuarios();
        },
        error: (err) => {
          this.salvandoEdicao = false;
          this.erro =
            typeof err.error === 'string'
              ? err.error
              : 'Não foi possível atualizar o usuário.';
        }
      });
  }

  onDataNascimentoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitos = this.apenasDigitos(input.value).slice(0, 8);
    let formatado = digitos;
    if (digitos.length > 4) {
      formatado = `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
    } else if (digitos.length > 2) {
      formatado = `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
    }
    this.edicaoForm.get('dataNascimento')?.setValue(formatado, { emitEvent: false });
  }

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitos = this.apenasDigitos(input.value).slice(0, 11);
    let formatado = digitos;
    if (digitos.length > 9) {
      formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
    } else if (digitos.length > 6) {
      formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    } else if (digitos.length > 3) {
      formatado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    }
    this.edicaoForm.get('cpf')?.setValue(formatado, { emitEvent: false });
  }

  onCepInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitos = this.apenasDigitos(input.value).slice(0, 8);
    const formatado =
      digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
    this.edicaoForm.get('cep')?.setValue(formatado, { emitEvent: false });
  }

  novoCadastro(): void {
    this.router.navigate(['/cadastro']);
  }

  sair(): void {
    localStorage.removeItem('token');
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  excluirUsuario(usuario: UsuarioItem): void {
    this.erro = '';
    this.http.delete(`${this.apiUrl}/${usuario.id}`, { responseType: 'text' }).subscribe({
      next: () => {
        if (this.usuarioSelecionado?.id === usuario.id) {
          this.fecharDetalhes();
        }
        this.carregarUsuarios();
      },
      error: (err) => {
        this.erro =
          typeof err.error === 'string'
            ? err.error
            : 'Erro ao excluir usuário.';
      }
    });
  }

  formatarCpf(cpf?: string | null): string {
    const digitos = this.apenasDigitos(cpf ?? '');
    if (digitos.length !== 11) return cpf || '-';
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
  }

  formatarCep(cep?: string | null): string {
    const digitos = this.apenasDigitos(cep ?? '');
    if (digitos.length !== 8) return cep || '-';
    return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
  }

  formatarData(dataIso?: string | null): string {
    if (!dataIso) return '-';
    const [ano, mes, dia] = dataIso.split('T')[0].split('-');
    if (!ano || !mes || !dia) return dataIso;
    return `${dia}/${mes}/${ano}`;
  }

  private formatarDataParaInput(dataIso?: string | null): string {
    const formatada = this.formatarData(dataIso);
    return formatada === '-' ? '' : formatada;
  }

  private converterDataParaIso(dataBr: string): string {
    const [dia, mes, ano] = dataBr.split('/');
    return `${ano}-${mes}-${dia}`;
  }

  private apenasDigitos(valor: string): string {
    return valor.replace(/\D/g, '');
  }

  private aplicarValidacaoConjuge(estadoCivil: string): void {
    const ctrl = this.edicaoForm.get('conjuge');
    if (!ctrl) return;
    if (estadoCivil.toLowerCase().includes('casad')) {
      ctrl.setValidators([Validators.required]);
    } else {
      ctrl.clearValidators();
      ctrl.setValue('', { emitEvent: false });
    }
    ctrl.updateValueAndValidity({ emitEvent: false });
  }

  private aplicarValidacaoNumeroCasa(temNumero: boolean): void {
    const ctrl = this.edicaoForm.get('numeroCasa');
    if (!ctrl) return;
    if (temNumero) {
      ctrl.setValidators([Validators.required]);
    } else {
      ctrl.clearValidators();
      ctrl.setValue('', { emitEvent: false });
    }
    ctrl.updateValueAndValidity({ emitEvent: false });
  }
}
