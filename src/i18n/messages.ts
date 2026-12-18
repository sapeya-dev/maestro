/** All built-in UI strings used by Maestro components. */
export interface MaestroMessages {
  readonly 'common.close': string;
  readonly 'common.clear': string;
  readonly 'common.remove': string;
  readonly 'common.removeItem': string;
  readonly 'common.search': string;
  readonly 'common.searchEllipsis': string;
  readonly 'common.optional': string;
  readonly 'common.required': string;
  readonly 'common.loading': string;
  readonly 'common.loadingEllipsis': string;
  readonly 'common.done': string;
  readonly 'common.error': string;
  readonly 'common.more': string;
  readonly 'common.action': string;
  readonly 'common.noResults': string;
  readonly 'common.add': string;

  readonly 'button.error': string;
  readonly 'button.holdHint': string;
  readonly 'button.confirmed': string;

  readonly 'link.external': string;

  readonly 'kbd.cmd': string;
  readonly 'kbd.opt': string;
  readonly 'kbd.shift': string;
  readonly 'kbd.ctrl': string;
  readonly 'kbd.enter': string;

  readonly 'avatarGroup.more': string;
  readonly 'avatarGroup.moreTrigger': string;

  readonly 'password.show': string;
  readonly 'password.hide': string;
  readonly 'password.capsLock': string;
  readonly 'password.strengthWeak': string;
  readonly 'password.strengthFair': string;
  readonly 'password.strengthGood': string;
  readonly 'password.strengthStrong': string;
  readonly 'password.rulesSummary': string;

  readonly 'numberInput.increment': string;
  readonly 'numberInput.decrement': string;

  readonly 'toast.region': string;
  readonly 'toast.close': string;

  readonly 'pagination.label': string;
  readonly 'pagination.previous': string;
  readonly 'pagination.next': string;
  readonly 'pagination.page': string;
  readonly 'pagination.pageSize': string;
  readonly 'pagination.jumpTo': string;
  readonly 'pagination.range': string;
  readonly 'pagination.loadMore': string;
  readonly 'pagination.showing': string;

  readonly 'search.clear': string;
  readonly 'search.collapse': string;
  readonly 'search.close': string;

  readonly 'account.label': string;

  readonly 'dropZone.hint': string;
  readonly 'dropZone.selected': string;

  readonly 'breadcrumbs.label': string;
  readonly 'breadcrumbs.menu': string;

  readonly 'stepper.label': string;
  readonly 'stepper.current': string;
  readonly 'stepper.remaining': string;

  readonly 'fileUpload.maxFiles': string;
  readonly 'fileUpload.failed': string;
  readonly 'fileUpload.tooLarge': string;
  readonly 'fileUpload.wrongType': string;

  readonly 'combobox.clearAll': string;
  readonly 'combobox.selectAll': string;
  readonly 'select.results': string;
  readonly 'datePicker.outOfRange': string;
  readonly 'datePicker.invalid': string;
  readonly 'datePicker.choose': string;

  readonly 'otp.resend': string;

  readonly 'tagInput.duplicate': string;
  readonly 'tagInput.max': string;

  readonly 'bulkBar.label': string;
  readonly 'bulkBar.selected': string;

  readonly 'topbar.menu': string;

  readonly 'emptyState.clearFilters': string;

  readonly 'calendar.label': string;
  readonly 'calendar.previousMonth': string;
  readonly 'calendar.nextMonth': string;

  readonly 'sheet.dragToClose': string;

  readonly 'stateBoundary.empty': string;

  readonly 'table.selectAll': string;
  readonly 'table.selectRow': string;

  readonly 'commandPalette.search': string;
  readonly 'commandPalette.list': string;
  readonly 'commandPalette.recent': string;
}

/** Valid key in a Maestro message catalog. */
export type MessageKey = keyof MaestroMessages;

/** Partial message override passed to LocaleProvider. */
export type MessageCatalog = Partial<MaestroMessages>;

