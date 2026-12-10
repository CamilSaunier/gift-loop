import { SetMetadata } from '@nestjs/common';

// Nom de l'étiquette, partagé entre le décorateur (qui l'écrit)
// et le guard (qui la lit).
export const IS_PUBLIC_KEY = 'isPublic';

// @Public() colle l'étiquette "isPublic = true" sur une route ou un contrôleur.
// Il ne fait rien d'autre : c'est AccessTokenGuard qui en tient compte.
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
