import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

type CampoCadastro =
  | 'nome'
  | 'email'
  | 'senha'
  | 'dataNascimento'
  | 'idade'
  | 'cpf'
  | 'sexo'
  | 'estadoCivil'
  | 'conjuge'
  | 'cep'
  | 'cidade'
  | 'estado'
  | 'endereco'
  | 'temNumero'
  | 'numeroCasa'
  | 'complemento';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './cadastro-usuario.component.html',
  styleUrl: './cadastro.component.css'
})
export class CadastroComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);

  mensagem = '';
  erro = '';

  private readonly senhaForteRegex =
    /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/;

  private readonly soLetrasRegex = /^[\p{L}]+([ '\-][\p{L}]+)*$/u;
  private readonly emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  private readonly idadeMaxima = 130;

  cadastroForm = this.fb.group({
    nome: ['', [Validators.required, Validators.pattern(this.soLetrasRegex)]],
    email: ['', [Validators.required, Validators.email, Validators.pattern(this.emailRegex)]],
    senha: ['', [Validators.required, Validators.pattern(this.senhaForteRegex)]],
    dataNascimento: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}\/\d{4}$/)]],
    idade: [{ value: '', disabled: true }, [Validators.required]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
    sexo: ['', [Validators.required]],
    estadoCivil: ['', [Validators.required]],
    conjuge: [''],
    cep: ['', [Validators.required, Validators.pattern(/^\d{5}-\d{3}$/)]],
    cidade: ['', [Validators.required, Validators.pattern(this.soLetrasRegex)]],
    estado: ['', [Validators.required, Validators.pattern(this.soLetrasRegex)]],
    endereco: ['', [Validators.required]],
    temNumero: ['', [Validators.required]],
    numeroCasa: [''],
    complemento: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.cadastroForm.get('dataNascimento')?.valueChanges.subscribe((valor) => {
      this.atualizarIdadeAutomatica(valor ?? '');
    });

    this.cadastroForm.get('estadoCivil')?.valueChanges.subscribe((estadoCivil) => {
      this.atualizarRegraConjuge(estadoCivil ?? '');
    });

    this.cadastroForm.get('temNumero')?.valueChanges.subscribe((temNumero) => {
      this.atualizarRegraNumeroCasa(temNumero ?? '');
    });
  }

  get ehCasado(): boolean {
    const valor = (this.cadastroForm.get('estadoCivil')?.value ?? '').toLowerCase();
    return valor.includes('casad');
  }

  get casaTemNumero(): boolean {
    return this.cadastroForm.get('temNumero')?.value === 'Sim';
  }

  private atualizarRegraConjuge(estadoCivil: string): void {
    const conjugeCtrl = this.cadastroForm.get('conjuge');
    if (!conjugeCtrl) return;

    if (estadoCivil.toLowerCase().includes('casad')) {
      conjugeCtrl.setValidators([Validators.required, Validators.pattern(this.soLetrasRegex)]);
    } else {
      conjugeCtrl.clearValidators();
      conjugeCtrl.setValue('', { emitEvent: false });
      conjugeCtrl.markAsUntouched();
    }
    conjugeCtrl.updateValueAndValidity({ emitEvent: false });
  }

  private atualizarRegraNumeroCasa(temNumero: string): void {
    const numeroCtrl = this.cadastroForm.get('numeroCasa');
    if (!numeroCtrl) return;

    if (temNumero === 'Sim') {
      numeroCtrl.setValidators([Validators.required]);
    } else {
      numeroCtrl.clearValidators();
      numeroCtrl.setValue('', { emitEvent: false });
      numeroCtrl.markAsUntouched();
    }
    numeroCtrl.updateValueAndValidity({ emitEvent: false });
  }

  private apenasDigitos(valor: string): string {
    return valor.replace(/\D/g, '');
  }

  private filtrarLetras(valor: string): string {
    return valor
      .replace(/[^\p{L} '\-]/gu, '')
      .replace(/\s{2,}/g, ' ');
  }

  onLetrasInput(campo: 'nome' | 'conjuge' | 'cidade' | 'estado', event: Event): void {
    const input = event.target as HTMLInputElement;
    const filtrado = this.filtrarLetras(input.value);
    this.cadastroForm.get(campo)?.setValue(filtrado, { emitEvent: false });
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

    this.cadastroForm.get('dataNascimento')?.setValue(formatado, { emitEvent: false });
    this.atualizarIdadeAutomatica(formatado);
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

    this.cadastroForm.get('cpf')?.setValue(formatado, { emitEvent: false });
  }

  onCepInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitos = this.apenasDigitos(input.value).slice(0, 8);

    const formatado = digitos.length > 5
      ? `${digitos.slice(0, 5)}-${digitos.slice(5)}`
      : digitos;

    this.cadastroForm.get('cep')?.setValue(formatado, { emitEvent: false });
  }

  private atualizarIdadeAutomatica(dataStr: string): void {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataStr);
    if (!match) {
      this.cadastroForm.get('idade')?.setValue('', { emitEvent: false });
      return;
    }

    const dia = Number(match[1]);
    const mes = Number(match[2]);
    const ano = Number(match[3]);

    const dataObj = new Date(ano, mes - 1, dia);
    const dataValida =
      dataObj.getFullYear() === ano &&
      dataObj.getMonth() === mes - 1 &&
      dataObj.getDate() === dia;

    if (!dataValida) {
      this.cadastroForm.get('idade')?.setValue('', { emitEvent: false });
      return;
    }

    const hoje = new Date();
    let idade = hoje.getFullYear() - ano;
    const aindaNaoFezAniversario =
      hoje.getMonth() < mes - 1 ||
      (hoje.getMonth() === mes - 1 && hoje.getDate() < dia);

    if (aindaNaoFezAniversario) {
      idade--;
    }

    if (idade < 0 || idade > this.idadeMaxima) {
      this.cadastroForm.get('idade')?.setValue('', { emitEvent: false });
      return;
    }

    this.cadastroForm.get('idade')?.setValue(String(idade), { emitEvent: false });
  }

  private converterDataParaIso(dataBr: string): string {
    const [dia, mes, ano] = dataBr.split('/');
    return `${ano}-${mes}-${dia}`;
  }

  campoInvalido(nomeCampo: CampoCadastro): boolean {
    const campo = this.cadastroForm.get(nomeCampo);
    return !!(campo && campo.invalid && campo.touched);
  }

  temErro(nomeCampo: CampoCadastro, tipoErro: string): boolean {
    return !!this.cadastroForm.get(nomeCampo)?.hasError(tipoErro);
  }

  enviarCadastro(): void {
    this.mensagem = '';
    this.erro = '';

    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();
      return;
    }

    const raw = this.cadastroForm.getRawValue();
    const temNumero = raw.temNumero === 'Sim';

    const payload = {
      nome: (raw.nome ?? '').trim(),
      email: (raw.email ?? '').trim(),
      senha: raw.senha ?? '',
      dataNascimento: this.converterDataParaIso(raw.dataNascimento ?? ''),
      idade: raw.idade ? Number(raw.idade) : null,
      cpf: this.apenasDigitos(raw.cpf ?? ''),
      sexo: (raw.sexo ?? '').trim(),
      estadoCivil: (raw.estadoCivil ?? '').trim(),
      conjuge: this.ehCasado ? (raw.conjuge ?? '').trim() : null,
      cep: this.apenasDigitos(raw.cep ?? ''),
      cidade: (raw.cidade ?? '').trim(),
      estado: (raw.estado ?? '').trim(),
      endereco: (raw.endereco ?? '').trim(),
      temNumero,
      numeroCasa: temNumero ? (raw.numeroCasa ?? '').trim() : null,
      complemento: (raw.complemento ?? '').trim()
    };

    this.http
      .post(
        'http://localhost:8080/api/usuarios/cadastrar',
        payload,
        { responseType: 'text' }
      )
      .subscribe({
        next: () => {
          this.cadastroForm.reset();
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.erro = typeof err.error === 'string'
            ? err.error
            : 'Erro ao cadastrar usuário.';
        }
      });
  }
}
