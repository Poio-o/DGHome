import { Routes } from '@angular/router';
import { Login } from './login/login';
import { ForgotPassword } from './forgot-password/forgot-password';
import { Register } from './register/register';
import { Home } from './home/home';
import { Profile } from './profile/profile';
import { MyFriends } from './my-friends/my-friends';
import { FindFriends } from './find-friends/find-friends';
import { Inventory } from './inventory/inventory';
import { Digimon } from './digimon/digimon';
import { Settings } from './settings/settings';
import { Store } from './store/store';
import { Farms } from './farms/farms';
import { Trades } from './trades/trades';
import { authGuard } from './core/guards/auth.guard';
import { loginGuard } from './core/guards/login.guards';
import { DigimonDetailComponent } from './digimon-detail/digimon-detail';
import { Digipedia } from './digipedia/digipedia';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login, canActivate: [loginGuard] },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'register', component: Register, canActivate: [loginGuard] },
  { path: 'home', component: Home, canActivate: [authGuard] },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'my-friends', component: MyFriends, canActivate: [authGuard] },
  { path: 'find-friends', component: FindFriends, canActivate: [authGuard] },
  { path: 'inventory', component: Inventory, canActivate: [authGuard] },
  { path: 'store', component: Store, canActivate: [authGuard] },
  { path: 'farms', component: Farms, canActivate: [authGuard] },
  { path: 'trades', component: Trades, canActivate: [authGuard] },
  { path: 'digimon', component: Digimon, canActivate: [authGuard] },
  { path: 'digimons', redirectTo: 'digimon', pathMatch: 'full' },
  { path: 'digimon/:id', component: DigimonDetailComponent, canActivate: [authGuard] },
  { path: 'digipedia', component: Digipedia, canActivate: [authGuard] },
  { path: 'settings', component: Settings, canActivate: [authGuard] },
  { path: '404', component: NotFound },
  { path: '**', component: NotFound },
];