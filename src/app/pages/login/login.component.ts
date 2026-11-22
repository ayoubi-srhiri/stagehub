import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { messageErreur } from '../../utils/api-error';

interface CompteDemo {
  libelle: string;
  email: string;
  motDePasse: string;
  icone: string;
}

/** F3 — Connexion (formulaire réactif) avec redirection selon le rôle. */
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(4)]],
  });

  readonly afficherMotDePasse = signal(false);
  readonly enCours = signal(false);
  readonly erreur = signal<string | null>(null);

  readonly comptesDemo: CompteDemo[] = [
    { libelle: 'Étudiante — Sara Alaoui', email: 'sara@esin.ma', motDePasse: '1234', icone: 'school' },
    { libelle: 'Administrateur — École', email: 'admin@esin.ma', motDePasse: 'admin', icone: 'admin_panel_settings' },
  ];

  remplir(compte: CompteDemo): void {
    this.form.setValue({ email: compte.email, motDePasse: compte.motDePasse });
    this.erreur.set(null);
  }

  connexion(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, motDePasse } = this.form.getRawValue();
    this.enCours.set(true);
    this.erreur.set(null);

    this.auth.login(email, motDePasse).subscribe({
      next: (user) => {
        this.enCours.set(false);
        this.notification.success(`Bienvenue ${user.prenom} !`);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const cible = returnUrl?.startsWith('/') ? returnUrl : user.role === 'ADMIN' ? '/admin' : '/offres';
        this.router.navigateByUrl(cible);
      },
      error: (err) => {
        this.enCours.set(false);
        this.erreur.set(messageErreur(err));
      },
    });
  }
}
