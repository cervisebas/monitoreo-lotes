import { config } from '@fortawesome/fontawesome-svg-core';

// El CSS se importa una sola vez desde el layout raíz; evitamos que
// FontAwesome inyecte estilos en cada icono durante el render.
config.autoAddCss = false;
