/// <reference types="jasmine" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ListagemComponent, UsuarioItem } from './listagem.component';

describe('ListagemComponent', () => {
  let component: ListagemComponent;
  let fixture: ComponentFixture<ListagemComponent>;
  let httpMock: HttpTestingController;

  const usuarioMock: UsuarioItem = {
    id: 1,
    nome: 'João Pedro',
    email: 'joao@exemplo.com',
    dataNascimento: '2008-05-18',
    idade: 18,
    cpf: '12345678901',
    sexo: 'Masculino',
    estadoCivil: 'Solteiro(a)',
    conjuge: null,
    cep: '74900000',
    cidade: 'Aparecida de Goiânia',
    estado: 'Goiás',
    endereco: 'Rua A',
    temNumero: true,
    numeroCasa: '10',
    complemento: 'Casa'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListagemComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListagemComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    const reqInit = httpMock.expectOne('http://localhost:8080/api/usuarios');
    reqInit.flush([usuarioMock]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve abrir os detalhes do usuário selecionado', () => {
    component.abrirDetalhes(usuarioMock);
    expect(component.usuarioSelecionado?.id).toBe(1);
    expect(component.editando).toBeFalse();
  });

  it('deve enviar apenas os campos alterados no PUT parcial', () => {
    component.abrirDetalhes(usuarioMock);
    component.iniciarEdicao();
    component.edicaoForm.patchValue({ cidade: 'Goiânia' });

    component.salvarEdicaoParcial();

    const reqPut = httpMock.expectOne('http://localhost:8080/api/usuarios/1');
    expect(reqPut.request.method).toBe('PUT');
    expect(reqPut.request.body).toEqual({ cidade: 'Goiânia' });

    reqPut.flush({ ...usuarioMock, cidade: 'Goiânia' });

    const reqRefresh = httpMock.expectOne('http://localhost:8080/api/usuarios');
    reqRefresh.flush([{ ...usuarioMock, cidade: 'Goiânia' }]);
  });
});