/** Default English catalog. */
export const enMessages: Readonly<MaestroMessages> = {
  'common.close': 'Close',
  'common.clear': 'Clear',
  'common.remove': 'Remove',
  'common.removeItem': 'Remove {item}',
  'common.search': 'Search',
  'common.searchEllipsis': 'Search…',
  'common.optional': 'optional',
  'common.required': 'required',
  'common.loading': 'Loading',
  'common.loadingEllipsis': 'Loading…',
  'common.done': 'Done',
  'common.error': 'Error',
  'common.more': 'More',
  'common.action': 'Action',
  'common.noResults': 'No results',
  'common.add': 'Add',

  'button.error': 'Could not complete',
  'button.holdHint': 'Hold to confirm',
  'button.confirmed': 'Confirmed',

  'link.external': '(opens in a new tab)',

  'kbd.cmd': 'Command',
  'kbd.opt': 'Option',
  'kbd.shift': 'Shift',
  'kbd.ctrl': 'Control',
  'kbd.enter': 'Enter',

  'avatarGroup.more': '{count} more',
  'avatarGroup.moreTrigger': '+{count} more',

  'password.show': 'Show password',
  'password.hide': 'Hide password',
  'password.capsLock': 'Caps Lock is on',
  'password.strengthWeak': 'Weak',
  'password.strengthFair': 'Fair',
  'password.strengthGood': 'Good',
  'password.strengthStrong': 'Strong',
  'password.rulesSummary': '{met} of {total} requirements met',

  'numberInput.increment': 'Increase value',
  'numberInput.decrement': 'Decrease value',

  'toast.region': 'Notifications',
  'toast.close': 'Close notification',

  'pagination.label': 'Pagination',
  'pagination.previous': 'Previous page',
  'pagination.next': 'Next page',
  'pagination.page': 'Page {page}',
  'pagination.pageSize': 'Rows per page',
  'pagination.jumpTo': 'Go to page',
  'pagination.range': '{start}–{end} of {total}',
  'pagination.loadMore': 'Load more',
  'pagination.showing': 'Showing {loaded} of {total}',

  'search.clear': 'Clear search',
  'search.collapse': 'Collapse search',
  'search.close': 'Close search',

  'account.label': 'Account: {name}',

  'dropZone.hint': 'Drop a file or click to choose',
  'dropZone.selected': 'Selected file: {name}',

  'breadcrumbs.label': 'Breadcrumbs',
  'breadcrumbs.menu': 'Intermediate steps',

  'stepper.label': 'Progress',
  'stepper.current': 'Current step',
  'stepper.remaining': 'Remaining',

  'fileUpload.maxFiles': 'Up to {max, plural, one {# file} other {# files}} allowed. Remove one and try again.',
  'fileUpload.failed': 'Upload failed. Please try again.',
  'fileUpload.tooLarge': '{name} is too large. Maximum size is {maxKb} KB.',
  'fileUpload.wrongType': '{name} is not allowed. Use {accept}.',

  'combobox.clearAll': 'Clear all',
  'combobox.selectAll': 'Select all',
  'select.results': '{count, plural, one {# result} other {# results}}',
  'datePicker.outOfRange': 'Outside the allowed range.',
  'datePicker.invalid': 'Not a valid date.',
  'datePicker.choose': 'Choose {label}',

  'otp.resend': 'Resend code',

  'tagInput.duplicate': '"{tag}" is already added.',
  'tagInput.max': 'Maximum {max}. Remove one to add another.',

  'bulkBar.label': 'Bulk actions',
  'bulkBar.selected': '{count, plural, one {# selected} other {# selected}}',

  'topbar.menu': 'Navigation',

  'emptyState.clearFilters': 'Clear filters',

  'calendar.label': 'Calendar',
  'calendar.previousMonth': 'Previous month',
  'calendar.nextMonth': 'Next month',

  'sheet.dragToClose': 'Drag to close',

  'stateBoundary.empty': 'Nothing here yet',

  'table.selectAll': 'Select all',
  'table.selectRow': 'Select {label}',

  'commandPalette.search': 'Search commands',
  'commandPalette.list': 'Commands',
  'commandPalette.recent': 'Recent',
};

