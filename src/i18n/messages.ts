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
  readonly 'avatar.status.online': string;
  readonly 'avatar.status.away': string;
  readonly 'avatar.status.busy': string;
  readonly 'avatar.status.offline': string;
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
  readonly 'toast.closeItem': string;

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
  readonly 'fileUpload.tooLargeBytes': string;
  readonly 'fileUpload.wrongType': string;

  readonly 'combobox.clearAll': string;
  readonly 'combobox.selectAll': string;
  readonly 'combobox.create': string;
  readonly 'fileUpload.cancelled': string;
  readonly 'fileUpload.cancelFile': string;
  readonly 'fileUpload.retryFile': string;
  readonly 'fileUpload.error': string;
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
  readonly 'calendar.today': string;

  readonly 'sheet.dragToClose': string;

  readonly 'stateBoundary.empty': string;
  readonly 'stateBoundary.error': string;
  readonly 'stateBoundary.offline': string;
  readonly 'stateBoundary.noPermission': string;
  readonly 'stateBoundary.partial': string;

  readonly 'table.selectAll': string;
  readonly 'table.selectRow': string;

  readonly 'commandPalette.search': string;
  readonly 'commandPalette.list': string;
  readonly 'commandPalette.recent': string;
  readonly 'appShell.skipToContent': string;

  readonly 'commandPalette.noMatch': string;
  readonly 'commandPalette.tryWith': string;
  readonly 'sidebar.collapse': string;
  readonly 'sidebar.expand': string;
  readonly 'appShell.sidebar': string;
  readonly 'appShell.showSidebar': string;
  readonly 'appShell.hideSidebar': string;
  readonly 'carousel.previous': string;
  readonly 'carousel.next': string;
  readonly 'carousel.play': string;
  readonly 'carousel.pause': string;
  readonly 'carousel.pagination': string;
  readonly 'carousel.goTo': string;
  readonly 'carousel.slide': string;
  readonly 'dataGrid.rowsColumns': string;
  readonly 'dataGrid.columns': string;
  readonly 'dataGrid.columnConfig': string;
  readonly 'dataGrid.pin': string;
  readonly 'dataGrid.unpin': string;
  readonly 'dataGrid.moveLeft': string;
  readonly 'dataGrid.moveRight': string;
  readonly 'dataGrid.resize': string;
  readonly 'dataGrid.filter': string;
  readonly 'dataGrid.edit': string;
  readonly 'chart.viewTable': string;
  readonly 'chart.hideTable': string;
  readonly 'chart.dataTable': string;
  readonly 'chart.category': string;
  readonly 'reorder.moveUp': string;
  readonly 'reorder.moveDown': string;
  readonly 'reorder.moved': string;
  readonly 'list.empty': string;
  readonly 'list.select': string;
  readonly 'notifications.title': string;
  readonly 'notifications.empty': string;
  readonly 'notifications.unread': string;
  readonly 'notifications.recent': string;
  readonly 'notifications.markAllRead': string;
  readonly 'notifications.markRead': string;
  readonly 'notifications.markReadItem': string;
  readonly 'notifications.unreadPrefix': string;
  readonly 'settings.title': string;
  readonly 'settings.hideAdvanced': string;
  readonly 'settings.advancedMore': string;
  readonly 'pullToRefresh.refreshing': string;
  readonly 'pullToRefresh.release': string;
  readonly 'pullToRefresh.pull': string;
  readonly 'pullToRefresh.refresh': string;
  readonly 'form.errorSummary': string;
  readonly 'dangerZone.confirmDialog': string;
  readonly 'dangerZone.typeToUnlock': string;
  readonly 'dangerZone.confirmed': string;
  readonly 'dangerZone.dialogOpened': string;
  readonly 'common.cancel': string;
  readonly 'onboarding.title': string;
  readonly 'onboarding.complete': string;
  readonly 'onboarding.progress': string;
  readonly 'onboarding.dismiss': string;
  readonly 'onboarding.resume': string;
  readonly 'onboarding.skip': string;
  readonly 'onboarding.back': string;
  readonly 'onboarding.next': string;
  readonly 'onboarding.step': string;
  readonly 'consent.title': string;
  readonly 'consent.description': string;
  readonly 'consent.manageTitle': string;
  readonly 'consent.manageDescription': string;
  readonly 'consent.cookiePreferences': string;
  readonly 'consent.rejectAll': string;
  readonly 'consent.acceptAll': string;
  readonly 'consent.preferences': string;
  readonly 'consent.save': string;
  readonly 'consent.essential': string;
  readonly 'consent.essentialDescription': string;
  readonly 'consent.analytics': string;
  readonly 'consent.analyticsDescription': string;
  readonly 'consent.marketing': string;
  readonly 'consent.marketingDescription': string;

  readonly 'datePicker.today': string;
  readonly 'datePicker.last7Days': string;
  readonly 'dataGrid.pageOf': string;
  readonly 'dataGrid.previous': string;
  readonly 'dataGrid.next': string;
  readonly 'table.actions': string;
  readonly 'swipeRow.undo': string;
  readonly 'timeline.empty': string;
  readonly 'timeline.event': string;
  readonly 'timeline.success': string;
  readonly 'timeline.warning': string;
  readonly 'timeline.error': string;
  readonly 'timeline.info': string;
  readonly 'timeline.current': string;
  readonly 'timeline.pending': string;
  readonly 'commandPalette.actions': string;
  readonly 'copyButton.copy': string;
  readonly 'copyButton.copied': string;
  readonly 'copyButton.failed': string;
  readonly 'common.of': string;
  readonly 'otp.digit': string;
  readonly 'otp.resendIn': string;
  readonly 'otp.resendWait': string;
  readonly 'rangeSlider.minimum': string;
  readonly 'rangeSlider.maximum': string;
  readonly 'table.row': string;
  readonly 'onboarding.tourStep': string;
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
  'avatar.status.online': 'Available',
  'avatar.status.away': 'Away',
  'avatar.status.busy': 'Busy',
  'avatar.status.offline': 'Offline',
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
  'toast.closeItem': 'Close notification: {title}',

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
  'fileUpload.tooLargeBytes': '{name} is too large. Maximum size is {maxBytes, plural, one {# byte} other {# bytes}}.',
  'fileUpload.wrongType': '{name} is not allowed. Use {accept}.',

  'combobox.clearAll': 'Clear all',
  'combobox.selectAll': 'Select all',
  'combobox.create': 'Create “{value}”',
  'fileUpload.cancelled': 'Cancelled',
  'fileUpload.cancelFile': 'Cancel {name}',
  'fileUpload.retryFile': 'Retry {name}',
  'fileUpload.error': 'error',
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
  'calendar.today': 'today',

  'sheet.dragToClose': 'Drag to close',

  'stateBoundary.empty': 'Nothing here yet',
  'stateBoundary.error': 'Something went wrong',
  'stateBoundary.offline': 'You are offline',
  'stateBoundary.noPermission': 'You do not have access',
  'stateBoundary.partial': 'Some data could not be loaded.',

  'table.selectAll': 'Select all',
  'table.selectRow': 'Select {label}',

  'commandPalette.search': 'Search commands',
  'commandPalette.list': 'Commands',
  'commandPalette.recent': 'Recent',
  'appShell.skipToContent': 'Skip to content',

  'commandPalette.noMatch': 'Nothing matches.',
  'commandPalette.tryWith': 'Try',
  'sidebar.collapse': 'Collapse sidebar',
  'sidebar.expand': 'Expand sidebar',
  'appShell.sidebar': 'Sidebar navigation',
  'appShell.showSidebar': 'Show sidebar',
  'appShell.hideSidebar': 'Hide sidebar',
  'carousel.previous': 'Previous slide',
  'carousel.next': 'Next slide',
  'carousel.play': 'Play',
  'carousel.pause': 'Pause',
  'carousel.pagination': 'Slide pagination',
  'carousel.goTo': 'Go to {label}',
  'carousel.slide': '{label} ({index} of {count})',
  'dataGrid.rowsColumns': '{rows} rows · {visible}/{total} columns',
  'dataGrid.columns': 'Columns',
  'dataGrid.columnConfig': 'Column configuration',
  'dataGrid.pin': 'Pin',
  'dataGrid.unpin': 'Unpin',
  'dataGrid.moveLeft': 'Move {column} left',
  'dataGrid.moveRight': 'Move {column} right',
  'dataGrid.resize': 'Resize {column} column',
  'dataGrid.filter': 'Filter {column}',
  'dataGrid.edit': 'Edit {column}',
  'chart.viewTable': 'View data table',
  'chart.hideTable': 'Hide data table',
  'chart.dataTable': '{title} data table',
  'chart.category': 'Category',
  'reorder.moveUp': 'Move {label} up',
  'reorder.moveDown': 'Move {label} down',
  'reorder.moved': '{label} moved to position {position} of {count}',
  'list.empty': 'No items to display',
  'list.select': 'Select {label}',
  'notifications.title': 'Notifications',
  'notifications.empty': 'You are all caught up.',
  'notifications.unread': '{count, plural, one {# unread notification} other {# unread notifications}}',
  'notifications.recent': 'Recent',
  'notifications.markAllRead': 'Mark all read',
  'notifications.markRead': 'Mark read',
  'notifications.markReadItem': 'Mark read: {title}',
  'notifications.unreadPrefix': 'Unread: ',
  'settings.title': 'Settings',
  'settings.hideAdvanced': 'Hide advanced',
  'settings.advancedMore': 'Advanced — {count} more',
  'pullToRefresh.refreshing': 'Refreshing…',
  'pullToRefresh.release': 'Release to refresh',
  'pullToRefresh.pull': 'Pull or press refresh',
  'pullToRefresh.refresh': 'Refresh',
  'form.errorSummary': 'Please review the following fields',
  'dangerZone.confirmDialog': 'Confirm via dialog',
  'dangerZone.typeToUnlock': 'Type "{text}" to unlock',
  'dangerZone.confirmed': '{action} confirmed',
  'dangerZone.dialogOpened': '{action} confirmation dialog opened',
  'common.cancel': 'Cancel',
  'onboarding.title': 'Getting started',
  'onboarding.complete': 'All setup tasks complete.',
  'onboarding.progress': 'Onboarding progress',
  'onboarding.dismiss': 'Dismiss',
  'onboarding.resume': 'Resume checklist ({completed}/{total})',
  'onboarding.skip': 'Skip',
  'onboarding.back': 'Back',
  'onboarding.next': 'Next',
  'onboarding.step': 'Step {index} of {count}',
  'consent.title': 'Privacy preferences',
  'consent.description':
    'We use essential storage to run this site. Optional categories stay off unless you enable them.',
  'consent.manageTitle': 'Manage privacy preferences',
  'consent.manageDescription': 'Optional categories remain off by default until you opt in.',
  'consent.cookiePreferences': 'Cookie preferences',
  'consent.rejectAll': 'Reject all',
  'consent.acceptAll': 'Accept all',
  'consent.preferences': 'Preferences',
  'consent.save': 'Save preferences',
  'consent.essential': 'Essential',
  'consent.essentialDescription': 'Required for core site functionality.',
  'consent.analytics': 'Analytics',
  'consent.analyticsDescription': 'Helps us understand aggregate usage.',
  'consent.marketing': 'Marketing',
  'consent.marketingDescription': 'Used for campaign attribution.',

  'datePicker.today': 'Today',
  'datePicker.last7Days': 'Last 7 days',
  'dataGrid.pageOf': 'Page {page} of {total}',
  'dataGrid.previous': 'Previous',
  'dataGrid.next': 'Next',
  'table.actions': 'Actions',
  'swipeRow.undo': 'Undo',
  'timeline.empty': 'No activity yet',
  'timeline.event': 'Event',
  'timeline.success': 'Success',
  'timeline.warning': 'Warning',
  'timeline.error': 'Error',
  'timeline.info': 'Info',
  'timeline.current': 'current',
  'timeline.pending': 'pending',
  'commandPalette.actions': 'Actions',
  'copyButton.copy': 'Copy',
  'copyButton.copied': 'Copied',
  'copyButton.failed': 'Could not copy',
  'common.of': '{value} of {max}',
  'otp.digit': '{label}, {index} of {length}',
  'otp.resendIn': '{label} in {seconds} s',
  'otp.resendWait': 'You can resend in {seconds} seconds',
  'rangeSlider.minimum': '{label} minimum',
  'rangeSlider.maximum': '{label} maximum',
  'table.row': 'row',
  'onboarding.tourStep': 'Tour step {index} of {count}: {title}',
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
  'avatar.status.online': 'Disponible',
  'avatar.status.away': 'Ausente',
  'avatar.status.busy': 'Ocupado',
  'avatar.status.offline': 'Desconectado',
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
  'toast.closeItem': 'Cerrar notificación: {title}',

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
  'fileUpload.tooLargeBytes': '{name} pesa demasiado. El máximo es {maxBytes, plural, one {# byte} other {# bytes}}.',
  'fileUpload.wrongType': '{name} no vale. Usa {accept}.',

  'combobox.clearAll': 'Quitar todo',
  'combobox.selectAll': 'Seleccionar todo',
  'combobox.create': 'Crear «{value}»',
  'fileUpload.cancelled': 'Cancelado',
  'fileUpload.cancelFile': 'Cancelar {name}',
  'fileUpload.retryFile': 'Reintentar {name}',
  'fileUpload.error': 'error',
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
  'calendar.today': 'hoy',

  'sheet.dragToClose': 'Arrastrar para cerrar',

  'stateBoundary.empty': 'Nada por aquí',
  'stateBoundary.error': 'Algo ha ido mal',
  'stateBoundary.offline': 'No hay conexión',
  'stateBoundary.noPermission': 'No tienes acceso',
  'stateBoundary.partial': 'Algunos datos no se pudieron cargar.',

  'table.selectAll': 'Seleccionar todas',
  'table.selectRow': 'Seleccionar {label}',

  'commandPalette.search': 'Buscar comandos',
  'commandPalette.list': 'Comandos',
  'commandPalette.recent': 'Recientes',
  'appShell.skipToContent': 'Saltar al contenido',

  'commandPalette.noMatch': 'Nada coincide.',
  'commandPalette.tryWith': 'Prueba con',
  'sidebar.collapse': 'Contraer barra lateral',
  'sidebar.expand': 'Expandir barra lateral',
  'appShell.sidebar': 'Navegación lateral',
  'appShell.showSidebar': 'Mostrar barra lateral',
  'appShell.hideSidebar': 'Ocultar barra lateral',
  'carousel.previous': 'Diapositiva anterior',
  'carousel.next': 'Diapositiva siguiente',
  'carousel.play': 'Reproducir',
  'carousel.pause': 'Pausar',
  'carousel.pagination': 'Paginación de diapositivas',
  'carousel.goTo': 'Ir a {label}',
  'carousel.slide': '{label} ({index} de {count})',
  'dataGrid.rowsColumns': '{rows} filas · {visible}/{total} columnas',
  'dataGrid.columns': 'Columnas',
  'dataGrid.columnConfig': 'Configuración de columnas',
  'dataGrid.pin': 'Fijar',
  'dataGrid.unpin': 'Soltar',
  'dataGrid.moveLeft': 'Mover {column} a la izquierda',
  'dataGrid.moveRight': 'Mover {column} a la derecha',
  'dataGrid.resize': 'Redimensionar la columna {column}',
  'dataGrid.filter': 'Filtrar {column}',
  'dataGrid.edit': 'Editar {column}',
  'chart.viewTable': 'Ver tabla de datos',
  'chart.hideTable': 'Ocultar tabla de datos',
  'chart.dataTable': 'Tabla de datos de {title}',
  'chart.category': 'Categoría',
  'reorder.moveUp': 'Subir {label}',
  'reorder.moveDown': 'Bajar {label}',
  'reorder.moved': '{label} se movió a la posición {position} de {count}',
  'list.empty': 'No hay elementos que mostrar',
  'list.select': 'Seleccionar {label}',
  'notifications.title': 'Notificaciones',
  'notifications.empty': 'Estás al día.',
  'notifications.unread': '{count, plural, one {# notificación sin leer} other {# notificaciones sin leer}}',
  'notifications.recent': 'Recientes',
  'notifications.markAllRead': 'Marcar todas como leídas',
  'notifications.markRead': 'Marcar como leída',
  'notifications.markReadItem': 'Marcar como leída: {title}',
  'notifications.unreadPrefix': 'Sin leer: ',
  'settings.title': 'Ajustes',
  'settings.hideAdvanced': 'Ocultar avanzados',
  'settings.advancedMore': 'Avanzado — {count} más',
  'pullToRefresh.refreshing': 'Actualizando…',
  'pullToRefresh.release': 'Suelta para actualizar',
  'pullToRefresh.pull': 'Desliza o pulsa actualizar',
  'pullToRefresh.refresh': 'Actualizar',
  'form.errorSummary': 'Revisa los siguientes campos',
  'dangerZone.confirmDialog': 'Confirmar en un diálogo',
  'dangerZone.typeToUnlock': 'Escribe "{text}" para desbloquear',
  'dangerZone.confirmed': '{action}: confirmado',
  'dangerZone.dialogOpened': '{action}: diálogo de confirmación abierto',
  'common.cancel': 'Cancelar',
  'onboarding.title': 'Primeros pasos',
  'onboarding.complete': 'Todas las tareas de configuración están completas.',
  'onboarding.progress': 'Progreso de la configuración',
  'onboarding.dismiss': 'Descartar',
  'onboarding.resume': 'Reanudar la lista ({completed}/{total})',
  'onboarding.skip': 'Saltar',
  'onboarding.back': 'Atrás',
  'onboarding.next': 'Siguiente',
  'onboarding.step': 'Paso {index} de {count}',
  'consent.title': 'Preferencias de privacidad',
  'consent.description':
    'Usamos almacenamiento esencial para que este sitio funcione. Las categorías opcionales permanecen desactivadas salvo que las actives.',
  'consent.manageTitle': 'Gestionar preferencias de privacidad',
  'consent.manageDescription': 'Las categorías opcionales permanecen desactivadas por defecto hasta que las aceptes.',
  'consent.cookiePreferences': 'Preferencias de cookies',
  'consent.rejectAll': 'Rechazar todo',
  'consent.acceptAll': 'Aceptar todo',
  'consent.preferences': 'Preferencias',
  'consent.save': 'Guardar preferencias',
  'consent.essential': 'Esenciales',
  'consent.essentialDescription': 'Necesarias para el funcionamiento básico del sitio.',
  'consent.analytics': 'Analíticas',
  'consent.analyticsDescription': 'Nos ayudan a entender el uso agregado.',
  'consent.marketing': 'Marketing',
  'consent.marketingDescription': 'Se usan para atribuir campañas.',

  'datePicker.today': 'Hoy',
  'datePicker.last7Days': 'Últimos 7 días',
  'dataGrid.pageOf': 'Página {page} de {total}',
  'dataGrid.previous': 'Anterior',
  'dataGrid.next': 'Siguiente',
  'table.actions': 'Acciones',
  'swipeRow.undo': 'Deshacer',
  'timeline.empty': 'Aún no hay actividad',
  'timeline.event': 'Evento',
  'timeline.success': 'Correcto',
  'timeline.warning': 'Aviso',
  'timeline.error': 'Error',
  'timeline.info': 'Información',
  'timeline.current': 'actual',
  'timeline.pending': 'pendiente',
  'commandPalette.actions': 'Acciones',
  'copyButton.copy': 'Copiar',
  'copyButton.copied': 'Copiado',
  'copyButton.failed': 'No se pudo copiar',
  'common.of': '{value} de {max}',
  'otp.digit': '{label}, {index} de {length}',
  'otp.resendIn': '{label} en {seconds} s',
  'otp.resendWait': 'Puedes reenviar en {seconds} segundos',
  'rangeSlider.minimum': '{label} mínimo',
  'rangeSlider.maximum': '{label} máximo',
  'table.row': 'fila',
  'onboarding.tourStep': 'Paso {index} de {count} del tour: {title}',
};

/** Built-in catalogs shipped with Maestro. */
export const builtinCatalogs: Readonly<Record<string, Readonly<MaestroMessages>>> = {
  en: enMessages,
  es: esMessages,
};
