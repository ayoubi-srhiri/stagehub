/** Rôles possibles d'un utilisateur (cf. collection `users`). */
export type Role = 'ETUDIANT' | 'ADMIN';

/** Utilisateur tel que stocké dans db.json. */
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  role: Role;
  filiere?: string;
}

/** Utilisateur connecté : on ne conserve jamais le mot de passe en session. */
export type SessionUser = Omit<User, 'motDePasse'>;
