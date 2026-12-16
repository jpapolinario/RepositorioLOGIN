import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { CadastroComponent } from './pages/cadastro/cadastro-usuario.component';
import { ListagemComponent } from './pages/listagem/listagem.component';

const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const autenticado = sessionStorage.getItem('usuarioLogado') === 'true';

  if (!autenticado) {
    return router.parseUrl('/login');
  }

  return true;
};

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'cadastro', component: CadastroComponent },
  { path: 'listagem', component: ListagemComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
