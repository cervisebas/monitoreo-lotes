export function validateFiles(MAX_FILES = 10) {
  return function (files?: FileList): true | string {
    if (!files || files.length === 0) {
      return true;
    }

    if (files.length > MAX_FILES) {
      return `Puedes adjuntar hasta ${MAX_FILES} imágenes.`;
    }

    const names = new Set<string>();

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        return 'Solo se permiten archivos de imagen.';
      }

      if (names.has(file.name)) {
        return 'Hay imágenes con el mismo nombre. Renómbralas antes de continuar.';
      }

      names.add(file.name);
    }

    return true;
  };
}
