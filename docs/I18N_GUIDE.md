# Guía Rápida: i18n en To-Do App

## 🚀 Cómo Agregar Nuevas Traducciones

### Backend (NestJS)

1. **Editar archivos de traducción**: Agrega nuevas keys en ambos idiomas

```bash
# todo-nest/src/i18n/es/tasks.json
{
  "tasks": {
    "nuevoMensaje": "Tu nuevo mensaje en español"
  }
}

# todo-nest/src/i18n/en/tasks.json
{
  "tasks": {
    "nuevoMensaje": "Your new message in English"
  }
}
```

2. **Usar en código**:

```typescript
// En controller o service
constructor(private readonly i18n: I18nService) {}

async someMethod() {
  const message = await this.i18n.translate('tasks.nuevoMensaje');
  return { message };
}
```

### Frontend (Flutter)

1. **Editar ARB files**: Agrega nuevas entradas en ambos idiomas

```json
// todo-flutter/lib/l10n/app_en.arb
{
  "newMessage": "Your new message",
  "@newMessage": {
    "description": "Description of the message"
  }
}

// todo-flutter/lib/l10n/app_es.arb
{
  "newMessage": "Tu nuevo mensaje"
}
```

2. **Regenerar código**:

```bash
cd todo-flutter
flutter pub get
```

3. **Usar en widgets**:

```dart
final l10n = AppLocalizations.of(context)!;
Text(l10n.newMessage)
```

---

## 🧪 Testing Rápido

```bash
# Backend
curl -H "Accept-Language: es" http://localhost:3000/tasks
curl -H "Accept-Language: en" http://localhost:3000/tasks

# Frontend  
# Cambiar idioma del dispositivo y hot reload
```

---

## 📚 Recursos

- [NestJS i18n Docs](https://nestjs-i18n.com/)
- [Flutter i18n Guide](https://docs.flutter.dev/ui/accessibility-and-internationalization/internationalization)
- [ARB Format](https://github.com/google/app-resource-bundle/wiki/ApplicationResourceBundleSpecification)
