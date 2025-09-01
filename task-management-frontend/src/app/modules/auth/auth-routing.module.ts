import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { RegisterComponent } from './register/register';
import { NoAuthGuard } from '../../core/guards/no-auth.guard';
import { ForgotPassword} from './forgot-password/forgot-password';
import { ResetPassword } from './reset-password/reset-password';

const routes: Routes = [
  
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  
  { path: 'login', component: LoginComponent, canActivate: [NoAuthGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [NoAuthGuard] },

  
  { path: 'forgot', component: ForgotPassword, canActivate: [NoAuthGuard] },
  { path: 'reset', component: ResetPassword, canActivate: [NoAuthGuard] }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule {}