/** Shipped Spanish catalog. */
export const esMessages: Readonly<MaestroMessages> = {
  'common.close': 'Cerrar',
  'common.clear': 'Borrar',
  'common.remove': 'Quitar',
  'common.removeItem': 'Quitar {item}',
  'common.search': 'Buscar',
  'common.searchEllipsis': 'Buscar…',
  'common.optional': 'opcional',
  'common.required': 'obligatorio',
  'common.loading': 'Cargando',
  'common.loadingEllipsis': 'Cargando…',
  'common.done': 'Hecho',
  'common.error': 'Error',
  'common.more': 'Más',
  'common.action': 'Acción',
  'common.noResults': 'Sin resultados',
  'common.add': 'Añadir',

  'button.error': 'No se pudo completar',
  'button.holdHint': 'Mantén pulsado para confirmar',
  'button.confirmed': 'Confirmado',

  'link.external': '(se abre en una pestaña nueva)',

  'kbd.cmd': 'Comando',
  'kbd.opt': 'Opción',
  'kbd.shift': 'Mayúsculas',
  'kbd.ctrl': 'Control',
  'kbd.enter': 'Intro',

  'avatarGroup.more': '{count} más',
  'avatarGroup.moreTrigger': '+{count} más',

  'password.show': 'Mostrar contraseña',
  'password.hide': 'Ocultar contraseña',
  'password.capsLock': 'Bloq Mayús activado',
  'password.strengthWeak': 'Débil',
  'password.strengthFair': 'Aceptable',
  'password.strengthGood': 'Buena',
  'password.strengthStrong': 'Fuerte',
  'password.rulesSummary': '{met} de {total} requisitos cumplidos',

  'numberInput.increment': 'Aumentar valor',
  'numberInput.decrement': 'Reducir valor',

  'toast.region': 'Notificaciones',
  'toast.close': 'Cerrar notificación',

  'pagination.label': 'Paginación',
  'pagination.previous': 'Página anterior',
  'pagination.next': 'Página siguiente',
  'pagination.page': 'Página {page}',
  'pagination.pageSize': 'Por página',
  'pagination.jumpTo': 'Ir a la página',
  'pagination.range': '{start}–{end} de {total}',
  'pagination.loadMore': 'Cargar más',
  'pagination.showing': 'Mostrando {loaded} de {total}',

  'search.clear': 'Borrar búsqueda',
  'search.collapse': 'Contraer búsqueda',
  'search.close': 'Cerrar búsqueda',

  'account.label': 'Cuenta: {name}',

  'dropZone.hint': 'Arrastra un archivo o pulsa para elegirlo',
  'dropZone.selected': 'Archivo seleccionado: {name}',

  'breadcrumbs.label': 'Migas de pan',
  'breadcrumbs.menu': 'Pasos intermedios',

  'stepper.label': 'Progreso',
  'stepper.current': 'Paso actual',
  'stepper.remaining': 'Pendiente',

  'fileUpload.maxFiles':
    'Solo {max, plural, one {cabe # archivo} other {caben # archivos}}. Quita alguno e inténtalo de nuevo.',
  'fileUpload.failed': 'No se pudo subir. Reinténtalo.',
  'fileUpload.tooLarge': '{name} pesa demasiado. El máximo es {maxKb} KB.',
  'fileUpload.wrongType': '{name} no vale. Usa {accept}.',

  'combobox.clearAll': 'Quitar todo',
  'combobox.selectAll': 'Seleccionar todo',
  'select.results': '{count, plural, one {# resultado} other {# resultados}}',
  'datePicker.outOfRange': 'Fuera del rango permitido.',
  'datePicker.invalid': 'No es una fecha.',
  'datePicker.choose': 'Elegir {label}',

  'otp.resend': 'Reenviar código',

  'tagInput.duplicate': '«{tag}» ya está.',
  'tagInput.max': 'Máximo {max}. Quita uno para añadir otro.',

  'bulkBar.label': 'Acciones en lote',
  'bulkBar.selected': '{count, plural, one {# seleccionado} other {# seleccionados}}',

  'topbar.menu': 'Navegación',

  'emptyState.clearFilters': 'Quitar filtros',

  'calendar.label': 'Calendario',
  'calendar.previousMonth': 'Mes anterior',
  'calendar.nextMonth': 'Mes siguiente',

  'sheet.dragToClose': 'Arrastrar para cerrar',

  'stateBoundary.empty': 'Nada por aquí',

  'table.selectAll': 'Seleccionar todas',
  'table.selectRow': 'Seleccionar {label}',

  'commandPalette.search': 'Buscar comandos',
  'commandPalette.list': 'Comandos',
  'commandPalette.recent': 'Recientes',
};

/** Built-in catalogs shipped with Maestro. */
export const builtinCatalogs: Readonly<Record<string, Readonly<MaestroMessages>>> = {
  en: enMessages,
  es: esMessages,
};
